import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertVerificationSchema, updateVerificationSchema } from "@shared/schema";
import { z } from "zod";
import multer from "multer";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

// Configure S3 client
const s3Client = new S3Client({
  region: process.env.AWS_REGION || "eu-north-1", // Updated to match bucket region
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
  },
});

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

// Upload file to S3
async function uploadToS3(buffer: Buffer, key: string, mimeType: string): Promise<string> {
  const bucketName = (process.env.S3_BUCKET_NAME || "kyc-verification-images").trim();
  
  if (!bucketName) {
    throw new Error("S3 bucket name is required");
  }
  
  // Validate bucket name format
  if (!/^[a-z0-9.-]+$/.test(bucketName)) {
    throw new Error(`Invalid S3 bucket name: ${bucketName}. Bucket names must contain only lowercase letters, numbers, dots, and hyphens.`);
  }
  
  try {
    const command = new PutObjectCommand({
      Bucket: bucketName,
      Key: key,
      Body: buffer,
      ContentType: mimeType,
      ServerSideEncryption: "AES256",
    });

    await s3Client.send(command);
    return `https://${bucketName}.s3.amazonaws.com/${key}`;
  } catch (error) {
    console.error("S3 upload error:", error);
    throw new Error(`Failed to upload to S3: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

// Generate Chota API token
async function generateChotaToken(): Promise<string> {
  const baseUrl = process.env.CHOTA_API_BASE_URL || "https://metercheck.anadata.co/api";
  const endpoint = process.env.NODE_ENV === "production" 
    ? `${baseUrl}/generate-token`
    : `${baseUrl}/generate-sandbox-token`;

  const response = await fetch(endpoint, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to generate Chota token: ${response.statusText}`);
  }

  const data = await response.json();
  return data.token;
}

// Validate meter number with Chota API
async function validateMeterNumber(meterNumber: string, company: string = "AEDC") {
  const token = await generateChotaToken();
  const baseUrl = process.env.CHOTA_API_BASE_URL || "https://metercheck.anadata.co/api";
  const endpoint = process.env.NODE_ENV === "production"
    ? `${baseUrl}/v1/utility/meter-info`
    : `${baseUrl}/v1/sandbox/utility/meter-info`;

  const url = new URL(endpoint);
  url.searchParams.append("meter_number", meterNumber);
  url.searchParams.append("company", company);

  const response = await fetch(url.toString(), {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Chota API error: ${response.status} ${response.statusText}`);
  }

  return await response.json();
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Generate demo token for testing
  app.post("/api/generate-demo-token", async (req, res) => {
    try {
      const { agentId = "demo-agent", customerEmail = "test@example.com" } = req.body;
      
      const token = `demo-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
      
      const verificationToken = await storage.createVerificationToken({
        token,
        agentId,
        customerEmail,
        expiresAt,
      });
      
      res.json({
        token: verificationToken.token,
        verificationLink: `${req.protocol}://${req.get('host')}/verify?token=${verificationToken.token}`,
        expiresAt: verificationToken.expiresAt,
      });
    } catch (error) {
      console.error("Demo token generation error:", error);
      res.status(500).json({ message: "Failed to generate demo token" });
    }
  });

  // Validate verification token
  app.get("/api/verify-token/:token", async (req, res) => {
    try {
      const { token } = req.params;
      const verificationToken = await storage.getVerificationToken(token);
      
      if (!verificationToken) {
        return res.status(404).json({ message: "Invalid or expired token" });
      }

      if (new Date() > verificationToken.expiresAt) {
        return res.status(410).json({ message: "Token has expired" });
      }

      // Check if verification already exists
      const existingVerification = await storage.getVerificationByToken(verificationToken.id);
      
      res.json({
        tokenId: verificationToken.id,
        agentId: verificationToken.agentId,
        hasExistingVerification: !!existingVerification,
        verification: existingVerification,
      });
    } catch (error) {
      console.error("Token validation error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Create verification record
  app.post("/api/verifications", async (req, res) => {
    try {
      const validatedData = insertVerificationSchema.parse(req.body);
      const verification = await storage.createVerification(validatedData);
      
      // Mark token as used
      await storage.markTokenAsUsed(validatedData.tokenId);
      
      res.json(verification);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Verification creation error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Upload images
  app.post("/api/upload", upload.fields([
    { name: "selfie", maxCount: 1 },
    { name: "residence", maxCount: 1 },
    { name: "utility", maxCount: 1 },
  ]), async (req, res) => {
    try {
      const { verificationId } = req.body;
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      const uploadedUrls: { [key: string]: string } = {};

      if (!verificationId) {
        return res.status(400).json({ message: "Verification ID is required" });
      }

      // Process each file
      for (const [fieldName, fileArray] of Object.entries(files)) {
        if (fileArray && fileArray.length > 0) {
          const file = fileArray[0];
          
          try {
            // Try S3 upload first
            const key = `${verificationId}/${fieldName}-${Date.now()}.${file.mimetype.split("/")[1]}`;
            const url = await uploadToS3(file.buffer, key, file.mimetype);
            uploadedUrls[`${fieldName}Url`] = url;
          } catch (s3Error) {
            console.warn("S3 upload failed, using fallback:", s3Error);
            // Fallback: store as base64 data URL for demo purposes
            const base64 = file.buffer.toString('base64');
            uploadedUrls[`${fieldName}Url`] = `data:${file.mimetype};base64,${base64}`;
          }
        }
      }

      // Update verification with image URLs
      if (Object.keys(uploadedUrls).length > 0) {
        const updatedVerification = await storage.updateVerification(verificationId, uploadedUrls);
        res.json({ verification: updatedVerification, uploadedUrls });
      } else {
        res.status(400).json({ message: "No valid files uploaded" });
      }
    } catch (error) {
      console.error("Upload error:", error);
      res.status(500).json({ message: "Upload failed", error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  // OCR processing and meter validation
  app.post("/api/process-utility-bill", async (req, res) => {
    try {
      const { verificationId, meterNumber, geocode } = req.body;

      if (!verificationId || !meterNumber) {
        return res.status(400).json({ message: "Verification ID and meter number are required" });
      }

      // Validate meter number with Chota API
      const chotaResponse = await validateMeterNumber(meterNumber);
      
      // Determine verification result based on Chota response
      const verificationResult = !!(chotaResponse.customer_name && chotaResponse.customer_address);

      // Update verification with OCR results and validation
      const updatedVerification = await storage.updateVerification(verificationId, {
        meterNumber,
        geocode,
        chotaResponse,
        verificationResult,
        status: verificationResult ? "completed" : "failed",
      });

      res.json({
        verification: updatedVerification,
        chotaResponse,
        verificationResult,
      });
    } catch (error) {
      console.error("Utility bill processing error:", error);
      
      // Update verification status to failed
      if (req.body.verificationId) {
        try {
          await storage.updateVerification(req.body.verificationId, {
            status: "failed",
            verificationResult: false,
          });
        } catch (updateError) {
          console.error("Failed to update verification status:", updateError);
        }
      }
      
      res.status(500).json({ 
        message: "Processing failed",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Update verification (for NDPR consent, etc.)
  app.patch("/api/verifications/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const validatedData = updateVerificationSchema.parse(req.body);
      
      const updatedVerification = await storage.updateVerification(id, validatedData);
      res.json(updatedVerification);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Verification update error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get verifications for an agent
  app.get("/api/agents/:agentId/verifications", async (req, res) => {
    try {
      const { agentId } = req.params;
      const verifications = await storage.getVerificationsByAgent(agentId);
      res.json(verifications);
    } catch (error) {
      console.error("Agent verifications fetch error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

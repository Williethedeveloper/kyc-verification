import { createWorker } from "tesseract.js";

export interface OCRResult {
  text: string;
  confidence: number;
  meterNumber?: string;
}

class OCRService {
  private worker: Tesseract.Worker | null = null;
  private isInitialized = false;

  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      this.worker = await createWorker("eng");
      await this.worker.setParameters({
        tessedit_char_whitelist: "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-/",
        tessedit_pageseg_mode: "6", // Uniform block of text
      });
      this.isInitialized = true;
    } catch (error) {
      console.error("OCR initialization failed:", error);
      throw new Error("Failed to initialize OCR engine");
    }
  }

  async extractText(imageFile: File | Blob): Promise<OCRResult> {
    if (!this.worker || !this.isInitialized) {
      await this.initialize();
    }

    if (!this.worker) {
      throw new Error("OCR worker not available");
    }

    try {
      const { data } = await this.worker.recognize(imageFile);
      const text = data.text.trim();
      const confidence = data.confidence;

      // Extract meter number using regex patterns
      const meterNumber = this.extractMeterNumber(text);

      return {
        text,
        confidence,
        meterNumber,
      };
    } catch (error) {
      console.error("OCR processing failed:", error);
      throw new Error("Failed to process image with OCR");
    }
  }

  private extractMeterNumber(text: string): string | undefined {
    // Common meter number patterns in Nigeria
    const patterns = [
      /\b\d{10,15}\b/g, // 10-15 digit numbers
      /\b\d{2}-\d{3}-\d{3}-\d{3}\b/g, // Format: XX-XXX-XXX-XXX
      /\b[A-Z]{2}\d{8,12}\b/g, // Format: ABXXXXXXXX
      /\b\d{4}\/\d{4}\/\d{4}\b/g, // Format: XXXX/XXXX/XXXX
    ];

    for (const pattern of patterns) {
      const matches = text.match(pattern);
      if (matches && matches.length > 0) {
        // Return the longest match as it's likely the meter number
        return matches.reduce((a, b) => a.length > b.length ? a : b);
      }
    }

    // Fallback: look for any sequence of 8+ alphanumeric characters
    const fallbackPattern = /\b[A-Z0-9]{8,}\b/g;
    const fallbackMatches = text.match(fallbackPattern);
    if (fallbackMatches && fallbackMatches.length > 0) {
      return fallbackMatches[0];
    }

    return undefined;
  }

  async terminate(): Promise<void> {
    if (this.worker) {
      await this.worker.terminate();
      this.worker = null;
      this.isInitialized = false;
    }
  }
}

export const ocrService = new OCRService();

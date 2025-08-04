import { apiRequest } from "./queryClient";

export interface TokenValidationResponse {
  tokenId: string;
  agentId: string;
  hasExistingVerification: boolean;
  verification?: any;
}

export interface UploadResponse {
  verification: any;
  uploadedUrls: { [key: string]: string };
}

export interface ProcessingResponse {
  verification: any;
  chotaResponse: any;
  verificationResult: boolean;
}

export const kycApi = {
  async validateToken(token: string): Promise<TokenValidationResponse> {
    const response = await apiRequest("GET", `/api/verify-token/${token}`);
    return response.json();
  },

  async createVerification(data: {
    tokenId: string;
    agentId: string;
    ndprConsent: boolean;
  }) {
    const response = await apiRequest("POST", "/api/verifications", data);
    return response.json();
  },

  async uploadImages(formData: FormData): Promise<UploadResponse> {
    const response = await fetch("/api/upload", {
      method: "POST",
      body: formData,
      credentials: "include",
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Upload failed: ${error}`);
    }

    return response.json();
  },

  async processUtilityBill(data: {
    verificationId: string;
    meterNumber: string;
    geocode?: { lat: number; lng: number };
  }): Promise<ProcessingResponse> {
    const response = await apiRequest("POST", "/api/process-utility-bill", data);
    return response.json();
  },

  async updateVerification(id: string, updates: any) {
    const response = await apiRequest("PATCH", `/api/verifications/${id}`, updates);
    return response.json();
  },
};

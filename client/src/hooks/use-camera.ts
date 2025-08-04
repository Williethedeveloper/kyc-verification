import { useState, useRef, useCallback } from "react";

export interface CameraHook {
  stream: MediaStream | null;
  isLoading: boolean;
  error: string | null;
  startCamera: (facingMode?: "user" | "environment") => Promise<void>;
  stopCamera: () => void;
  capturePhoto: (videoElement?: HTMLVideoElement) => Promise<Blob | null>;
  switchCamera: () => Promise<void>;
}

export function useCamera(): CameraHook {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentFacingMode, setCurrentFacingMode] = useState<"user" | "environment">("user");
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const startCamera = useCallback(async (facingMode: "user" | "environment" = "user") => {
    setIsLoading(true);
    setError(null);

    try {
      // Stop existing stream
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }

      const constraints: MediaStreamConstraints = {
        video: {
          facingMode,
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      };

      const newStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(newStream);
      setCurrentFacingMode(facingMode);

      // Auto-assign to video element if ref is available
      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to access camera";
      setError(errorMessage);
      console.error("Camera access error:", err);
    } finally {
      setIsLoading(false);
    }
  }, [stream]);

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, [stream]);

  const capturePhoto = useCallback(async (videoElement?: HTMLVideoElement): Promise<Blob | null> => {
    if (!stream) {
      setError("Camera not available");
      return null;
    }

    // Use provided video element or the ref
    const video = videoElement || videoRef.current;
    if (!video) {
      setError("Video element not found");
      return null;
    }

    // Wait for video to be ready
    if (video.readyState < 2) {
      await new Promise((resolve) => {
        const handleLoadedData = () => {
          video.removeEventListener('loadeddata', handleLoadedData);
          resolve(void 0);
        };
        video.addEventListener('loadeddata', handleLoadedData);
      });
    }

    // Check if video has dimensions
    if (video.videoWidth === 0 || video.videoHeight === 0) {
      setError("Video not ready for capture");
      return null;
    }

    try {
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error("Failed to get canvas context");
      }

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      context.drawImage(video, 0, 0);

      return new Promise((resolve) => {
        canvas.toBlob((blob) => {
          resolve(blob);
        }, "image/jpeg", 0.85);
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to capture photo";
      setError(errorMessage);
      return null;
    }
  }, [stream]);

  const switchCamera = useCallback(async () => {
    const newFacingMode = currentFacingMode === "user" ? "environment" : "user";
    await startCamera(newFacingMode);
  }, [currentFacingMode, startCamera]);

  return {
    stream,
    isLoading,
    error,
    startCamera,
    stopCamera,
    capturePhoto,
    switchCamera,
  };
}

import { useEffect, useRef, useState } from "react";
import { Camera, RotateCcw, Zap, ZapOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCamera } from "@/hooks/use-camera";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface CameraCaptureProps {
  onCapture: (blob: Blob) => void;
  onError: (error: string) => void;
  facingMode?: "user" | "environment";
  disabled?: boolean;
}

export function CameraCapture({
  onCapture,
  onError,
  facingMode = "user",
  disabled = false,
}: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasFlash, setHasFlash] = useState(false);
  const [flashEnabled, setFlashEnabled] = useState(false);
  
  const {
    stream,
    isLoading,
    error,
    startCamera,
    stopCamera,
    capturePhoto,
    switchCamera,
  } = useCamera();

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  useEffect(() => {
    if (error) {
      onError(error);
    }
  }, [error, onError]);

  useEffect(() => {
    // Check if device has flash
    if (stream) {
      const videoTrack = stream.getVideoTracks()[0];
      const capabilities = videoTrack.getCapabilities();
      setHasFlash(!!(capabilities as any).torch);
    }
  }, [stream]);

  const handleStartCamera = async () => {
    await startCamera(facingMode);
  };

  const handleCapturePhoto = async () => {
    console.log("Capturing photo...", {
      hasStream: !!stream,
      hasVideoRef: !!videoRef.current,
      videoReadyState: videoRef.current?.readyState,
      videoWidth: videoRef.current?.videoWidth,
      videoHeight: videoRef.current?.videoHeight,
    });
    
    const blob = await capturePhoto(videoRef.current || undefined);
    if (blob) {
      onCapture(blob);
    }
  };

  const toggleFlash = async () => {
    if (stream && hasFlash) {
      const videoTrack = stream.getVideoTracks()[0];
      try {
        await videoTrack.applyConstraints({
          advanced: [{ torch: !flashEnabled } as any],
        });
        setFlashEnabled(!flashEnabled);
      } catch (err) {
        console.error("Flash toggle failed:", err);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Camera Preview Area */}
      <div className="relative bg-gray-100 rounded-lg overflow-hidden aspect-[4/3]">
        {stream ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <Camera className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 text-sm mb-4">Camera preview will appear here</p>
              {!isLoading && (
                <Button onClick={handleStartCamera} disabled={disabled}>
                  <Camera className="w-4 h-4 mr-2" />
                  Start Camera
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Face/Object Guide Overlay */}
        {stream && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div
              className={`border-2 border-white rounded-lg opacity-50 ${
                facingMode === "user" ? "w-48 h-64" : "w-64 h-48"
              }`}
            />
          </div>
        )}

        {isLoading && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <div className="text-white text-center">
              <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto mb-2" />
              <p className="text-sm">Starting camera...</p>
            </div>
          </div>
        )}
      </div>

      {/* Error Display */}
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Camera Controls */}
      {stream && (
        <div className="flex justify-center space-x-4">
          <Button
            variant="outline"
            size="lg"
            onClick={switchCamera}
            disabled={disabled || isLoading}
            className="p-3 rounded-full"
          >
            <RotateCcw className="w-5 h-5" />
          </Button>
          
          <Button
            size="lg"
            onClick={handleCapturePhoto}
            disabled={disabled || isLoading}
            className="p-4 rounded-full shadow-lg"
          >
            <Camera className="w-6 h-6" />
          </Button>

          {hasFlash && (
            <Button
              variant="outline"
              size="lg"
              onClick={toggleFlash}
              disabled={disabled || isLoading}
              className="p-3 rounded-full"
            >
              {flashEnabled ? (
                <Zap className="w-5 h-5" />
              ) : (
                <ZapOff className="w-5 h-5" />
              )}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

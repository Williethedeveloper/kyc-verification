import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { University, Lightbulb, CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { ProgressIndicator } from "@/components/progress-indicator";
import { CameraCapture } from "@/components/camera-capture";
import { ImagePreview } from "@/components/image-preview";
import { NDPRConsent } from "@/components/ndpr-consent";
import { useGeolocation } from "@/hooks/use-geolocation";
import { ocrService } from "@/lib/ocr";
import { kycApi } from "@/lib/api";

export default function KYCVerification() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { getCurrentLocation } = useGeolocation();

  // URL and token state
  const [token, setToken] = useState<string>("");
  const [tokenData, setTokenData] = useState<any>(null);
  const [isValidatingToken, setIsValidatingToken] = useState(true);

  // Workflow state
  const [currentStep, setCurrentStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [verification, setVerification] = useState<any>(null);
  
  // NDPR consent
  const [showNDPRModal, setShowNDPRModal] = useState(false);
  const [ndprAccepted, setNdprAccepted] = useState(false);

  // Image capture state
  const [capturedImages, setCapturedImages] = useState<{
    selfie?: string;
    residence?: string;
    utility?: string;
  }>({});
  const [captureBlobs, setCaptureBlobs] = useState<{
    selfie?: Blob;
    residence?: Blob;
    utility?: Blob;
  }>({});

  // Processing state
  const [isUploading, setIsUploading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [meterNumber, setMeterNumber] = useState<string>("");
  const [verificationResult, setVerificationResult] = useState<any>(null);

  // Error state
  const [error, setError] = useState<string>("");

  // Extract token from URL on mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const urlToken = urlParams.get("token");
    
    if (urlToken) {
      setToken(urlToken);
    } else {
      setError("No verification token found in URL");
      setIsValidatingToken(false);
    }
  }, []);

  // Validate token when available
  useEffect(() => {
    if (token) {
      validateToken();
    }
  }, [token]);

  const validateToken = async () => {
    try {
      setIsValidatingToken(true);
      const response = await kycApi.validateToken(token);
      setTokenData(response);
      
      if (response.hasExistingVerification) {
        setVerification(response.verification);
        // Determine current step based on existing verification
        updateStepFromVerification(response.verification);
      } else {
        // Show NDPR consent for new verifications
        setShowNDPRModal(true);
      }
    } catch (err) {
      setError("Invalid or expired verification token");
    } finally {
      setIsValidatingToken(false);
    }
  };

  const updateStepFromVerification = (verification: any) => {
    const completed: number[] = [];
    
    if (verification.selfieUrl) {
      completed.push(1);
      setCapturedImages(prev => ({ ...prev, selfie: verification.selfieUrl }));
    }
    if (verification.residenceUrl) {
      completed.push(2);
      setCapturedImages(prev => ({ ...prev, residence: verification.residenceUrl }));
    }
    if (verification.utilityUrl) {
      completed.push(3);
      setCapturedImages(prev => ({ ...prev, utility: verification.utilityUrl }));
    }
    if (verification.status === "completed" || verification.status === "failed") {
      completed.push(4);
      setCurrentStep(4);
      setVerificationResult(verification);
    } else {
      setCurrentStep(completed.length + 1);
    }
    
    setCompletedSteps(completed);
  };

  const handleNDPRAccept = async () => {
    try {
      setNdprAccepted(true);
      setShowNDPRModal(false);
      
      // Create verification record
      const newVerification = await kycApi.createVerification({
        tokenId: tokenData.tokenId,
        agentId: tokenData.agentId,
        ndprConsent: true,
      });
      
      setVerification(newVerification);
      toast({
        title: "Consent Accepted",
        description: "You can now proceed with the verification process.",
      });
    } catch (err) {
      setError("Failed to create verification record");
    }
  };

  const handleNDPRDecline = () => {
    setShowNDPRModal(false);
    toast({
      title: "Consent Required",
      description: "Data protection consent is required to proceed with KYC verification.",
      variant: "destructive",
    });
  };

  const handleImageCapture = (blob: Blob, step: number) => {
    const imageUrl = URL.createObjectURL(blob);
    const stepType = step === 1 ? "selfie" : step === 2 ? "residence" : "utility";
    
    setCapturedImages(prev => ({ ...prev, [stepType]: imageUrl }));
    setCaptureBlobs(prev => ({ ...prev, [stepType]: blob }));
    
    toast({
      title: "Image Captured",
      description: `${stepType.charAt(0).toUpperCase() + stepType.slice(1)} photo captured successfully.`,
    });
  };

  const handleNextStep = async () => {
    if (currentStep <= 3) {
      // Upload current step's image
      await uploadCurrentImage();
      
      if (currentStep === 3) {
        // Process utility bill with OCR
        await processUtilityBill();
      }
      
      setCompletedSteps(prev => [...prev, currentStep]);
      setCurrentStep(prev => prev + 1);
    }
  };

  const uploadCurrentImage = async () => {
    const stepType = currentStep === 1 ? "selfie" : currentStep === 2 ? "residence" : "utility";
    const blob = captureBlobs[stepType];
    
    if (!blob || !verification) return;

    try {
      setIsUploading(true);
      
      const formData = new FormData();
      formData.append(stepType, blob, `${stepType}.jpg`);
      formData.append("verificationId", verification.id);

      const result = await kycApi.uploadImages(formData);
      
      // Update verification state with the uploaded image URLs
      if (result.verification) {
        setVerification(result.verification);
        // Update captured images to show the uploaded URLs
        const stepType = currentStep === 1 ? "selfie" : currentStep === 2 ? "residence" : "utility";
        if (result.verification[`${stepType}Url`]) {
          setCapturedImages(prev => ({ ...prev, [stepType]: result.verification[`${stepType}Url`] }));
        }
      }
      
      toast({
        title: "Upload Successful",
        description: `${stepType.charAt(0).toUpperCase() + stepType.slice(1)} uploaded securely.`,
      });
    } catch (err) {
      setError(`Failed to upload ${stepType} image`);
      throw err;
    } finally {
      setIsUploading(false);
    }
  };

  const processUtilityBill = async () => {
    const utilityBlob = captureBlobs.utility;
    if (!utilityBlob || !verification) return;

    try {
      setIsProcessing(true);
      
      // Get current location
      const location = await getCurrentLocation();
      
      // Perform OCR on utility bill
      const ocrResult = await ocrService.extractText(utilityBlob);
      
      if (!ocrResult.meterNumber) {
        throw new Error("Could not extract meter number from utility bill");
      }
      
      setMeterNumber(ocrResult.meterNumber);
      
      // Process with backend
      const result = await kycApi.processUtilityBill({
        verificationId: verification.id,
        meterNumber: ocrResult.meterNumber,
        geocode: location || undefined,
      });
      
      setVerificationResult(result);
      
      toast({
        title: result.verificationResult ? "Verification Successful" : "Verification Failed",
        description: result.verificationResult 
          ? "Address verification completed successfully"
          : "Address verification could not be completed",
        variant: result.verificationResult ? "default" : "destructive",
      });
    } catch (err) {
      setError(`Processing failed: ${err instanceof Error ? err.message : "Unknown error"}`);
      toast({
        title: "Processing Failed",
        description: "Could not process utility bill. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const canProceed = () => {
    if (currentStep === 1) return !!captureBlobs.selfie;
    if (currentStep === 2) return !!captureBlobs.residence;
    if (currentStep === 3) return !!captureBlobs.utility;
    return true;
  };

  const getStepConfig = () => {
    switch (currentStep) {
      case 1:
        return {
          title: "Take Your Selfie",
          description: "Please capture a clear photo of yourself using your front camera. Ensure good lighting and face the camera directly.",
          icon: <University className="w-8 h-8 text-primary" />,
          facingMode: "user" as const,
          tips: [
            "Ensure good lighting on your face",
            "Look directly at the camera",
            "Remove sunglasses or hats",
            "Hold your device steady",
          ],
        };
      case 2:
        return {
          title: "Capture Your Residence",
          description: "Take a clear photo of the front of your residence. This will be used for address verification.",
          icon: <University className="w-8 h-8 text-primary" />,
          facingMode: "environment" as const,
          tips: [
            "Show the full front of your building",
            "Include visible house numbers if available",
            "Ensure good lighting",
            "Keep the camera steady",
          ],
        };
      case 3:
        return {
          title: "Upload Utility Bill",
          description: "Capture a clear photo of your utility bill showing the meter number and your address.",
          icon: <University className="w-8 h-8 text-primary" />,
          facingMode: "environment" as const,
          tips: [
            "Ensure meter number is clearly visible",
            "Include your address on the bill",
            "Avoid shadows and glare",
            "Keep the document flat and straight",
          ],
        };
      default:
        return {
          title: "Review & Complete",
          description: "Review your verification details and submit for processing.",
          icon: <CheckCircle2 className="w-8 h-8 text-primary" />,
          facingMode: "user" as const,
          tips: [],
        };
    }
  };

  if (isValidatingToken) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-neutral-50 to-blue-50 flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6 text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
            <h2 className="text-lg font-semibold mb-2">Validating Token</h2>
            <p className="text-sm text-gray-600">Please wait while we verify your access...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error && !tokenData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-neutral-50 to-blue-50 flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6 text-center">
            <AlertTriangle className="w-8 h-8 text-red-500 mx-auto mb-4" />
            <h2 className="text-lg font-semibold mb-2">Access Error</h2>
            <p className="text-sm text-gray-600 mb-4">{error}</p>
            <Button onClick={() => setLocation("/")}>Go Back</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const stepConfig = getStepConfig();

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <University className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-neutral-900">Chota.ng</h1>
                <p className="text-sm text-neutral-500">KYC Address Verification</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-neutral-500">Verification ID</p>
              <p className="text-sm font-mono text-neutral-900">
                {verification?.id?.slice(0, 12) || "VER-PENDING"}
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Progress Indicator */}
        <ProgressIndicator currentStep={currentStep} completedSteps={completedSteps} />

        {/* Error Display */}
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertTriangle className="w-4 h-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Main Content */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Capture Section */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  {stepConfig.icon}
                </div>
                <CardTitle className="text-2xl">{stepConfig.title}</CardTitle>
                <p className="text-neutral-600">{stepConfig.description}</p>
              </CardHeader>
              <CardContent>
                {currentStep <= 3 ? (
                  <CameraCapture
                    onCapture={(blob) => handleImageCapture(blob, currentStep)}
                    onError={setError}
                    facingMode={stepConfig.facingMode}
                    disabled={isUploading || isProcessing}
                  />
                ) : (
                  <div className="text-center py-8">
                    {verificationResult ? (
                      <div className="space-y-4">
                        <div
                          className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto ${
                            verificationResult.verificationResult
                              ? "bg-green-100"
                              : "bg-red-100"
                          }`}
                        >
                          {verificationResult.verificationResult ? (
                            <CheckCircle2 className="w-8 h-8 text-green-600" />
                          ) : (
                            <AlertTriangle className="w-8 h-8 text-red-600" />
                          )}
                        </div>
                        <h3 className="text-xl font-semibold">
                          {verificationResult.verificationResult
                            ? "Verification Complete!"
                            : "Verification Failed"}
                        </h3>
                        <p className="text-gray-600">
                          {verificationResult.verificationResult
                            ? "Your KYC address verification has been successfully completed."
                            : "We could not verify your address. Please contact support."}
                        </p>
                        {meterNumber && (
                          <div className="bg-gray-50 p-4 rounded-lg">
                            <p className="text-sm">
                              <strong>Meter Number:</strong> {meterNumber}
                            </p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div>
                        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
                        <p>Processing verification...</p>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Progress Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Verification Progress</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <ImagePreview
                  src={capturedImages.selfie}
                  title="Selfie Photo"
                  description={completedSteps.includes(1) ? "Uploaded successfully" : "Not captured yet"}
                  status={completedSteps.includes(1) ? "completed" : "pending"}
                />
                <ImagePreview
                  src={capturedImages.residence}
                  title="Residence Photo"
                  description={completedSteps.includes(2) ? "Uploaded successfully" : "Not captured yet"}
                  status={completedSteps.includes(2) ? "completed" : "pending"}
                />
                <ImagePreview
                  src={capturedImages.utility}
                  title="Utility Bill"
                  description={completedSteps.includes(3) ? "Processed successfully" : "Not captured yet"}
                  status={completedSteps.includes(3) ? "completed" : "pending"}
                />
              </CardContent>
            </Card>

            {/* Tips Card */}
            {stepConfig.tips.length > 0 && (
              <Card className="bg-blue-50 border-blue-200">
                <CardHeader>
                  <CardTitle className="text-lg text-blue-900 flex items-center">
                    <Lightbulb className="w-5 h-5 mr-2" />
                    Photo Tips
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-blue-800">
                    {stepConfig.tips.map((tip, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <CheckCircle2 className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex justify-between items-center mt-8 pt-6 border-t border-gray-200">
          <Button
            variant="outline"
            onClick={() => setCurrentStep(prev => Math.max(1, prev - 1))}
            disabled={currentStep === 1 || isUploading || isProcessing}
          >
            Previous
          </Button>

          <Button
            onClick={handleNextStep}
            disabled={!canProceed() || isUploading || isProcessing || currentStep > 3}
            className="flex items-center"
          >
            {isUploading || isProcessing ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : null}
            {currentStep === 3 ? "Complete Verification" : "Continue"}
          </Button>
        </div>
      </main>

      {/* NDPR Consent Modal */}
      <NDPRConsent
        isOpen={showNDPRModal}
        onAccept={handleNDPRAccept}
        onDecline={handleNDPRDecline}
      />
    </div>
  );
}

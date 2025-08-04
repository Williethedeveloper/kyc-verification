import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { University, Link2, Copy, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const { toast } = useToast();
  const [agentId, setAgentId] = useState("demo-agent");
  const [customerEmail, setCustomerEmail] = useState("customer@example.com");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedToken, setGeneratedToken] = useState<{
    token: string;
    verificationLink: string;
    expiresAt: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const generateToken = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch("/api/generate-demo-token", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          agentId,
          customerEmail,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate token");
      }

      const data = await response.json();
      setGeneratedToken(data);
      
      toast({
        title: "Token Generated",
        description: "Demo verification token has been created successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate demo token. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({
        title: "Copied",
        description: "Verification link copied to clipboard.",
      });
    } catch (error) {
      toast({
        title: "Failed to copy",
        description: "Please copy the link manually.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <University className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-neutral-900">Chota.ng</h1>
              <p className="text-sm text-neutral-500">KYC Address Verification System</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-neutral-900 mb-4">
            Nigerian KYC Address Verification
          </h2>
          <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
            Secure, NDPR-compliant address verification solution for Nigerian banks. 
            Generate verification links for customers to complete KYC with selfie, 
            residence photo, and utility bill validation.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Token Generator */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Link2 className="w-5 h-5" />
                <span>Generate Demo Token</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="agentId">Agent ID</Label>
                <Input
                  id="agentId"
                  value={agentId}
                  onChange={(e) => setAgentId(e.target.value)}
                  placeholder="Enter agent identifier"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="customerEmail">Customer Email</Label>
                <Input
                  id="customerEmail"
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="customer@example.com"
                />
              </div>

              <Button 
                onClick={generateToken} 
                disabled={isGenerating}
                className="w-full"
              >
                {isGenerating ? "Generating..." : "Generate Verification Link"}
              </Button>

              {generatedToken && (
                <div className="space-y-3 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center space-x-2 text-green-700">
                    <CheckCircle className="w-4 h-4" />
                    <span className="font-semibold">Token Generated Successfully</span>
                  </div>
                  
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Verification Link:</Label>
                    <div className="flex items-center space-x-2">
                      <Input
                        value={generatedToken.verificationLink}
                        readOnly
                        className="text-xs"
                      />
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => copyToClipboard(generatedToken.verificationLink)}
                      >
                        {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </Button>
                    </div>
                  </div>
                  
                  <div className="text-xs text-green-600">
                    <strong>Token:</strong> {generatedToken.token}
                    <br />
                    <strong>Expires:</strong> {new Date(generatedToken.expiresAt).toLocaleString()}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Features */}
          <Card>
            <CardHeader>
              <CardTitle>Key Features</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                  <div>
                    <h4 className="font-semibold">Camera Integration</h4>
                    <p className="text-sm text-neutral-600">
                      Capture selfies, residence photos, and utility bills using device cameras
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                  <div>
                    <h4 className="font-semibold">OCR Processing</h4>
                    <p className="text-sm text-neutral-600">
                      Automatic meter number extraction from utility bills using Tesseract.js
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                  <div>
                    <h4 className="font-semibold">Chota API Integration</h4>
                    <p className="text-sm text-neutral-600">
                      Validate meter numbers and addresses using Chota Meter Address API
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                  <div>
                    <h4 className="font-semibold">NDPR Compliance</h4>
                    <p className="text-sm text-neutral-600">
                      Full compliance with Nigeria Data Protection Regulation
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                  <div>
                    <h4 className="font-semibold">Secure Storage</h4>
                    <p className="text-sm text-neutral-600">
                      Temporary AWS S3 storage with automatic 24-hour deletion
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* How it Works */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>How It Works</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-primary font-bold">1</span>
                </div>
                <h4 className="font-semibold mb-2">Generate Link</h4>
                <p className="text-sm text-neutral-600">Bank agent generates unique verification link for customer</p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-primary font-bold">2</span>
                </div>
                <h4 className="font-semibold mb-2">Capture Images</h4>
                <p className="text-sm text-neutral-600">Customer captures selfie, residence photo, and utility bill</p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-primary font-bold">3</span>
                </div>
                <h4 className="font-semibold mb-2">Process & Validate</h4>
                <p className="text-sm text-neutral-600">OCR extracts meter number and validates with Chota API</p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-primary font-bold">4</span>
                </div>
                <h4 className="font-semibold mb-2">Complete KYC</h4>
                <p className="text-sm text-neutral-600">Verification results stored securely for agent review</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Demo Instructions */}
        <Alert className="mt-8">
          <AlertDescription>
            <strong>Demo Instructions:</strong> Generate a verification link above, then visit the link to test the complete KYC workflow. 
            For testing, you can use any images as the system will process them through OCR and Chota API validation.
          </AlertDescription>
        </Alert>
      </main>
    </div>
  );
}
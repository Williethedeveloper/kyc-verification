import { Shield, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

interface NDPRConsentProps {
  isOpen: boolean;
  onAccept: () => void;
  onDecline: () => void;
}

export function NDPRConsent({ isOpen, onAccept, onDecline }: NDPRConsentProps) {
  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent className="max-w-lg max-h-[80vh]">
        <DialogHeader>
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <Shield className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <DialogTitle className="text-lg font-semibold">
                Data Protection Notice
              </DialogTitle>
              <DialogDescription>
                Nigeria Data Protection Regulation (NDPR)
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <ScrollArea className="max-h-[50vh]">
          <div className="space-y-4">
            <p className="text-sm text-gray-700">
              By proceeding with this KYC verification process, you consent to:
            </p>
            
            <ul className="space-y-3">
              <li className="flex items-start space-x-3">
                <Check className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-gray-700">
                  Collection and processing of your biometric data (photos)
                </span>
              </li>
              <li className="flex items-start space-x-3">
                <Check className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-gray-700">
                  Temporary storage of images for verification purposes
                </span>
              </li>
              <li className="flex items-start space-x-3">
                <Check className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-gray-700">
                  Automatic deletion of images after 24 hours
                </span>
              </li>
              <li className="flex items-start space-x-3">
                <Check className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-gray-700">
                  Use of location data for address verification
                </span>
              </li>
              <li className="flex items-start space-x-3">
                <Check className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-gray-700">
                  Cross-referencing utility bill information with Chota Meter Address API
                </span>
              </li>
            </ul>

            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-xs text-gray-600">
                <strong>Your Rights:</strong> Your data is processed securely in compliance 
                with Nigerian Data Protection Regulation (NDPR) and international best practices. 
                You have the right to withdraw consent at any time, request access to your data, 
                and request deletion of your information.
              </p>
            </div>

            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-xs text-blue-800">
                <strong>Security:</strong> All data is encrypted in transit and at rest. 
                Images are temporarily stored in secure cloud storage and automatically 
                deleted after 24 hours. Only authorized bank personnel have access to 
                verification results.
              </p>
            </div>
          </div>
        </ScrollArea>

        <DialogFooter className="flex space-x-3">
          <Button variant="outline" onClick={onDecline} className="flex-1">
            <X className="w-4 h-4 mr-2" />
            Decline
          </Button>
          <Button onClick={onAccept} className="flex-1">
            <Check className="w-4 h-4 mr-2" />
            Accept & Continue
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

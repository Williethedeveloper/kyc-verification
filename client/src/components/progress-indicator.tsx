import { CheckCircle, Clock, Home, FileText, Eye } from "lucide-react";

interface Step {
  id: number;
  title: string;
  icon: React.ReactNode;
  status: "completed" | "current" | "pending";
}

interface ProgressIndicatorProps {
  currentStep: number;
  completedSteps: number[];
}

export function ProgressIndicator({ currentStep, completedSteps }: ProgressIndicatorProps) {
  const steps: Step[] = [
    {
      id: 1,
      title: "Selfie",
      icon: <Eye className="w-4 h-4" />,
      status: currentStep === 1 ? "current" : completedSteps.includes(1) ? "completed" : "pending",
    },
    {
      id: 2,
      title: "Residence",
      icon: <Home className="w-4 h-4" />,
      status: currentStep === 2 ? "current" : completedSteps.includes(2) ? "completed" : "pending",
    },
    {
      id: 3,
      title: "Utility Bill",
      icon: <FileText className="w-4 h-4" />,
      status: currentStep === 3 ? "current" : completedSteps.includes(3) ? "completed" : "pending",
    },
    {
      id: 4,
      title: "Review",
      icon: <CheckCircle className="w-4 h-4" />,
      status: currentStep === 4 ? "current" : completedSteps.includes(4) ? "completed" : "pending",
    },
  ];

  const progressPercentage = (completedSteps.length / steps.length) * 100;

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-center">
            <div className="flex items-center space-x-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                  step.status === "completed"
                    ? "bg-primary text-white"
                    : step.status === "current"
                    ? "bg-primary text-white"
                    : "bg-gray-300 text-gray-500"
                }`}
              >
                {step.status === "completed" ? (
                  <CheckCircle className="w-4 h-4" />
                ) : step.status === "current" ? (
                  <Clock className="w-4 h-4" />
                ) : (
                  step.id
                )}
              </div>
              <span
                className={`text-sm font-medium ${
                  step.status === "current"
                    ? "text-primary"
                    : step.status === "completed"
                    ? "text-primary"
                    : "text-gray-500"
                }`}
              >
                {step.title}
              </span>
            </div>
            {index < steps.length - 1 && (
              <div
                className={`w-16 h-0.5 mx-4 ${
                  completedSteps.includes(step.id) ? "bg-primary" : "bg-gray-300"
                }`}
              />
            )}
          </div>
        ))}
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className="bg-primary h-2 rounded-full transition-all duration-300"
          style={{ width: `${progressPercentage}%` }}
        />
      </div>
    </div>
  );
}

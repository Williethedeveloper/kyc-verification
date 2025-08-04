import { CheckCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ImagePreviewProps {
  src?: string;
  title: string;
  description: string;
  status: "completed" | "pending" | "error";
  onRemove?: () => void;
  showRemove?: boolean;
}

export function ImagePreview({
  src,
  title,
  description,
  status,
  onRemove,
  showRemove = false,
}: ImagePreviewProps) {
  const statusConfig = {
    completed: {
      bgColor: "bg-green-50",
      borderColor: "border-green-200",
      textColor: "text-green-700",
      descColor: "text-green-600",
      icon: <CheckCircle className="w-5 h-5 text-green-500" />,
    },
    pending: {
      bgColor: "bg-gray-50",
      borderColor: "border-gray-200",
      textColor: "text-gray-500",
      descColor: "text-gray-400",
      icon: null,
    },
    error: {
      bgColor: "bg-red-50",
      borderColor: "border-red-200",
      textColor: "text-red-700",
      descColor: "text-red-600",
      icon: <X className="w-5 h-5 text-red-500" />,
    },
  };

  const config = statusConfig[status];

  return (
    <div
      className={`flex items-center space-x-3 p-3 border rounded-lg ${config.bgColor} ${config.borderColor}`}
    >
      {src ? (
        <img
          src={src}
          alt={title}
          className="w-12 h-12 rounded-lg object-cover border border-gray-200"
        />
      ) : (
        <div className="w-12 h-12 bg-gray-200 rounded-lg" />
      )}
      
      <div className="flex-1">
        <p className={`text-sm font-medium ${config.textColor}`}>{title}</p>
        <p className={`text-xs ${config.descColor}`}>{description}</p>
      </div>

      <div className="flex items-center space-x-2">
        {config.icon}
        {showRemove && onRemove && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onRemove}
            className="p-1 h-6 w-6"
          >
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>
    </div>
  );
}

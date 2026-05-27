"use client";

import { useEffect } from "react";
import { CheckCircle, XCircle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ToastProps {
  message: string;
  type: "success" | "error" | "info";
  onClose: () => void;
}

const config = {
  success: {
    icon: CheckCircle,
    containerClass: "bg-green-50 border-green-200 text-green-800",
    iconClass: "text-green-500",
  },
  error: {
    icon: XCircle,
    containerClass: "bg-red-50 border-red-200 text-red-800",
    iconClass: "text-red-500",
  },
  info: {
    icon: Info,
    containerClass: "bg-blue-50 border-blue-200 text-blue-800",
    iconClass: "text-blue-500",
  },
} as const;

export default function Toast({ message, type, onClose }: ToastProps) {
  const { icon: Icon, containerClass, iconClass } = config[type];

  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div
      role="alert"
      aria-live="polite"
      className={cn(
        "flex items-start gap-3 px-4 py-3 rounded-xl border shadow-lg min-w-[280px] max-w-sm",
        "animate-in slide-in-from-right-full duration-300",
        containerClass
      )}
    >
      <Icon size={20} className={cn("flex-shrink-0 mt-0.5", iconClass)} />
      <p className="flex-1 text-sm font-sans font-medium leading-snug">{message}</p>
      <button
        onClick={onClose}
        aria-label="Fermer la notification"
        className="flex-shrink-0 p-0.5 rounded hover:opacity-70 transition-opacity"
      >
        <X size={16} />
      </button>
    </div>
  );
}

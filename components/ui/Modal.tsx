"use client";

import { useEffect, useId } from "react";
import { X } from "@/lib/icons";
import { cn } from "@/lib/utils";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: "sm" | "md" | "lg";
}

const sizeClasses: Record<NonNullable<ModalProps["size"]>, string> = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-2xl",
};

export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  size = "md",
}: ModalProps) {
  const titleId = useId();

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        className={cn(
          "relative z-10 w-full bg-white shadow-xl",
          "rounded-t-2xl sm:rounded-2xl",
          "flex flex-col max-h-[92vh] sm:max-h-[90vh]",
          "animate-in fade-in slide-in-from-bottom-4 sm:zoom-in-95 duration-200",
          sizeClasses[size]
        )}
      >
        {/* Header */}
        {(title !== undefined || true) && (
          <div className="flex items-center justify-between px-4 py-4 sm:px-6 border-b border-gray-100 flex-shrink-0">
            {title ? (
              <h2
                id={titleId}
                className="text-lg font-bold font-display text-gray-900"
              >
                {title}
              </h2>
            ) : (
              <span />
            )}
            <button
              onClick={onClose}
              aria-label="Fermer la fenetre"
              className="p-1.5 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        )}

        {/* Body — scrollable */}
        <div className="overflow-y-auto flex-1 px-4 py-4 sm:px-6">{children}</div>
      </div>
    </div>
  );
}

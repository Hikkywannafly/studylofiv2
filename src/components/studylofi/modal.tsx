"use client";

import type { ReactNode } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { MODAL } from "@/features/scenes/constants";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  maxWidth?: "2xl" | "4xl" | "6xl";
  minHeight?: string;
}

const maxWidthClasses = {
  "2xl": "max-w-2xl",
  "4xl": "max-w-4xl",
  "6xl": "max-w-6xl",
};

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  maxWidth = "2xl",
  minHeight = "360px",
}: ModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className={`max-w-[calc(100vw-2rem)] ${maxWidthClasses[maxWidth]} max-h-[90vh] overflow-hidden rounded-2xl bg-black/90 p-0 text-white shadow-2xl backdrop-blur-lg`}
        style={{ zIndex: MODAL.Z_INDEX }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5">
          <DialogHeader className="flex-1 gap-1 text-left">
            <DialogTitle className="font-bold text-2xl text-white">
              {title}
            </DialogTitle>
            {description && (
              <DialogDescription className="text-sm text-white/60">
                {description}
              </DialogDescription>
            )}
          </DialogHeader>
        </div>

        {/* Scrollable Content */}
        <div
          className="scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/20 hover:scrollbar-thumb-white/30 overflow-y-auto overflow-x-hidden px-6 py-6"
          style={{
            minHeight,
            maxHeight: "calc(90vh - 120px)",
            scrollBehavior: "smooth",
          }}
        >
          {children}
        </div>
      </DialogContent>
    </Dialog>
  );
}

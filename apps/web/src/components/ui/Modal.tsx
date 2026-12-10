"use client";

import React, { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = "max-w-xl",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const pressedOutsideRef = useRef(false);
  const headingId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  const isOutside = (e: React.PointerEvent<HTMLDialogElement>, dialog: HTMLDialogElement) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={headingId}
      onClose={onClose}
      onPointerDown={(e) => {
        const dialog = dialogRef.current;
        if (dialog) pressedOutsideRef.current = isOutside(e, dialog);
      }}
      onPointerUp={(e) => {
        const dialog = dialogRef.current;
        if (dialog && pressedOutsideRef.current && isOutside(e, dialog)) {
          onClose();
        }
        pressedOutsideRef.current = false;
      }}
      className={`w-[calc(100%-2rem)] ${maxWidth} max-h-[90vh] overflow-y-auto bg-white text-[#0F172A] rounded-[14px] border border-[#E8EDF3] shadow-lg p-0`}
    >
      <div className="sticky top-0 z-10 bg-white border-b border-[#E8EDF3] px-6 sm:px-7 py-5 flex items-start justify-between gap-4">
        <div className="space-y-0.5 min-w-0">
          <h2 id={headingId} className="text-lg sm:text-xl font-semibold text-[#0F172A] leading-snug">
            {title}
          </h2>
          {subtitle && <p className="text-xs sm:text-sm text-[#64748B]">{subtitle}</p>}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center justify-center min-w-9 min-h-9 rounded-full border border-[#E8EDF3] bg-[#F8FAFC] text-[#475467] hover:border-[#163A70] hover:text-[#0F172A] transition-colors shrink-0"
          aria-label="Tutup dialog"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
      <div className="p-6 sm:p-7">{children}</div>
    </dialog>
  );
}

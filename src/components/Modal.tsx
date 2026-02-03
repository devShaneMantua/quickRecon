import React from "react";
import { CircleX } from 'lucide-react';

interface ModalProps {
  title: string;
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export default function Modal({ title, isOpen, onClose, children, footer }: ModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-3 sm:px-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white rounded-lg sm:rounded-xl shadow-2xl max-w-xl w-full overflow-hidden border border-gray-100 max-h-[90vh] flex flex-col">
        <div className="bg-linear-to-r from-green-600 to-emerald-500 text-white px-4 sm:px-6 py-3 sm:py-4 flex items-start justify-between shrink-0">
          <div>
            <p className="text-xs uppercase tracking-wide opacity-80">QuickRecon</p>
            <h3 className="text-lg sm:text-xl font-semibold leading-tight">{title}</h3>
          </div>
          <button
            aria-label="Close"
            onClick={onClose}
            className="text-white/80 hover:text-white text-lg leading-none"
          >
            <CircleX />
          </button>
        </div>

        <div className="px-4 sm:px-6 py-4 sm:py-5 text-sm text-gray-800 space-y-3 leading-relaxed overflow-y-auto">
          {children}
        </div>

        <div className="px-4 sm:px-6 pb-4 sm:pb-6 shrink-0">
          {footer ?? (
            <button
              onClick={onClose}
              className="w-full px-4 py-2.5 text-sm font-medium text-green-700 border border-green-200 rounded-lg hover:bg-green-50 transition"
            >
              Close
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

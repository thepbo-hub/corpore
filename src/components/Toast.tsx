import React from 'react';
import { Check } from 'lucide-react';

interface ToastProps {
  message: string | null;
  visible: boolean;
}

export const Toast: React.FC<ToastProps> = ({ message, visible }) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4"
    >
      <div
        className={`flex items-center gap-2.5 rounded-full border border-[#e6c2b6]/60 bg-[#2d1e1a]/92 px-5 py-3 text-sm font-medium text-white shadow-[0_20px_48px_-12px_rgba(45,30,26,0.45)] backdrop-blur-xl transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          visible && message
            ? 'translate-y-0 scale-100 opacity-100 blur-none'
            : 'translate-y-4 scale-95 opacity-0 blur-md'
        }`}
      >
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#eb8062] text-white">
          <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
        </span>
        <span className="whitespace-nowrap">{message ?? ''}</span>
      </div>
    </div>
  );
};

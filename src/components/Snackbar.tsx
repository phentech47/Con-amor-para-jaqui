import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { animateSnackbarIn, animateSnackbarOut } from '../utils/gsapAnimations';

interface SnackbarProps {
  message: string | null;
}

export function Snackbar({ message }: SnackbarProps) {
  const [renderedMessage, setRenderedMessage] = useState<string | null>(message);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (message) {
      setRenderedMessage(message);
      return;
    }

    if (renderedMessage) {
      cleanupRef.current?.();
      cleanupRef.current = animateSnackbarOut(boxRef.current, () => {
        setRenderedMessage(null);
      });
    }
  }, [message, renderedMessage]);

  useLayoutEffect(() => {
    if (!renderedMessage) return;
    cleanupRef.current?.();
    cleanupRef.current = animateSnackbarIn(boxRef.current);
    return () => {
      cleanupRef.current?.();
    };
  }, [renderedMessage]);

  if (!renderedMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      style={{ top: 'calc(4rem + env(safe-area-inset-top, 0px))' }}
      className="fixed left-1/2 -translate-x-1/2 z-40 px-4 pointer-events-none w-full max-w-sm flex justify-center"
    >
      <div
        ref={boxRef}
        className="pointer-events-auto flex items-center gap-2.5 bg-[#1E324A] text-[#FAF7F2] px-4 py-2.5 rounded-xl shadow-lg border border-[#FAF7F2]/15 text-sm font-medium max-w-full"
      >
        <span className="w-5 h-5 rounded-full bg-[#B91C1C] text-white flex items-center justify-center shrink-0">
          <Check className="w-3.5 h-3.5" />
        </span>
        <span className="leading-snug">{renderedMessage}</span>
      </div>
    </div>
  );
}

import React, {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import {
  animateBottomSheetClose,
  animateBottomSheetOpen,
  animateBottomSheetSnapBack,
  getGsap,
} from '../utils/gsapAnimations';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function BottomSheet({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
}: BottomSheetProps) {
  const titleId = useId();
  const touchStartY = useRef<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const backdropRef = useRef<HTMLButtonElement | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);
  const closeSafetyTimerRef = useRef<number | null>(null);
  const isClosingRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const [dragOffsetY, setDragOffsetY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const requestClose = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;
    cleanupRef.current?.();

    const finishClose = () => {
      if (closeSafetyTimerRef.current !== null) {
        window.clearTimeout(closeSafetyTimerRef.current);
        closeSafetyTimerRef.current = null;
      }
      isClosingRef.current = false;
      setDragOffsetY(0);
      setIsDragging(false);
      onCloseRef.current();
    };

    closeSafetyTimerRef.current = window.setTimeout(finishClose, 640);
    cleanupRef.current = animateBottomSheetClose(
      backdropRef.current,
      sheetRef.current,
      finishClose
    );
  }, []);

  const requestCloseRef = useRef(requestClose);
  requestCloseRef.current = requestClose;

  useLayoutEffect(() => {
    if (!open) return;
    isClosingRef.current = false;
    cleanupRef.current?.();
    cleanupRef.current = animateBottomSheetOpen(
      backdropRef.current,
      sheetRef.current
    );
    return () => {
      cleanupRef.current?.();
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      if (closeSafetyTimerRef.current !== null) {
        window.clearTimeout(closeSafetyTimerRef.current);
        closeSafetyTimerRef.current = null;
      }
      isClosingRef.current = false;
      setDragOffsetY(0);
      setIsDragging(false);
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        requestCloseRef.current();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      if (closeSafetyTimerRef.current !== null) {
        window.clearTimeout(closeSafetyTimerRef.current);
        closeSafetyTimerRef.current = null;
      }
    };
  }, [open]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      {/* Backdrop animado con GSAP */}
      <button
        ref={backdropRef}
        type="button"
        aria-label="Cerrar detalle"
        onClick={requestClose}
        className="fixed inset-0 bg-[#141312]/60"
      />

      {/* Sheet container controlado por GSAP + arrastre hacia abajo */}
      <div
        ref={sheetRef}
        className="relative z-10 w-full md:max-w-xl bg-[#FAF7F2] text-[#141312] rounded-t-3xl md:rounded-3xl border border-[#141312]/10 shadow-2xl max-h-[88dvh] flex flex-col"
      >
        <div
          onTouchStart={(e) => {
            touchStartY.current = e.touches[0].clientY;
            setIsDragging(true);
          }}
          onTouchMove={(e) => {
            if (touchStartY.current === null || !sheetRef.current) return;
            const delta = e.touches[0].clientY - touchStartY.current;
            if (delta > 0) {
              const clamped = Math.min(delta, 240);
              setDragOffsetY(clamped);
              const gsap = getGsap();
              if (gsap) {
                gsap.set(sheetRef.current, { y: clamped });
              } else {
                sheetRef.current.style.transform = `translate3d(0, ${clamped}px, 0)`;
              }
            }
          }}
          onTouchEnd={() => {
            setIsDragging(false);
            if (dragOffsetY > 75) {
              requestClose();
            } else {
              setDragOffsetY(0);
              animateBottomSheetSnapBack(sheetRef.current);
            }
            touchStartY.current = null;
          }}
        >
          {/* Drag handle */}
          <div className="pt-3 pb-1 flex justify-center">
            <span
              aria-hidden="true"
              className={`w-10 h-1.5 rounded-full transition-all duration-150 ${
                isDragging
                  ? 'bg-[#B91C1C]/75 scale-x-125'
                  : 'bg-[#141312]/20'
              }`}
            />
          </div>

          {/* Header */}
          <div className="px-6 pt-3 pb-3 border-b border-[#141312]/10 flex items-start justify-between gap-4">
            <div className="min-w-0">
              {subtitle && (
                <p className="text-xs font-medium text-[#1E324A]/75 mb-1">
                  {subtitle}
                </p>
              )}
              <h3
                id={titleId}
                className="font-display text-xl md:text-2xl font-medium text-[#141312] leading-snug"
              >
                {title}
              </h3>
            </div>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={requestClose}
              aria-label="Cerrar ventana"
              className="btn-tactile min-w-[44px] min-h-[44px] -mr-2 -mt-1 rounded-full flex items-center justify-center text-[#141312]/70 hover:text-[#141312] hover:bg-[#141312]/5 focus-visible:outline-2 focus-visible:outline-[#B91C1C] shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div
          className={`px-6 py-5 overflow-y-auto overscroll-contain space-y-4 ${
            !footer ? 'pb-safe' : ''
          }`}
        >
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="px-6 pt-4 pb-safe border-t border-[#141312]/10 bg-[#F5EFE6]/85 md:rounded-b-3xl">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}

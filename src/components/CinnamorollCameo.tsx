import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Gift } from 'lucide-react';
import {
  getNextCameoAppearance,
  type CameoAppearance,
  type CameoPlacementId,
} from '../utils/cinnamorollCameo';
import { prefersReducedMotion } from '../utils/gsapAnimations';
import { CinnamorollCharacter } from './CinnamorollArtwork';

interface CinnamorollCameoProps {
  paused?: boolean;
  catchDisabled?: boolean;
  onCatchCoupon: () => void;
}

const HOLD_DURATION_MS = 650;

interface PlacementStyleSpec {
  containerStyle: React.CSSProperties;
  containerPositionClass: string;
  visibleTransform: string;
  hiddenTransform: string;
  characterTransform: string;
  layoutClass: string;
  bubbleOrderClass: string;
  bubbleSpacingClass: string;
  bubbleCornerClass: string;
}

function getPlacementStyleSpec(id: CameoPlacementId): PlacementStyleSpec {
  switch (id) {
    case 'bottom-left':
      return {
        containerStyle: {
          bottom: 'calc(0.45rem + env(safe-area-inset-bottom, 0px))',
        },
        containerPositionClass: 'left-2 sm:left-6 origin-bottom-left',
        visibleTransform: 'opacity-100 translate-y-0 translate-x-0',
        hiddenTransform: 'opacity-0 translate-y-10 -translate-x-4',
        characterTransform: '',
        layoutClass: 'flex-row items-end gap-1.5',
        bubbleOrderClass: 'order-2',
        bubbleSpacingClass: 'mb-9 sm:mb-11',
        bubbleCornerClass: 'rounded-bl-sm',
      };

    case 'bottom-right':
      return {
        containerStyle: {
          bottom: 'calc(0.45rem + env(safe-area-inset-bottom, 0px))',
        },
        containerPositionClass: 'right-2 sm:right-6 origin-bottom-right',
        visibleTransform: 'opacity-100 translate-y-0 translate-x-0',
        hiddenTransform: 'opacity-0 translate-y-10 translate-x-4',
        characterTransform: '-scale-x-100',
        layoutClass: 'flex-row items-end gap-1.5',
        bubbleOrderClass: 'order-1',
        bubbleSpacingClass: 'mb-9 sm:mb-11',
        bubbleCornerClass: 'rounded-br-sm',
      };

    case 'bottom-center':
      return {
        containerStyle: {
          bottom: 'calc(0.35rem + env(safe-area-inset-bottom, 0px))',
        },
        containerPositionClass: 'left-1/2 -translate-x-1/2 origin-bottom',
        visibleTransform: 'opacity-100 translate-y-0',
        hiddenTransform: 'opacity-0 translate-y-12',
        characterTransform: '',
        layoutClass: 'flex-col items-center gap-1',
        bubbleOrderClass: 'order-1',
        bubbleSpacingClass: 'mb-0',
        bubbleCornerClass: 'rounded-b-xl',
      };

    case 'top-right-upside-down':
      return {
        containerStyle: {
          top: 'calc(3.45rem + env(safe-area-inset-top, 0px))',
        },
        containerPositionClass: 'right-2 sm:right-6 origin-top-right',
        visibleTransform: 'opacity-100 translate-y-0 translate-x-0',
        hiddenTransform: 'opacity-0 -translate-y-12 translate-x-3',
        characterTransform: 'rotate-180',
        layoutClass: 'flex-row items-start gap-1.5',
        bubbleOrderClass: 'order-1',
        bubbleSpacingClass: 'mt-7 sm:mt-8',
        bubbleCornerClass: 'rounded-tr-sm',
      };

    case 'top-left-upside-down':
      return {
        containerStyle: {
          top: 'calc(3.45rem + env(safe-area-inset-top, 0px))',
        },
        containerPositionClass: 'left-2 sm:left-6 origin-top-left',
        visibleTransform: 'opacity-100 translate-y-0 translate-x-0',
        hiddenTransform: 'opacity-0 -translate-y-12 -translate-x-3',
        characterTransform: 'rotate-180 -scale-x-100',
        layoutClass: 'flex-row items-start gap-1.5',
        bubbleOrderClass: 'order-2',
        bubbleSpacingClass: 'mt-7 sm:mt-8',
        bubbleCornerClass: 'rounded-tl-sm',
      };

    case 'top-center-upside-down':
      return {
        containerStyle: {
          top: 'calc(3.4rem + env(safe-area-inset-top, 0px))',
        },
        containerPositionClass: 'left-1/2 -translate-x-1/2 origin-top',
        visibleTransform: 'opacity-100 translate-y-0',
        hiddenTransform: 'opacity-0 -translate-y-12',
        characterTransform: 'rotate-180',
        layoutClass: 'flex-col items-center gap-1',
        bubbleOrderClass: 'order-2',
        bubbleSpacingClass: 'mt-0.5',
        bubbleCornerClass: 'rounded-t-xl',
      };

    case 'left-edge':
      return {
        containerStyle: {
          top: '44%',
        },
        containerPositionClass: 'left-0 origin-left -translate-y-1/2',
        visibleTransform: 'opacity-100 translate-x-0',
        hiddenTransform: 'opacity-0 -translate-x-16',
        characterTransform: 'rotate-[80deg] -ml-3',
        layoutClass: 'flex-row items-center gap-1',
        bubbleOrderClass: 'order-2',
        bubbleSpacingClass: '-ml-1',
        bubbleCornerClass: 'rounded-tl-sm',
      };

    case 'right-edge':
      return {
        containerStyle: {
          top: '46%',
        },
        containerPositionClass: 'right-0 origin-right -translate-y-1/2',
        visibleTransform: 'opacity-100 translate-x-0',
        hiddenTransform: 'opacity-0 translate-x-16',
        characterTransform: '-rotate-[80deg] -scale-x-100 -mr-3',
        layoutClass: 'flex-row items-center gap-1',
        bubbleOrderClass: 'order-1',
        bubbleSpacingClass: '-mr-1',
        bubbleCornerClass: 'rounded-tr-sm',
      };
  }
}

/**
 * Apariciones juguetonas de Cinnamoroll desde cualquier borde o esquina de la pantalla,
 * incluyendo asomarse de cabeza desde la parte superior con diálogos tiernos.
 * Si Jaqui lo mantiene presionado, lo atrapa y le muestra un regalito con un cupón secreto.
 */
function getInitialCameoStep(): number {
  if (typeof window === 'undefined') return 0;
  const raw = new URLSearchParams(window.location.search).get('cameoStep');
  if (!raw) return 0;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

export function CinnamorollCameo({
  paused = false,
  catchDisabled = false,
  onCatchCoupon,
}: CinnamorollCameoProps) {
  const initialStep = getInitialCameoStep();
  const stepRef = useRef(initialStep);
  const [visible, setVisible] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [isCaught, setIsCaught] = useState(false);
  const [appearance, setAppearance] = useState<CameoAppearance>(() =>
    getNextCameoAppearance(initialStep, 0)
  );

  const holdRafRef = useRef<number | null>(null);
  const holdStartRef = useRef<number | null>(null);
  const isInteractingRef = useRef(false);
  const caughtTimeoutRef = useRef<number | null>(null);

  isInteractingRef.current = isHolding || isCaught;

  const stopHoldLoop = useCallback(() => {
    if (holdRafRef.current !== null) {
      window.cancelAnimationFrame(holdRafRef.current);
      holdRafRef.current = null;
    }
    holdStartRef.current = null;
    setIsHolding(false);
  }, []);

  useEffect(() => {
    let settleTimer: number | null = null;
    const onScroll = () => {
      if (isInteractingRef.current) return;
      setIsScrolling(true);
      if (settleTimer !== null) window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => {
        setIsScrolling(false);
      }, 900);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (settleTimer !== null) window.clearTimeout(settleTimer);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (holdRafRef.current !== null) {
        window.cancelAnimationFrame(holdRafRef.current);
      }
      if (caughtTimeoutRef.current !== null) {
        window.clearTimeout(caughtTimeoutRef.current);
      }
    };
  }, []);

  // Auto-soltar si lo atrapó pero no abrió el regalito tras 11 segundos
  useEffect(() => {
    if (!isCaught) return;
    caughtTimeoutRef.current = window.setTimeout(() => {
      setIsCaught(false);
      setHoldProgress(0);
    }, 11000);
    return () => {
      if (caughtTimeoutRef.current !== null) {
        window.clearTimeout(caughtTimeoutRef.current);
        caughtTimeoutRef.current = null;
      }
    };
  }, [isCaught]);

  useEffect(() => {
    if (!catchDisabled) return;
    stopHoldLoop();
    setIsCaught(false);
    setHoldProgress(0);
  }, [catchDisabled, stopHoldLoop]);

  const effectivelyPaused = paused || isScrolling;

  useEffect(() => {
    if (prefersReducedMotion() || effectivelyPaused) {
      stopHoldLoop();
      setIsCaught(false);
      setHoldProgress(0);
      setVisible(false);
      return;
    }

    let showTimer: number | null = null;
    let hideTimer: number | null = null;
    let prepTimer: number | null = null;
    let cancelled = false;

    const tryHideAndAdvance = () => {
      if (cancelled) return;
      if (isInteractingRef.current) {
        hideTimer = window.setTimeout(tryHideAndAdvance, 1400);
        return;
      }
      setVisible(false);
      prepTimer = window.setTimeout(() => {
        if (cancelled) return;
        stepRef.current += 1;
        setAppearance(getNextCameoAppearance(stepRef.current, 0));
        scheduleCycle(10500);
      }, 980);
    };

    const scheduleCycle = (delayMs: number) => {
      showTimer = window.setTimeout(() => {
        if (cancelled) return;
        setVisible(true);
        hideTimer = window.setTimeout(tryHideAndAdvance, 5200);
      }, delayMs);
    };

    const firstDelay =
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).has('cameoStep')
        ? 450
        : 2800;
    scheduleCycle(firstDelay);

    return () => {
      cancelled = true;
      if (showTimer !== null) window.clearTimeout(showTimer);
      if (hideTimer !== null) window.clearTimeout(hideTimer);
      if (prepTimer !== null) window.clearTimeout(prepTimer);
    };
  }, [effectivelyPaused, stopHoldLoop]);

  const handleHoldStart = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!visible || isCaught || catchDisabled) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsHolding(true);
    holdStartRef.current = performance.now();

    const tick = (now: number) => {
      if (holdStartRef.current === null) return;
      const elapsed = now - holdStartRef.current;
      const ratio = Math.min(1, elapsed / HOLD_DURATION_MS);
      setHoldProgress(ratio);
      if (ratio >= 1) {
        stopHoldLoop();
        setIsCaught(true);
        return;
      }
      holdRafRef.current = window.requestAnimationFrame(tick);
    };
    holdRafRef.current = window.requestAnimationFrame(tick);
  };

  const handleHoldCancel = (e?: React.PointerEvent<HTMLButtonElement>) => {
    if (e && e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (isCaught) return;
    stopHoldLoop();
    setHoldProgress(0);
  };

  const handleOpenCaughtGift = () => {
    setIsCaught(false);
    setHoldProgress(0);
    setVisible(false);
    onCatchCoupon();
  };

  const spec = getPlacementStyleSpec(appearance.placement.id);
  const ringCircumference = 2 * Math.PI * 34;
  const ringDashOffset = ringCircumference * (1 - holdProgress);

  return (
    <div
      data-testid="cinnamoroll-cameo"
      data-visible={visible ? 'true' : 'false'}
      data-caught={isCaught ? 'true' : 'false'}
      data-placement={appearance.placement.id}
      data-upside-down={appearance.placement.upsideDown ? 'true' : 'false'}
      style={spec.containerStyle}
      className={`pointer-events-none fixed z-[25] select-none scale-[0.82] sm:scale-95 transition-all duration-[920ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${spec.containerPositionClass} ${
        visible ? spec.visibleTransform : spec.hiddenTransform
      }`}
    >
      <div className={`relative flex ${spec.layoutClass}`}>
        {/* Burbujita de diálogo + regalo cuando Jaqui lo atrapa */}
        <div
          className={`${spec.bubbleOrderClass} ${spec.bubbleSpacingClass} flex flex-col items-center gap-1.5 transition-all duration-500 ${
            visible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
          }`}
        >
          <div
            className={`max-w-[215px] sm:max-w-[245px] rounded-2xl ${spec.bubbleCornerClass} bg-gradient-to-b from-[#FFFDF9]/98 to-[#F5EDE1]/96 border border-[#8A6242]/24 px-3.5 py-1.5 shadow-[0_10px_24px_-10px_rgba(30,50,74,0.35)] text-[11px] sm:text-xs font-medium text-[#1E324A] leading-snug text-center`}
          >
            {isCaught
              ? '¡Me atrapaste, Jaqui! Toma este regalito'
              : isHolding
                ? '¡Ay, casi me atrapas…!'
                : appearance.dialogue}
          </div>

          {isCaught && visible && !catchDisabled && (
            <button
              type="button"
              data-testid="cinnamoroll-gift-box"
              onClick={handleOpenCaughtGift}
              className="pointer-events-auto btn-tactile btn-wax min-h-[38px] px-3.5 py-1.5 text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1.5 shadow-lg focus-visible:outline-2 focus-visible:outline-[#B91C1C]"
            >
              <Gift className="w-3.5 h-3.5 text-[#FEF08A] animate-gift-wiggle" />
              <span>Abrir regalito</span>
            </button>
          )}
        </div>

        {/* Botón interactivo sobre Cinnamoroll: mantener presionado para atraparlo (solo mientras no se haya cobrado su cupón) */}
        <div
          className={`${spec.bubbleOrderClass === 'order-2' ? 'order-1' : 'order-2'} relative shrink-0`}
        >
          <button
            type="button"
            data-testid="cinnamoroll-catch-target"
            data-catch-disabled={catchDisabled ? 'true' : 'false'}
            aria-label={
              catchDisabled
                ? 'Cinnamoroll saludando'
                : 'Mantén presionado a Cinnamoroll para atraparlo y recibir un cupón'
            }
            disabled={!visible || catchDisabled}
            onPointerDown={handleHoldStart}
            onPointerUp={handleHoldCancel}
            onPointerCancel={handleHoldCancel}
            onPointerLeave={handleHoldCancel}
            onContextMenu={(e) => e.preventDefault()}
            onKeyDown={(e) => {
              if (
                (e.key === 'Enter' || e.key === ' ') &&
                visible &&
                !isCaught &&
                !catchDisabled
              ) {
                e.preventDefault();
                setHoldProgress(1);
                setIsCaught(true);
              }
            }}
            className={`relative block rounded-full p-0.5 touch-none select-none focus-visible:outline-2 focus-visible:outline-[#4A8FE7] transition-transform duration-200 ${
              visible && !catchDisabled
                ? 'pointer-events-auto cursor-pointer'
                : 'pointer-events-none'
            } ${isHolding ? 'scale-95' : isCaught ? 'scale-105' : catchDisabled ? '' : 'hover:scale-105'}`}
          >
            {/* Aro circular de progreso mientras se mantiene presionado */}
            {(isHolding || isCaught) && (
              <svg
                viewBox="0 0 80 80"
                className="pointer-events-none absolute -inset-1.5 w-[calc(100%+12px)] h-[calc(100%+12px)] -rotate-90"
                aria-hidden="true"
              >
                <circle
                  cx="40"
                  cy="40"
                  r="34"
                  fill="none"
                  stroke="rgba(255,255,255,0.65)"
                  strokeWidth="3.5"
                />
                <circle
                  cx="40"
                  cy="40"
                  r="34"
                  fill="none"
                  stroke={isCaught ? '#EC4899' : '#4A8FE7'}
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={isCaught ? 0 : ringDashOffset}
                />
              </svg>
            )}

            <CinnamorollCharacter
              isCaught={isCaught}
              className={`w-[88px] h-[72px] sm:w-[104px] sm:h-[84px] drop-shadow-[0_6px_14px_rgba(30,50,74,0.18)] ${spec.characterTransform}`}
            />
          </button>
        </div>
      </div>
    </div>
  );
}

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowDown, BookOpenCheck, Pencil, RotateCcw, Ticket } from 'lucide-react';
import { LETTER_STANZAS, type LetterStanza } from '../data/jaquiContent';
import { animateLetterStanza, animateProgressBar } from '../utils/gsapAnimations';
import {
  canTriggerSecretMiniGame,
  type SecretCouponId,
} from '../utils/secretCoupons';
import { TangerineMark } from './TangerineMotifs';

interface LetterSectionProps {
  stanzas?: LetterStanza[];
  revealedCount: number;
  discoveredCouponIds: string[];
  isEditMode?: boolean;
  onRevealNext: () => void;
  onRevealAll: () => void;
  onRestartLetter: () => void;
  onDiscoverCoupon: (couponId: SecretCouponId) => void;
  onEditStanza?: (stanza: LetterStanza, sortOrder: number) => void;
}

export function LetterSection({
  stanzas = LETTER_STANZAS,
  revealedCount,
  discoveredCouponIds,
  isEditMode = false,
  onRevealNext,
  onRevealAll,
  onRestartLetter,
  onDiscoverCoupon,
  onEditStanza,
}: LetterSectionProps) {
  const safeRevealed = Math.min(Math.max(1, revealedCount), stanzas.length);
  const visibleStanzas = stanzas.slice(0, safeRevealed);
  const isComplete = safeRevealed >= stanzas.length;
  const canPeelCorner = canTriggerSecretMiniGame(
    discoveredCouponIds,
    'coupon-carta-peel'
  );

  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const stanzaElsRef = useRef<Record<string, HTMLElement | null>>({});
  const prevRevealedRef = useRef<number>(0);

  // Estado del mini-juego de la pestaña doblada en la primera parte de la carta
  const [peelProgress, setPeelProgress] = useState(0);
  const [isPeeling, setIsPeeling] = useState(false);
  const peelOriginRef = useRef<{ x: number; y: number; moved: number } | null>(null);
  const peelResetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    animateProgressBar(
      progressBarRef.current,
      stanzas.length > 0 ? safeRevealed / stanzas.length : 1
    );
  }, [safeRevealed, stanzas.length]);

  useEffect(() => {
    return () => {
      if (peelResetTimerRef.current !== null) {
        window.clearTimeout(peelResetTimerRef.current);
      }
    };
  }, []);

  useLayoutEffect(() => {
    const startIdx =
      safeRevealed <= prevRevealedRef.current ? 0 : prevRevealedRef.current;
    prevRevealedRef.current = safeRevealed;

    const toAnimate = stanzas.slice(startIdx, safeRevealed);
    const cleanups = toAnimate.map((stanza) =>
      animateLetterStanza(stanzaElsRef.current[stanza.id] ?? null)
    );

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, [safeRevealed, stanzas]);

  const handleRestart = () => {
    prevRevealedRef.current = 0;
    onRestartLetter();
  };

  const triggerPeelReveal = () => {
    if (!canPeelCorner) return;
    setPeelProgress(1);
    setIsPeeling(false);
    if (peelResetTimerRef.current !== null) {
      window.clearTimeout(peelResetTimerRef.current);
    }
    peelResetTimerRef.current = window.setTimeout(() => {
      onDiscoverCoupon('coupon-carta-peel');
      setPeelProgress(0);
    }, 240);
  };

  const handlePeelPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    peelOriginRef.current = { x: e.clientX, y: e.clientY, moved: 0 };
    setIsPeeling(true);
  };

  const handlePeelPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const origin = peelOriginRef.current;
    if (!origin) return;
    const dx = origin.x - e.clientX;
    const dy = origin.y - e.clientY;
    const totalDrag = Math.hypot(dx, dy);
    origin.moved = Math.max(origin.moved, totalDrag);
    const directionalDrag = Math.max(0, dx * 0.72 + dy * 0.72);
    const next = Math.min(1, Math.max(0, directionalDrag / 115));
    setPeelProgress(next);
  };

  const handlePeelPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const origin = peelOriginRef.current;
    peelOriginRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (!origin) {
      setIsPeeling(false);
      setPeelProgress(0);
      return;
    }

    // Si arrastró suficiente hacia arriba-izquierda o hizo un toque directo, revela el cupón
    if (peelProgress >= 0.45 || origin.moved < 10) {
      triggerPeelReveal();
    } else {
      setIsPeeling(false);
      setPeelProgress(0);
    }
  };

  const handlePeelPointerCancel = () => {
    peelOriginRef.current = null;
    setIsPeeling(false);
    setPeelProgress(0);
  };

  const cornerSizePx = Math.round(58 + peelProgress * 84);

  return (
    <section
      aria-labelledby="letter-heading"
      className="max-w-3xl mx-auto space-y-8"
    >
      {/* Cabecera editorial limpia */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-medium text-[#1E324A]/75">
          <TangerineMark className="w-4 h-4 text-[#D96B27]" filled />
          <span>Carta principal</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {safeRevealed} de {stanzas.length} partes
          </span>
        </div>

        <h1
          id="letter-heading"
          className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-medium text-[#141312] leading-[1.12] tracking-tight"
        >
          Para Jaqui, en tu día
        </h1>

        <p className="text-base text-[#524B44] leading-relaxed max-w-2xl">
          Lee a tu ritmo. Cada botón al final abre la siguiente parte de la
          carta, como ir pelando una mandarina sin prisa.
        </p>

        {/* Hilo sutil de lectura (GSAP scaleX) */}
        <div
          className="w-full max-w-sm h-[3px] bg-[#141312]/10 rounded-full overflow-hidden"
          role="progressbar"
          aria-valuenow={safeRevealed}
          aria-valuemin={1}
          aria-valuemax={stanzas.length}
          aria-label="Progreso de lectura de la carta"
        >
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-[#B91C1C]"
            style={{
              transform: `scaleX(${stanzas.length > 0 ? safeRevealed / stanzas.length : 1})`,
            }}
          />
        </div>
      </div>

      {/* Cuerpo progresivo de la carta con stagger GSAP interno */}
      <div className="space-y-6">
        {visibleStanzas.map((stanza, idx) => {
          const showPeelCorner = idx === 0 && canPeelCorner;
          return (
            <article
              key={stanza.id}
              ref={(el) => {
                stanzaElsRef.current[stanza.id] = el;
              }}
              className={`relative overflow-hidden bg-[#FAF7F2] rounded-3xl border border-[#141312]/10 p-6 sm:p-8 md:p-10 shadow-sm space-y-4 ${
                showPeelCorner ? 'pb-16 sm:pb-12' : ''
              }`}
            >
              <div className="gsap-stanza-line flex flex-wrap items-center justify-between gap-2 text-xs text-[#1E324A]/70">
                <span className="font-medium">{stanza.chapter}</span>
                <div className="flex items-center gap-2">
                  {isEditMode && onEditStanza && (
                    <button
                      type="button"
                      data-testid={`edit-stanza-${stanza.id}`}
                      onClick={() => onEditStanza(stanza, idx + 1)}
                      className="btn-tactile btn-linen min-h-[34px] px-3 py-1 text-xs font-semibold inline-flex items-center gap-1.5 text-[#1E324A]"
                    >
                      <Pencil className="w-3.5 h-3.5 text-[#C95232]" />
                      <span>Editar letra</span>
                    </button>
                  )}
                  <span className="tabular-nums">0{idx + 1}</span>
                </div>
              </div>

              <h2 className="gsap-stanza-line font-display text-xl sm:text-2xl font-medium text-[#141312] leading-snug">
                {stanza.title}
              </h2>

              <div className="space-y-4 text-[15px] sm:text-base text-[#141312]/88 leading-[1.75] max-w-[68ch]">
                {stanza.paragraphs.map((paragraph, pIdx) => (
                  <p key={pIdx} className="gsap-stanza-line">
                    {paragraph}
                  </p>
                ))}
              </div>

              {stanza.marginalia && (
                <p
                  className={`gsap-stanza-line pt-3 border-t border-[#141312]/8 text-xs sm:text-sm italic text-[#1E324A]/80 whitespace-pre-line ${
                    showPeelCorner ? 'pr-16 sm:pr-20' : ''
                  }`}
                >
                  {stanza.marginalia}
                </p>
              )}

              {/* Pestaña doblada arrastrable en la esquina inferior derecha (desaparece al abrirse hasta reiniciar) */}
              {showPeelCorner && (
                <button
                  type="button"
                  data-testid="letter-peel-corner"
                  aria-label="Arrastra o toca la esquina doblada de la carta para revelar un cupón secreto"
                  onPointerDown={handlePeelPointerDown}
                  onPointerMove={handlePeelPointerMove}
                  onPointerUp={handlePeelPointerUp}
                  onPointerCancel={handlePeelPointerCancel}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      triggerPeelReveal();
                    }
                  }}
                  style={{
                    width: `${cornerSizePx}px`,
                    height: `${cornerSizePx}px`,
                  }}
                  className={`group absolute bottom-0 right-0 z-20 touch-none select-none cursor-grab active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-[#B91C1C] ${
                    isPeeling
                      ? ''
                      : 'transition-[width,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]'
                  }`}
                >
                  {/* Fondo dorado que asoma debajo del papel doblado */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-tl from-[#D96B27] via-[#F2B749] to-[#FFF3C4] flex items-end justify-end p-2"
                    style={{
                      clipPath: 'polygon(100% 0, 0 100%, 100% 100%)',
                    }}
                  >
                    <span className="flex flex-col items-end text-[#5C240B] leading-none">
                      <Ticket className="w-3.5 h-3.5 mb-0.5 animate-corner-invite" />
                      {peelProgress > 0.18 && (
                        <span className="text-[9px] font-bold uppercase tracking-wider">
                          Cupón
                        </span>
                      )}
                    </span>
                  </span>

                  {/* Solapa doblada del papel de la carta */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-br from-[#EFE4D2] via-[#FAF7F2] to-[#E2D3BC] shadow-[-6px_-6px_14px_-6px_rgba(20,19,18,0.32)] group-hover:from-[#F4E9D8]"
                    style={{
                      clipPath: 'polygon(0 0, 100% 0, 0 100%)',
                      borderTopLeftRadius: '10px',
                    }}
                  />
                </button>
              )}
            </article>
          );
        })}
      </div>

      {/* Controles de lectura de la carta */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        {!isComplete ? (
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onRevealNext}
              className="btn-tactile btn-twilight group min-h-[48px] px-6 py-2.5 text-sm font-semibold inline-flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C]"
            >
              <span>Siguiente parte</span>
              <ArrowDown className="w-4 h-4 transition-transform duration-300 group-hover:translate-y-0.5" />
            </button>

            <button
              type="button"
              onClick={onRevealAll}
              className="btn-tactile btn-linen min-h-[48px] px-5 py-2.5 text-sm font-medium inline-flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-[#B91C1C]"
            >
              <BookOpenCheck className="w-4 h-4 text-[#C95232]" />
              <span>Mostrar toda la carta</span>
            </button>
          </div>
        ) : (
          <div className="w-full rounded-3xl bg-[#FAF7F2] border border-[#141312]/10 px-6 py-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-[#524B44]">
              Terminaste las {stanzas.length} partes de la carta principal.
            </p>
            <button
              type="button"
              onClick={handleRestart}
              className="btn-tactile btn-linen group min-h-[42px] px-5 py-2 text-xs font-medium inline-flex items-center gap-2"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#C95232] transition-transform duration-300 group-hover:-rotate-45" />
              <span>Releer paso a paso</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

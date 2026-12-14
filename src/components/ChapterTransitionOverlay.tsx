import React, { useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { animateRomanticCurtainTransition } from '../utils/gsapAnimations';
import { TangerineMark } from './TangerineMotifs';

export interface ActiveCurtainTransition {
  key: number;
  variant: 'intro' | 'chapter';
  kicker: string;
  title: string;
  subtitle: string;
  onMidpointSwap: () => void;
}

interface ChapterTransitionOverlayProps {
  transition: ActiveCurtainTransition | null;
  onComplete: () => void;
}

export function ChapterTransitionOverlay({
  transition,
  onComplete,
}: ChapterTransitionOverlayProps) {
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const leftCurtainRef = useRef<HTMLDivElement | null>(null);
  const rightCurtainRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const lineRef = useRef<HTMLDivElement | null>(null);
  const kickerRef = useRef<HTMLParagraphElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const latestTransitionRef = useRef(transition);
  latestTransitionRef.current = transition;

  const transitionKey = transition?.key ?? null;

  useLayoutEffect(() => {
    const active = latestTransitionRef.current;
    if (!active || transitionKey === null) return;

    const cleanup = animateRomanticCurtainTransition(
      {
        backdropEl: backdropRef.current,
        leftCurtainEl: leftCurtainRef.current,
        rightCurtainEl: rightCurtainRef.current,
        contentEl: contentRef.current,
        lineEl: lineRef.current,
        kickerEl: kickerRef.current,
        titleEl: titleRef.current,
      },
      active.variant,
      active.onMidpointSwap,
      () => onCompleteRef.current()
    );

    return cleanup;
  }, [transitionKey]);

  if (!transition || typeof document === 'undefined') return null;

  const isIntro = transition.variant === 'intro';

  return createPortal(
    <div
      ref={backdropRef}
      aria-hidden="true"
      className={`fixed inset-0 z-[70] flex items-center justify-center px-6 overflow-hidden select-none pointer-events-auto ${
        isIntro
          ? 'text-[#FAF7F2]'
          : 'bg-gradient-to-b from-[#16263A]/98 via-[#1B2D42]/98 to-[#141312]/98 text-[#FAF7F2]'
      }`}
    >
      {/* Telón teatral en dos hojas que se abre hacia los lados (Portada -> Carta) */}
      {isIntro && (
        <>
          <div
            ref={leftCurtainRef}
            data-testid="intro-curtain-left"
            className="pointer-events-none absolute inset-y-0 left-0 w-[51%] border-r-2 border-[#F3D5B5]/35 shadow-[14px_0_40px_rgba(0,0,0,0.5)]"
            style={{
              background:
                'repeating-linear-gradient(90deg, rgba(255,255,255,0.035) 0px, rgba(0,0,0,0.16) 28px, rgba(255,255,255,0.025) 56px), linear-gradient(135deg, #101C2B 0%, #1E324A 58%, #152336 100%)',
            }}
          >
            <div className="absolute inset-y-0 right-1 w-px bg-[#D96B27]/25" />
          </div>
          <div
            ref={rightCurtainRef}
            data-testid="intro-curtain-right"
            className="pointer-events-none absolute inset-y-0 right-0 w-[51%] border-l-2 border-[#F3D5B5]/35 shadow-[-14px_0_40px_rgba(0,0,0,0.5)]"
            style={{
              background:
                'repeating-linear-gradient(90deg, rgba(255,255,255,0.025) 0px, rgba(0,0,0,0.16) 28px, rgba(255,255,255,0.035) 56px), linear-gradient(225deg, #101C2B 0%, #1E324A 58%, #152336 100%)',
            }}
          >
            <div className="absolute inset-y-0 left-1 w-px bg-[#D96B27]/25" />
          </div>
        </>
      )}

      {/* Brillo cálido radial tipo vela / luz de cantoya */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: isIntro
            ? 'radial-gradient(circle at 50% 44%, rgba(217,107,39,0.18) 0%, rgba(185,28,28,0.06) 38%, transparent 70%)'
            : 'radial-gradient(circle at 50% 48%, rgba(243,213,181,0.16) 0%, rgba(217,107,39,0.08) 42%, transparent 72%)',
        }}
      />

      {/* Motas cálidas flotantes */}
      <span className="animate-cinema-mote pointer-events-none absolute top-[22%] left-[18%] w-2 h-2 rounded-full bg-[#F3D5B5]/35" />
      <span
        className="animate-cinema-mote pointer-events-none absolute bottom-[26%] right-[20%] w-2.5 h-2.5 rounded-full bg-[#D96B27]/35"
        style={{ animationDelay: '-2.2s' }}
      />
      <span
        className="animate-cinema-mote pointer-events-none absolute top-[34%] right-[24%] w-1.5 h-1.5 rounded-full bg-[#FAF7F2]/30"
        style={{ animationDelay: '-4.1s' }}
      />

      <div
        ref={contentRef}
        className="relative z-10 max-w-lg text-center space-y-4"
      >
        <div className="inline-flex items-center justify-center gap-2 text-xs tracking-[0.18em] uppercase text-[#F3D5B5]/90">
          <TangerineMark className="w-4 h-4 text-[#D96B27]" filled />
          <p ref={kickerRef}>{transition.kicker}</p>
        </div>

        <h2
          ref={titleRef}
          className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-[#FAF7F2] leading-tight"
        >
          {transition.title}
        </h2>

        <div
          ref={lineRef}
          className="mx-auto w-24 h-px origin-center bg-gradient-to-r from-transparent via-[#D96B27]/85 to-transparent"
        />

        <p className="text-sm sm:text-base italic text-[#FAF7F2]/75 leading-relaxed">
          {transition.subtitle}
        </p>
      </div>
    </div>,
    document.body
  );
}

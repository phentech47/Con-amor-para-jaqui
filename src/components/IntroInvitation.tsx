import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, Pencil, QrCode } from 'lucide-react';
import {
  animateIntroEntrance,
  animateIntroExitBeforeCurtain,
} from '../utils/gsapAnimations';
import { advanceSecretResetTaps } from '../utils/experienceState';
import {
  DEFAULT_APP_CONTENT,
  type IntroContentData,
} from '../utils/supabaseContent';
import { TangerineAtmosphere, TangerineMark } from './TangerineMotifs';

interface IntroInvitationProps {
  intro?: IntroContentData;
  isEditMode?: boolean;
  onOpenGift: () => void;
  onSecretReset: () => void;
  onToggleEditMode: () => void;
  onEditIntro?: () => void;
  onOpenShareCard?: () => void;
}

export function IntroInvitation({
  intro = DEFAULT_APP_CONTENT.intro,
  isEditMode = false,
  onOpenGift,
  onSecretReset,
  onToggleEditMode,
  onEditIntro,
  onOpenShareCard,
}: IntroInvitationProps) {
  const [imageError, setImageError] = useState(false);
  const [isOpening, setIsOpening] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [intro.heroImageUrl]);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);
  const kickerRef = useRef<HTMLDivElement | null>(null);
  const headlineRef = useRef<HTMLHeadingElement | null>(null);
  const subcopyRef = useRef<HTMLParagraphElement | null>(null);
  const ctaRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const mediaRef = useRef<HTMLImageElement | null>(null);
  const captionRef = useRef<HTMLParagraphElement | null>(null);
  const footerRef = useRef<HTMLElement | null>(null);
  const exitCleanupRef = useRef<(() => void) | null>(null);

  const safetyResetRef = useRef<number | null>(null);
  const secretTapCountRef = useRef(0);
  const secretTapTimerRef = useRef<number | null>(null);
  const secretEditTapCountRef = useRef(0);
  const secretEditTapTimerRef = useRef<number | null>(null);

  useLayoutEffect(() => {
    const cleanup = animateIntroEntrance({
      headerEl: headerRef.current,
      kickerEl: kickerRef.current,
      headlineEl: headlineRef.current,
      subcopyEl: subcopyRef.current,
      ctaEl: ctaRef.current,
      frameEl: frameRef.current,
      mediaEl: mediaRef.current,
      captionEl: captionRef.current,
      footerEl: footerRef.current,
      glowEl: glowRef.current,
    });
    return () => {
      cleanup();
      exitCleanupRef.current?.();
      if (safetyResetRef.current !== null) {
        window.clearTimeout(safetyResetRef.current);
      }
      if (secretTapTimerRef.current !== null) {
        window.clearTimeout(secretTapTimerRef.current);
      }
      if (secretEditTapTimerRef.current !== null) {
        window.clearTimeout(secretEditTapTimerRef.current);
      }
    };
  }, []);

  const handleSecretResetTap = () => {
    if (isOpening) return;
    if (secretTapTimerRef.current !== null) {
      window.clearTimeout(secretTapTimerRef.current);
      secretTapTimerRef.current = null;
    }

    const result = advanceSecretResetTaps(secretTapCountRef.current, 3);
    secretTapCountRef.current = result.nextCount;

    if (result.triggered) {
      onSecretReset();
      return;
    }

    secretTapTimerRef.current = window.setTimeout(() => {
      secretTapCountRef.current = 0;
      secretTapTimerRef.current = null;
    }, 2200);
  };

  const handleSecretEditTap = () => {
    if (isOpening) return;
    if (secretEditTapTimerRef.current !== null) {
      window.clearTimeout(secretEditTapTimerRef.current);
      secretEditTapTimerRef.current = null;
    }

    const result = advanceSecretResetTaps(secretEditTapCountRef.current, 2);
    secretEditTapCountRef.current = result.nextCount;

    if (result.triggered) {
      onToggleEditMode();
      return;
    }

    secretEditTapTimerRef.current = window.setTimeout(() => {
      secretEditTapCountRef.current = 0;
      secretEditTapTimerRef.current = null;
    }, 2200);
  };

  const handleOpen = () => {
    if (isOpening) return;
    setIsOpening(true);
    exitCleanupRef.current = animateIntroExitBeforeCurtain(rootRef.current);
    safetyResetRef.current = window.setTimeout(() => {
      setIsOpening(false);
    }, 4200);
    onOpenGift();
  };

  return (
    <div
      ref={rootRef}
      className="relative min-h-dvh bg-[#1E324A] text-[#FAF7F2] flex flex-col justify-between overflow-hidden"
    >
      <TangerineAtmosphere darkSurface />

      {/* Luz cálida cinematográfica de fondo */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(circle at 68% 42%, rgba(217,107,39,0.22) 0%, rgba(185,28,28,0.10) 35%, rgba(20,19,18,0.45) 100%)',
        }}
      />

      {/* Motas suaves tipo escena nocturna de película */}
      <span
        aria-hidden="true"
        className="animate-cinema-mote pointer-events-none fixed top-[18%] left-[22%] w-2 h-2 rounded-full bg-[#F3D5B5]/30 z-0"
      />
      <span
        aria-hidden="true"
        className="animate-cinema-mote pointer-events-none fixed bottom-[20%] left-[44%] w-1.5 h-1.5 rounded-full bg-[#D96B27]/35 z-0"
        style={{ animationDelay: '-2.6s' }}
      />
      <span
        aria-hidden="true"
        className="animate-cinema-mote pointer-events-none fixed top-[32%] right-[12%] w-2.5 h-2.5 rounded-full bg-[#F3D5B5]/25 z-0"
        style={{ animationDelay: '-4.2s' }}
      />

      {/* Header minimalista */}
      <header
        ref={headerRef}
        className="relative z-10 w-full max-w-6xl mx-auto px-6 pt-safe mt-5 pb-2 flex items-center justify-between"
      >
        <span className="font-display text-lg tracking-tight text-[#FAF7F2]">
          Para Jaqui
        </span>
        <button
          type="button"
          data-testid="cover-secret-reset-btn"
          onClick={handleSecretResetTap}
          className="text-xs text-[#FAF7F2]/70 tracking-wide bg-transparent border-0 p-0 cursor-default select-none focus-visible:outline-1 focus-visible:outline-[#FAF7F2]/40 rounded"
        >
          Edición de cumpleaños
        </button>
      </header>

      {/* Bloque central editorial */}
      <main className="relative z-10 w-full max-w-6xl mx-auto px-6 py-8 md:py-12 flex-1 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Columna de texto */}
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <div
              ref={kickerRef}
              className="flex items-center gap-2 text-xs text-[#F3D5B5]/90"
            >
              <TangerineMark className="w-4 h-4 text-[#D96B27]" filled />
              <span>{intro.kicker}</span>
            </div>

            <h1
              ref={headlineRef}
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight leading-[1.08] text-[#FAF7F2]"
            >
              {intro.headline}
            </h1>

            <p
              ref={subcopyRef}
              className="text-base sm:text-lg text-[#FAF7F2]/80 leading-relaxed max-w-xl"
            >
              {intro.subcopy}
            </p>

            <div ref={ctaRef} className="pt-2 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={handleOpen}
                disabled={isOpening}
                className="btn-tactile btn-wax group min-h-[52px] px-8 py-3.5 disabled:opacity-90 font-semibold text-base inline-flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAF7F2]"
              >
                <span>{intro.ctaLabel}</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1.5" />
              </button>

              {isEditMode && onEditIntro && (
                <button
                  type="button"
                  data-testid="edit-intro-btn"
                  onClick={onEditIntro}
                  className="btn-tactile btn-moonlight min-h-[48px] px-5 py-2.5 text-sm font-semibold inline-flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-[#F3D5B5]"
                >
                  <Pencil className="w-4 h-4 text-[#F3D5B5]" />
                  <span>Editar portada y foto</span>
                </button>
              )}

              {isEditMode && onOpenShareCard && (
                <button
                  type="button"
                  data-testid="open-share-card-btn"
                  onClick={onOpenShareCard}
                  className="btn-tactile btn-lantern min-h-[48px] px-5 py-2.5 text-sm font-semibold inline-flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-[#FEF08A]"
                >
                  <QrCode className="w-4 h-4 text-[#FEF08A]" />
                  <span>Tarjeta para compartir</span>
                </button>
              )}
            </div>
          </div>

          {/* Columna visual con Ken Burns cinematográfico */}
          <div className="lg:col-span-6 flex items-stretch">
            <div
              ref={frameRef}
              className="w-full rounded-3xl overflow-hidden border border-[#FAF7F2]/15 bg-[#16263A] shadow-2xl relative aspect-[4/5] sm:aspect-[16/10] lg:aspect-auto lg:h-[460px]"
            >
              {!imageError && intro.heroImageUrl ? (
                <img
                  ref={mediaRef}
                  src={intro.heroImageUrl}
                  alt="Portada especial preparada para Jaqui"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#1E324A] to-[#141312]">
                  <TangerineMark className="w-14 h-14 text-[#D96B27] mb-4" filled />
                  <p className="font-display text-xl text-[#FAF7F2]">
                    Un sobre cerrado para {intro.recipient}
                  </p>
                </div>
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#141312]/65 via-transparent to-[#141312]/15 pointer-events-none"
              />
              <p
                ref={captionRef}
                className="absolute bottom-4 left-5 right-5 text-xs text-[#FAF7F2]/85"
              >
                {intro.signatureLine}
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Pie discreto con área segura y botón secreto de modo edición (2 toques) */}
      <footer
        ref={footerRef}
        className="relative z-10 w-full max-w-6xl mx-auto px-6 pb-safe pt-2 mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#FAF7F2]/75"
      >
        <span>
          {isEditMode
            ? 'Modo edición activo · Toca la frase 2 veces para salir'
            : 'Hecho con calma para ti'}
        </span>
        <button
          type="button"
          data-testid="cover-secret-edit-btn"
          onClick={handleSecretEditTap}
          className={`bg-transparent border-0 p-0 cursor-default select-none focus-visible:outline-1 focus-visible:outline-[#FAF7F2]/40 rounded transition-colors ${
            isEditMode ? 'text-[#F3D5B5] font-medium' : 'text-[#FAF7F2]/75'
          }`}
        >
          Si la vida te da mandarinas
        </button>
      </footer>
    </div>
  );
}


import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Camera,
  Check,
  Disc3,
  Heart,
  Sparkles,
  Ticket,
  X,
} from 'lucide-react';
import type {
  CouponCinematicKind,
  SecretCoupon,
  SecretCouponId,
} from '../utils/secretCoupons';
import { prefersReducedMotion } from '../utils/gsapAnimations';
import { CinnamorollCharacter } from './CinnamorollArtwork';
import { RapunzelLantern } from './TangerineMotifs';

interface CouponCinematicModalProps {
  coupon: SecretCoupon | null;
  isRedeemed: boolean;
  isNewlyDiscovered: boolean;
  onClose: () => void;
  onToggleRedeem: (couponId: SecretCouponId) => void;
  onOpenVault: () => void;
}

function CinematicScene({ kind }: { kind: CouponCinematicKind }) {
  switch (kind) {
    case 'tangerine':
      return (
        <div
          className="relative w-52 h-44 mx-auto flex items-center justify-center"
          aria-hidden="true"
        >
          {/* Cupón dorado que emerge desde dentro de la mandarina */}
          <div className="animate-coupon-rise-out absolute z-10 w-24 h-14 rounded-xl bg-gradient-to-br from-[#FFF6D6] via-[#F7D78C] to-[#D98A36] border border-[#FFFBEB]/80 shadow-[0_12px_28px_-6px_rgba(245,158,11,0.7)] flex flex-col items-center justify-center text-[#5A2910]">
            <Ticket className="w-5 h-5" />
            <span className="text-[9px] font-bold tracking-widest uppercase">
              Vale secreto
            </span>
          </div>

          {/* Mandarina que cae y se abre en dos mitades */}
          <div className="animate-tangerine-fall-stage relative w-32 h-32 flex items-center justify-center">
            <svg viewBox="0 0 120 120" className="w-32 h-32 overflow-visible" fill="none">
              {/* Mitad izquierda */}
              <g className="animate-tangerine-split-left origin-[60px_68px]">
                <path
                  d="M60 32C38 32 24 47 24 68C24 89 39 102 60 102V32Z"
                  fill="#EA7A2E"
                  stroke="#9A3412"
                  strokeWidth="2.4"
                />
                <path
                  d="M58 40C43 42 33 53 33 68C33 82 43 93 58 95"
                  fill="#FDBA74"
                  opacity="0.7"
                />
                <path
                  d="M60 32C58 23 63 17 70 15"
                  stroke="#2F5D46"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </g>
              {/* Mitad derecha */}
              <g className="animate-tangerine-split-right origin-[60px_68px]">
                <path
                  d="M60 32C82 32 96 47 96 68C96 89 81 102 60 102V32Z"
                  fill="#D96B27"
                  stroke="#9A3412"
                  strokeWidth="2.4"
                />
                <path
                  d="M62 40C77 42 87 53 87 68C87 82 77 93 62 95"
                  fill="#FDE68A"
                  opacity="0.65"
                />
                <path
                  d="M62 28C72 23 84 26 88 35C77 38 68 35 62 28Z"
                  fill="#3F7A5A"
                  stroke="#244B37"
                  strokeWidth="2"
                />
              </g>
            </svg>
          </div>
        </div>
      );

    case 'cinnamoroll':
      return (
        <div
          className="relative w-56 h-44 mx-auto flex items-center justify-center"
          aria-hidden="true"
        >
          <span className="animate-celestial-pulse absolute w-36 h-36 rounded-full bg-sky-300/25 blur-xl" />
          <div className="animate-coupon-rise-out relative z-20 flex flex-col items-center">
            <CinnamorollCharacter
              isCaught
              className="w-[146px] h-[116px] drop-shadow-[0_14px_24px_rgba(96,165,250,0.42)]"
            />
            <div className="-mt-3 px-3.5 py-1 rounded-full bg-gradient-to-r from-[#E0F2FE] via-[#FFFDF9] to-[#FCE7F3] border border-white shadow-md inline-flex items-center gap-1.5 text-[#1E324A]">
              <Heart className="w-3.5 h-3.5 text-[#EC4899] fill-current" />
              <span className="text-[10px] font-bold tracking-wider uppercase">
                Regalito de Cinnamoroll
              </span>
            </div>
          </div>
          <Sparkles className="w-5 h-5 text-[#FEF08A] absolute top-3 right-6" />
          <Sparkles className="w-4 h-4 text-[#FBCFE8] absolute bottom-6 left-6" />
        </div>
      );

    case 'lantern':
      return (
        <div
          className="relative w-52 h-44 mx-auto flex items-center justify-center"
          aria-hidden="true"
        >
          <span className="animate-celestial-pulse absolute w-36 h-36 rounded-full bg-fuchsia-400/20 blur-xl" />
          <div className="animate-coupon-ticket-pop relative z-10">
            <RapunzelLantern variant="celestial" className="w-24 h-32" />
          </div>
        </div>
      );

    case 'camera':
      return (
        <div
          className="relative w-52 h-44 mx-auto flex items-center justify-center"
          aria-hidden="true"
        >
          <span className="animate-camera-flash absolute w-40 h-40 rounded-full bg-[#FFFBEB] blur-xl" />
          <div className="animate-coupon-ticket-pop relative z-10 w-32 bg-[#FAF7F2] p-2.5 pb-6 rounded-xl shadow-2xl border border-[#141312]/10 rotate-[-3deg]">
            <div className="aspect-square rounded-lg bg-gradient-to-br from-[#27405D] via-[#1E324A] to-[#B91C1C]/70 flex items-center justify-center text-[#FEF08A]">
              <Camera className="w-9 h-9" />
            </div>
            <p className="mt-2 text-center font-display text-[11px] text-[#141312]">
              Instante secreto
            </p>
          </div>
        </div>
      );

    case 'vinyl':
      return (
        <div
          className="relative w-52 h-44 mx-auto flex items-center justify-center"
          aria-hidden="true"
        >
          <div className="animate-vinyl-spin w-28 h-28 rounded-full bg-gradient-to-br from-[#111827] via-[#1E324A] to-[#0B1220] border-2 border-[#F3D5B5]/45 shadow-2xl flex items-center justify-center">
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#D96B27] to-[#B91C1C] flex items-center justify-center border border-[#FFFBEB]/60">
              <Disc3 className="w-6 h-6 text-[#FFFBEB]" />
            </div>
          </div>
          <span
            className="animate-music-note absolute top-6 right-8 text-lg text-[#FEF08A]"
            style={{ '--note-x': '14px' } as React.CSSProperties}
          >
            ♪
          </span>
          <span
            className="animate-music-note absolute top-10 left-8 text-base text-[#F3D5B5]"
            style={{ '--note-x': '-14px', animationDelay: '180ms' } as React.CSSProperties}
          >
            ♫
          </span>
        </div>
      );

    case 'peel':
    default:
      return (
        <div
          className="relative w-52 h-44 mx-auto flex items-center justify-center"
          aria-hidden="true"
        >
          <div className="relative w-36 h-28 rounded-2xl bg-[#FAF7F2] border border-[#D96B27]/35 shadow-xl overflow-hidden flex items-center justify-center">
            <div className="animate-coupon-rise-out w-24 h-14 rounded-xl bg-gradient-to-br from-[#FFF6D6] via-[#F7D78C] to-[#D98A36] border border-[#FFFBEB] shadow-md flex flex-col items-center justify-center text-[#5A2910]">
              <Sparkles className="w-4 h-4" />
              <span className="text-[9px] font-bold tracking-widest uppercase">
                Bajo la carta
              </span>
            </div>
            <span
              className="absolute bottom-0 right-0 w-12 h-12 bg-gradient-to-tl from-[#D96B27]/35 via-[#EFE4D2] to-[#FAF7F2] shadow-inner"
              style={{ clipPath: 'polygon(100% 0, 0 100%, 100% 100%)' }}
            />
          </div>
        </div>
      );
  }
}

export function CouponCinematicModal({
  coupon,
  isRedeemed,
  isNewlyDiscovered,
  onClose,
  onToggleRedeem,
  onOpenVault,
}: CouponCinematicModalProps) {
  const titleId = useId();
  const [phase, setPhase] = useState<'cinematic' | 'ticket'>('cinematic');
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!coupon) return;
    if (prefersReducedMotion()) {
      setPhase('ticket');
      return;
    }
    setPhase('cinematic');
    const timer = window.setTimeout(() => {
      setPhase('ticket');
    }, 1400);
    return () => window.clearTimeout(timer);
  }, [coupon]);

  useEffect(() => {
    if (!coupon) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [coupon]);

  if (!coupon || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      data-testid="coupon-cinematic-modal"
      data-phase={phase}
      data-coupon-id={coupon.id}
    >
      {/* Fondo nocturno cálido */}
      <button
        type="button"
        aria-label="Cerrar cupón secreto"
        onClick={() => {
          if (phase === 'cinematic') {
            setPhase('ticket');
          } else {
            onClose();
          }
        }}
        className="fixed inset-0 bg-[#0E1724]/88"
      />

      {phase === 'cinematic' ? (
        <div
          onClick={() => setPhase('ticket')}
          className="relative z-10 w-full max-w-md text-center space-y-5 px-4 py-8 cursor-pointer select-none"
        >
          <CinematicScene kind={coupon.cinematic} />
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#F3D5B5]">
              Secreto encontrado
            </p>
            <p
              id={titleId}
              className="font-display text-xl sm:text-2xl text-[#FAF7F2] leading-snug"
            >
              {coupon.cinematicCaption}
            </p>
          </div>
        </div>
      ) : (
        <div className="animate-coupon-ticket-pop relative z-10 w-full max-w-md">
          {/* Boleto vintage dorado y lino con muescas laterales alineadas a la línea punteada */}
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-b from-[#FFFDF7] via-[#FAF3E3] to-[#F2E3C9] text-[#141312] border border-[#D98A36]/45 shadow-[0_28px_70px_-14px_rgba(0,0,0,0.62)]">
            {/* Franja superior de sello */}
            <div className="px-6 pt-5 pb-4 bg-gradient-to-r from-[#1E324A] via-[#27405D] to-[#1E324A] text-[#FAF7F2] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#F3D5B5]">
                <Ticket className="w-4 h-4 text-[#FBBF24]" />
                <span>
                  {isNewlyDiscovered ? '¡Nuevo cupón desbloqueado!' : 'Cupón secreto'}
                </span>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar cupón"
                className="min-w-[36px] min-h-[36px] -mr-2 rounded-full flex items-center justify-center text-[#FAF7F2]/80 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Parte superior del boleto */}
            <div className="relative px-7 pt-6 pb-5 text-center space-y-2.5 border-b border-dashed border-[#8A6242]/35">
              {/* Muescas circulares laterales alineadas con la perforación */}
              <span
                aria-hidden="true"
                className="absolute -left-3.5 -bottom-3.5 w-7 h-7 rounded-full bg-[#0E1724]/90"
              />
              <span
                aria-hidden="true"
                className="absolute -right-3.5 -bottom-3.5 w-7 h-7 rounded-full bg-[#0E1724]/90"
              />

              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#9A3412] tabular-nums">
                <span>{coupon.code}</span>
                <span aria-hidden="true">·</span>
                <span>{coupon.whereLabel}</span>
              </div>

              <h2
                id={titleId}
                className="font-display text-2xl sm:text-[1.7rem] font-medium text-[#141312] leading-tight"
              >
                {coupon.title}
              </h2>

              <p className="text-xs sm:text-sm font-semibold text-[#B91C1C]">
                {coupon.benefit}
              </p>
            </div>

            {/* Parte inferior del boleto (cuerpo y acciones) */}
            <div className="px-7 pt-5 pb-6 space-y-5">
              <p className="text-sm sm:text-[15px] text-[#3F3832] leading-[1.7] text-center">
                {coupon.description}
              </p>

              <div className="rounded-2xl bg-[#FFFDF9]/80 border border-[#8A6242]/20 px-4 py-2.5 text-center text-xs text-[#1E324A]/85">
                Válido entre Jaqui y Darien · Sin fecha de vencimiento
              </div>

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => onToggleRedeem(coupon.id)}
                  className={`btn-tactile w-full min-h-[48px] px-5 py-2.5 text-sm font-semibold inline-flex items-center justify-center gap-2 ${
                    isRedeemed ? 'btn-twilight' : 'btn-wax'
                  }`}
                >
                  <Check className="w-4 h-4" />
                  <span>
                    {isRedeemed ? 'Cupón canjeado' : 'Marcar como canjeado'}
                  </span>
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenVault();
                    }}
                    className="btn-tactile btn-linen min-h-[44px] px-4 py-2 text-xs font-medium inline-flex items-center justify-center gap-1.5"
                  >
                    <Ticket className="w-3.5 h-3.5 text-[#C95232]" />
                    <span>Ver cuponera</span>
                  </button>

                  <button
                    type="button"
                    onClick={onClose}
                    className="btn-tactile btn-linen min-h-[44px] px-4 py-2 text-xs font-medium inline-flex items-center justify-center"
                  >
                    Guardar y seguir
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>,
    document.body
  );
}

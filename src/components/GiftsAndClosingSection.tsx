import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  Camera,
  Check,
  Eye,
  Gift,
  Heart,
  Lock,
  Pencil,
  Plus,
} from 'lucide-react';
import {
  JAQUI_GIFTS,
  type GiftItem,
} from '../data/jaquiContent';
import {
  DEFAULT_APP_CONTENT,
  formatGiftOrderLabel,
  type ClosingContentData,
  type GiftsIntroData,
} from '../utils/supabaseContent';
import {
  animateCardsBatch,
  animateGiftUnlock,
  animateLanternBurst,
  animateProgressBar,
  getGsap,
  prefersReducedMotion,
} from '../utils/gsapAnimations';
import {
  findNextLockedGiftId,
  getGiftCardStatus,
  getGiftProgressSummary,
} from '../utils/experienceState';
import {
  canTriggerSecretMiniGame,
  type SecretCouponId,
} from '../utils/secretCoupons';
import {
  computeCelestialLanternFlightPlan,
  computeLanternFlightPlan,
} from '../utils/lanternFlight';
import { BottomSheet } from './BottomSheet';
import { GiftMotifIcon, RapunzelLantern, TangerineMark } from './TangerineMotifs';

interface GiftsAndClosingSectionProps {
  gifts?: GiftItem[];
  giftsIntro?: GiftsIntroData;
  closing?: ClosingContentData;
  isEditMode?: boolean;
  unlockedGiftIds: string[];
  viewedGiftIds: string[];
  discoveredCouponIds: string[];
  lanternsReleased: number;
  selectedGift: GiftItem | null;
  onSelectGift: (gift: GiftItem | null) => void;
  onUnlockGift: (giftId: string) => void;
  onToggleViewedGift: (giftId: string) => void;
  onUnlockNextGift: () => void;
  onNotifyWaitTurn: () => void;
  onReleaseLantern: () => void;
  onDiscoverCoupon: (couponId: SecretCouponId) => void;
  onEditGiftsIntro?: () => void;
  onAddGift?: () => void;
  onEditGift?: (gift: GiftItem, sortOrder: number) => void;
  onEditClosing?: () => void;
}

interface FloatingLantern {
  id: number;
  leftPercent: number;
  sizeClass: string;
  startBottomPx: number;
}

interface CelestialLantern {
  id: number;
  leftPercent: number;
  startBottomPx: number;
  leg1Y: number;
  leg2Y: number;
  leg3Y: number;
}

export function GiftsAndClosingSection({
  gifts = JAQUI_GIFTS,
  giftsIntro = DEFAULT_APP_CONTENT.giftsIntro,
  closing = DEFAULT_APP_CONTENT.closing,
  isEditMode = false,
  unlockedGiftIds,
  viewedGiftIds,
  discoveredCouponIds,
  lanternsReleased,
  selectedGift,
  onSelectGift,
  onUnlockGift,
  onToggleViewedGift,
  onUnlockNextGift,
  onNotifyWaitTurn,
  onReleaseLantern,
  onDiscoverCoupon,
  onEditGiftsIntro,
  onAddGift,
  onEditGift,
  onEditClosing,
}: GiftsAndClosingSectionProps) {
  const [floatingLanterns, setFloatingLanterns] = useState<FloatingLantern[]>([]);
  const [lastBurstIds, setLastBurstIds] = useState<number[]>([]);
  const [lastBurstBounds, setLastBurstBounds] = useState<{
    containerHeightPx: number;
    launchBottomPx: number;
  }>({ containerHeightPx: 760, launchBottomPx: 20 });
  const [celestialLantern, setCelestialLantern] = useState<CelestialLantern | null>(
    null
  );
  const [closingPhotoFailed, setClosingPhotoFailed] = useState(false);
  const [giftPhotoFailed, setGiftPhotoFailed] = useState(false);

  const giftsGridRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const closingSectionRef = useRef<HTMLElement | null>(null);
  const lanternButtonRef = useRef<HTMLButtonElement | null>(null);
  const cardElsRef = useRef<Record<string, HTMLButtonElement | null>>({});
  const lanternElsRef = useRef<Record<number, HTMLDivElement | null>>({});
  const activeLanternCleanupsRef = useRef<Array<() => void>>([]);
  const animatedBurstKeyRef = useRef<string>('');
  const celestialBtnRef = useRef<HTMLButtonElement | null>(null);
  const prevUnlockedRef = useRef<string[]>(unlockedGiftIds);
  const canSpawnCelestialLantern = canTriggerSecretMiniGame(
    discoveredCouponIds,
    'coupon-cantoya-especial'
  );
  const isLanternCouponDiscovered = !canSpawnCelestialLantern;

  useEffect(() => {
    if (!canSpawnCelestialLantern) {
      setCelestialLantern(null);
    }
  }, [canSpawnCelestialLantern]);

  useEffect(() => {
    return () => {
      activeLanternCleanupsRef.current.forEach((cleanup) => cleanup());
      activeLanternCleanupsRef.current = [];
    };
  }, []);

  useEffect(() => {
    setClosingPhotoFailed(false);
  }, [closing.photoUrl]);

  useEffect(() => {
    setGiftPhotoFailed(false);
  }, [selectedGift?.id, selectedGift?.imageUrl]);

  const allGiftIds = gifts.map((g) => g.id);
  const nextLockedId = findNextLockedGiftId(allGiftIds, unlockedGiftIds);
  const summary = getGiftProgressSummary(allGiftIds, unlockedGiftIds, viewedGiftIds);
  const progressRatio = summary.total > 0 ? summary.unlockedCount / summary.total : 0;
  const allUnlocked = summary.remainingLockedCount === 0;
  const isSelectedViewed = selectedGift
    ? viewedGiftIds.includes(selectedGift.id)
    : false;
  const selectedGiftIndex = selectedGift
    ? gifts.findIndex((g) => g.id === selectedGift.id)
    : -1;
  const selectedDisplayOrderLabel = selectedGift
    ? selectedGiftIndex >= 0
      ? formatGiftOrderLabel(selectedGiftIndex, gifts.length)
      : selectedGift.orderLabel
    : '';

  useLayoutEffect(() => {
    return animateCardsBatch(giftsGridRef.current, '.gsap-gift-card');
  }, []);

  useEffect(() => {
    animateProgressBar(progressBarRef.current, progressRatio);

    const newlyUnlocked = unlockedGiftIds.filter(
      (id) => !prevUnlockedRef.current.includes(id)
    );
    prevUnlockedRef.current = unlockedGiftIds;

    const cleanups = newlyUnlocked.map((id) =>
      animateGiftUnlock(cardElsRef.current[id] ?? null)
    );
    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, [progressRatio, unlockedGiftIds]);

  useLayoutEffect(() => {
    if (lastBurstIds.length === 0) return;
    const burstKey = lastBurstIds.join(',');
    if (animatedBurstKeyRef.current === burstKey) return;
    animatedBurstKeyRef.current = burstKey;

    const els = lastBurstIds
      .map((id) => lanternElsRef.current[id])
      .filter((el): el is HTMLDivElement => Boolean(el));
    if (els.length === 0) return;
    const cleanup = animateLanternBurst(els, lastBurstBounds);
    activeLanternCleanupsRef.current.push(cleanup);
  }, [lastBurstBounds, lastBurstIds]);

  const handleGiftCardClick = (gift: GiftItem) => {
    const status = getGiftCardStatus(
      gift.id,
      unlockedGiftIds,
      viewedGiftIds,
      nextLockedId
    );
    if (status === 'unlocked' || status === 'received') {
      onSelectGift(gift);
      return;
    }

    if (status === 'next') {
      onUnlockGift(gift.id);
      onSelectGift(gift);
      return;
    }

    onNotifyWaitTurn();
  };

  useLayoutEffect(() => {
    if (!celestialLantern || !celestialBtnRef.current) return;
    const el = celestialBtnRef.current;
    const gsap = getGsap();
    if (!gsap || prefersReducedMotion()) {
      el.style.opacity = '1';
      el.style.transform = `translate3d(0, ${celestialLantern.leg1Y}px, 0)`;
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        setCelestialLantern((current) =>
          current?.id === celestialLantern.id ? null : current
        );
      },
    });
    tl.fromTo(
      el,
      { opacity: 0, y: 20, x: 0, scale: 0.85, rotation: -3 },
      {
        opacity: 1,
        y: celestialLantern.leg1Y,
        x: 10,
        scale: 1.02,
        rotation: 2,
        duration: 1.5,
        ease: 'power2.out',
      }
    )
      .to(el, {
        y: celestialLantern.leg2Y,
        x: -14,
        rotation: -3,
        duration: 4.5,
        ease: 'sine.inOut',
      })
      .to(el, {
        y: celestialLantern.leg3Y,
        x: 12,
        opacity: 0,
        scale: 1.08,
        rotation: 2,
        duration: 3.6,
        ease: 'sine.in',
      });

    return () => {
      tl.kill();
    };
  }, [celestialLantern]);

  const handleLanternRitual = () => {
    onReleaseLantern();

    const sectionEl = closingSectionRef.current;
    const btnEl = lanternButtonRef.current;
    let containerHeightPx = 760;
    let launchBottomPx = 20;

    if (sectionEl) {
      const sectionRect = sectionEl.getBoundingClientRect();
      containerHeightPx = Math.max(
        420,
        Math.round(sectionEl.clientHeight || sectionRect.height)
      );
      if (btnEl) {
        const btnRect = btnEl.getBoundingClientRect();
        const fromBottom = sectionRect.bottom - btnRect.bottom;
        if (Number.isFinite(fromBottom)) {
          launchBottomPx = Math.max(
            16,
            Math.min(Math.round(containerHeightPx * 0.56), Math.round(fromBottom))
          );
        }
      }
    }

    const base = Date.now();
    const lanes = [10, 28, 48, 67, 83];
    const sizes = [
      'w-12 h-16',
      'w-14 h-[74px]',
      'w-10 h-14',
      'w-13 h-[68px]',
      'w-11 h-15',
    ];
    const burst: FloatingLantern[] = lanes.map((lane, step) => {
      const jitter = (((lanternsReleased + 1) * 7 + step * 5) % 9) - 4;
      const plan = computeLanternFlightPlan({
        containerHeightPx,
        launchBottomPx,
        index: step,
      });
      return {
        id: base + step,
        leftPercent: Math.max(6, Math.min(86, lane + jitter)),
        sizeClass: sizes[(step + lanternsReleased) % sizes.length],
        startBottomPx: plan.startBottomPx,
      };
    });
    setLastBurstBounds({ containerHeightPx, launchBottomPx });
    setFloatingLanterns((prev) => [...prev.slice(-15), ...burst]);
    setLastBurstIds(burst.map((b) => b.id));

    // Invocar 1 globo especial rosado-lavanda atrapable solo si aún no ha sido descubierto
    if (canSpawnCelestialLantern) {
      const specialLane = lanternsReleased % 2 === 0 ? 72 : 24;
      const celestialPlan = computeCelestialLanternFlightPlan(
        containerHeightPx,
        launchBottomPx
      );
      setCelestialLantern({
        id: base + 99,
        leftPercent: specialLane,
        startBottomPx: celestialPlan.startBottomPx,
        leg1Y: celestialPlan.leg1Y,
        leg2Y: celestialPlan.leg2Y,
        leg3Y: celestialPlan.leg3Y,
      });
    }
  };

  const handleCatchCelestialLantern = () => {
    if (!canSpawnCelestialLantern) return;
    setCelestialLantern(null);
    onDiscoverCoupon('coupon-cantoya-especial');
  };

  const handleScrollToClosing = () => {
    closingSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const hasClosingPhoto = Boolean(closing.photoUrl) && !closingPhotoFailed;

  return (
    <section
      aria-labelledby="gifts-heading"
      className="space-y-14"
    >
      {/* Cabecera de descubrimientos con contadores claros */}
      <div className="space-y-5">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#1E324A]/80 tabular-nums">
            <span>{giftsIntro.kicker}</span>
            <span aria-hidden="true">·</span>
            <span>
              {summary.unlockedCount} de {summary.total} abiertas
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-[#B91C1C]">
              {summary.receivedCount} entregadas en persona
            </span>
          </div>

          <h1
            id="gifts-heading"
            className="font-display text-3xl sm:text-4xl font-medium text-[#141312] leading-tight"
          >
            {giftsIntro.title}
          </h1>

          <p className="text-sm sm:text-base text-[#524B44] max-w-2xl leading-relaxed">
            {giftsIntro.introText}
          </p>

          <div
            className="w-full max-w-sm h-[3px] bg-[#141312]/10 rounded-full overflow-hidden"
            role="progressbar"
            aria-valuenow={summary.unlockedCount}
            aria-valuemin={0}
            aria-valuemax={Math.max(1, summary.total)}
            aria-label="Progreso de sorpresas abiertas"
          >
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left bg-[#B91C1C]"
              style={{
                transform: `scaleX(${progressRatio})`,
              }}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!allUnlocked && gifts.length > 0 && (
            <button
              type="button"
              onClick={onUnlockNextGift}
              className="btn-tactile btn-wax group min-h-[48px] px-6 py-2.5 text-sm font-semibold inline-flex items-center gap-2.5 whitespace-nowrap"
            >
              <Gift className="w-4 h-4 transition-transform duration-300 group-hover:-rotate-12" />
              <span>Abrir siguiente sorpresa</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleScrollToClosing}
            className="btn-tactile btn-linen group min-h-[48px] px-5 py-2.5 text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Heart className="w-4 h-4 text-[#C95232]" />
            <span>Ir a la carta final</span>
            <ArrowDown className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
          </button>

          {isEditMode && onEditGiftsIntro && (
            <button
              type="button"
              data-testid="edit-gifts-intro-btn"
              onClick={onEditGiftsIntro}
              className="btn-tactile btn-linen min-h-[44px] px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Pencil className="w-3.5 h-3.5 text-[#C95232]" />
              <span>Editar texto inicial</span>
            </button>
          )}

          {isEditMode && onAddGift && (
            <button
              type="button"
              data-testid="edit-add-gift-btn"
              onClick={onAddGift}
              className="btn-tactile btn-twilight min-h-[44px] px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Plus className="w-4 h-4 text-[#F3D5B5]" />
              <span>Agregar sorpresa</span>
            </button>
          )}
        </div>
      </div>

      {/* Cuadrícula secuencial: 4 estados claros (Recibida, Abierta, Lista para abrir, Bloqueada) */}
      <div
        ref={giftsGridRef}
        data-testid="gifts-grid"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5"
      >
        {gifts.length === 0 && !isEditMode && (
          <div className="sm:col-span-2 lg:col-span-3 rounded-3xl border border-[#141312]/10 bg-[#FAF7F2] p-8 text-center space-y-2">
            <p className="font-display text-lg font-medium text-[#141312]">
              Aún no hay sorpresas guardadas aquí
            </p>
            <p className="text-sm text-[#524B44]">
              Activa el modo edición en la portada para agregar sorpresas nuevas.
            </p>
          </div>
        )}

        {gifts.map((gift, idx) => {
          const status = getGiftCardStatus(
            gift.id,
            unlockedGiftIds,
            viewedGiftIds,
            nextLockedId
          );
          const isUnlocked = status === 'unlocked' || status === 'received';
          const isNextToUnlock = status === 'next';
          const isReceived = status === 'received';
          const mysteryNumber = String(idx + 1).padStart(2, '0');
          const displayOrderLabel = formatGiftOrderLabel(idx, gifts.length);

          const statusLabel = isReceived
            ? 'Recibida en persona'
            : isUnlocked
              ? 'Abierta · por recibir'
              : isNextToUnlock
                ? 'Lista para abrir'
                : 'Bloqueada';

          return (
            <div key={gift.id} className="gsap-gift-card relative flex flex-col">
              {isEditMode && onEditGift && (
                <button
                  type="button"
                  data-testid={`edit-gift-${gift.id}`}
                  onClick={() => onEditGift(gift, idx + 1)}
                  className="btn-tactile btn-linen absolute bottom-3 right-3 z-20 min-h-[32px] px-3 py-1 text-[11px] font-semibold inline-flex items-center gap-1 shadow-sm"
                >
                  <Pencil className="w-3 h-3 text-[#C95232]" />
                  <span>Editar</span>
                </button>
              )}

              <button
                ref={(el) => {
                  cardElsRef.current[gift.id] = el;
                }}
                type="button"
                data-gift-status={status}
                onClick={() => handleGiftCardClick(gift)}
                aria-label={
                  isUnlocked
                    ? `${gift.orderLabel}: ${gift.name} (${statusLabel})`
                    : isNextToUnlock
                      ? `Sorpresa ${mysteryNumber}, lista para desbloquear`
                      : `Sorpresa ${mysteryNumber}, bloqueada hasta abrir la anterior`
                }
                className={`card-interactive relative w-full h-full overflow-hidden text-left rounded-3xl p-6 flex flex-col justify-between gap-5 min-h-[192px] focus-visible:outline-2 focus-visible:outline-[#B91C1C] ${
                  isReceived
                    ? 'bg-[#FAF7F2] border border-[#1E324A]/22 shadow-sm hover:shadow-md'
                    : isUnlocked
                      ? 'bg-[#FAF7F2] border border-[#141312]/14 shadow-sm hover:shadow-md'
                      : isNextToUnlock
                        ? 'bg-[#FAF7F2] border-2 border-[#B91C1C]/50 shadow-sm hover:border-[#B91C1C]'
                        : 'bg-[#EDE4D6]/75 border border-[#141312]/10 opacity-85 hover:opacity-100'
                }`}
              >
                {/* Halo sutil de celebración al desbloquear */}
                <span
                  aria-hidden="true"
                  className="gsap-gift-halo pointer-events-none absolute inset-0 rounded-3xl border-2 border-[#D96B27]/50 opacity-0"
                />

                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#1E324A]/75 tabular-nums">
                    <span>{displayOrderLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        isReceived
                          ? 'text-[#1E324A] inline-flex items-center gap-1 font-semibold'
                          : isNextToUnlock
                            ? 'text-[#B91C1C] font-semibold'
                            : isUnlocked
                              ? 'text-[#D96B27] font-medium'
                              : 'text-[#524B44]'
                      }
                    >
                      {isReceived && <Check className="w-3 h-3" />}
                      <span>{statusLabel}</span>
                    </span>
                  </div>

                  <span
                    className={`gsap-gift-icon w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                      isUnlocked
                        ? 'bg-[#1E324A] text-[#FAF7F2]'
                        : isNextToUnlock
                          ? 'bg-[#B91C1C]/12 text-[#B91C1C]'
                          : 'bg-[#141312]/8 text-[#1E324A]/55'
                    }`}
                  >
                    {isUnlocked ? (
                      <GiftMotifIcon motif={gift.motif} className="w-5 h-5" />
                    ) : (
                      <Lock className="w-4 h-4" />
                    )}
                  </span>
                </div>

                <div className="gsap-gift-content space-y-2">
                  <h2 className="font-display text-lg sm:text-xl font-medium text-[#141312] leading-snug">
                    {isUnlocked
                      ? gift.name
                      : isNextToUnlock
                        ? `Sorpresa ${mysteryNumber} · Toca para descubrir`
                        : `Sorpresa ${mysteryNumber}`}
                  </h2>
                  <p className="text-sm text-[#524B44] leading-relaxed">
                    {isUnlocked
                      ? gift.shortCopy
                      : isNextToUnlock
                        ? 'Esta es la sorpresa que sigue en orden. Ábrela aquí para que te la entregue en persona.'
                        : 'Se abrirá en cuanto descubras la sorpresa anterior.'}
                  </p>
                </div>

                <span
                  className={`text-xs font-semibold inline-flex items-center gap-1.5 ${
                    isUnlocked || isNextToUnlock
                      ? 'text-[#B91C1C]'
                      : 'text-[#1E324A]/65'
                  }`}
                >
                  {isUnlocked ? (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>{gift.categoryHint} · Leer mi nota</span>
                    </>
                  ) : isNextToUnlock ? (
                    <span>Descubrir esta sorpresa →</span>
                  ) : (
                    <span>Espera su turno en orden</span>
                  )}
                </span>
              </button>
            </div>
          );
        })}

        {isEditMode && onAddGift && (
          <div className="gsap-gift-card flex flex-col">
            <button
              type="button"
              data-testid="gifts-add-card-btn"
              onClick={onAddGift}
              className="card-interactive w-full h-full min-h-[192px] rounded-3xl border-2 border-dashed border-[#1E324A]/25 bg-[#FAF7F2]/70 hover:bg-[#FAF7F2] hover:border-[#C95232]/45 p-6 flex flex-col items-center justify-center text-center gap-3 focus-visible:outline-2 focus-visible:outline-[#1E324A]"
            >
              <div className="w-11 h-11 rounded-2xl bg-[#1E324A]/10 text-[#1E324A] flex items-center justify-center">
                <Plus className="w-5 h-5 text-[#C95232]" />
              </div>
              <div className="space-y-1">
                <p className="font-display text-lg font-medium text-[#141312]">
                  Agregar otra sorpresa
                </p>
                <p className="text-xs text-[#524B44] max-w-[26ch] leading-relaxed">
                  Crea una sorpresa nueva o añade un detalle extra para entregarle.
                </p>
              </div>
            </button>
          </div>
        )}
      </div>

      {/* CIERRE ESPECIAL: Carta final + marco para foto de ambos + luces digitales seguras */}
      <article
        id="cierre-especial"
        ref={closingSectionRef}
        aria-labelledby="closing-letter-heading"
        className="relative rounded-3xl overflow-hidden bg-[#16263A] text-[#FAF7F2] border border-[#141312]/10 shadow-xl scroll-mt-20"
      >
        <div className="absolute inset-0">
          <img
            src={closing.backgroundImageUrl}
            alt="Luces doradas elevándose suavemente sobre un cielo nocturno azul en calma"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-45"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#141312]/94 via-[#1E324A]/82 to-[#16263A]/72"
          />
        </div>

        {/* Globos de cantoya lejanos de ambiente con el sol de Enredados */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute top-6 right-[8%] opacity-35 animate-float-mandarina">
            <RapunzelLantern className="w-8 h-11" />
          </div>
          <div
            className="absolute top-[28%] right-[44%] opacity-25 animate-float-mandarina"
            style={{ animationDelay: '-2.2s' }}
          >
            <RapunzelLantern className="w-6 h-8" />
          </div>
          <div
            className="absolute bottom-[32%] left-[4%] opacity-25 animate-float-mandarina"
            style={{ animationDelay: '-4.1s' }}
          >
            <RapunzelLantern className="w-7 h-9" />
          </div>
        </div>

        {/* Globos de cantoya soltados con el sol de Rapunzel (GSAP) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[5] overflow-hidden"
        >
          {floatingLanterns.map((lantern) => (
            <div
              key={lantern.id}
              data-testid="floating-lantern-item"
              ref={(el) => {
                lanternElsRef.current[lantern.id] = el;
              }}
              className="absolute opacity-0"
              style={{
                left: `${lantern.leftPercent}%`,
                bottom: `${lantern.startBottomPx}px`,
              }}
            >
              <RapunzelLantern className={lantern.sizeClass} />
            </div>
          ))}
        </div>

        {/* Globo de cantoya especial rosado-lavanda atrapable (solo mientras no haya sido descubierto) */}
        {celestialLantern && canSpawnCelestialLantern && (
          <div className="pointer-events-none absolute inset-0 z-[15] overflow-hidden">
            <button
              key={celestialLantern.id}
              ref={celestialBtnRef}
              type="button"
              data-testid="celestial-lantern-target"
              onClick={handleCatchCelestialLantern}
              aria-label="Atrapar globo de cantoya especial rosado-lavanda para revelar un cupón secreto"
              style={{
                left: `${celestialLantern.leftPercent}%`,
                bottom: `${celestialLantern.startBottomPx}px`,
              }}
              className="pointer-events-auto cursor-pointer group absolute -translate-x-1/2 p-2 rounded-full focus-visible:outline-2 focus-visible:outline-[#F5D0FE]"
            >
              <span
                aria-hidden="true"
                className="animate-celestial-pulse absolute inset-0 rounded-full bg-fuchsia-400/25 blur-md"
              />
              <RapunzelLantern
                variant="celestial"
                className="relative z-10 w-16 h-[86px] transition-transform duration-300 group-hover:scale-110"
              />
              <span className="relative z-10 -mt-1 block rounded-full bg-[#2A173B]/90 border border-[#F5D0FE]/50 px-2.5 py-0.5 text-[10px] font-semibold text-[#FAE8FF] shadow-md whitespace-nowrap">
                ¡Atrápame!
              </span>
            </button>
          </div>
        )}

        <div className="relative z-10 p-7 sm:p-10 md:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Columna de carta final */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-center gap-2 text-xs text-[#F3D5B5]">
              <TangerineMark className="w-4 h-4 text-[#D96B27]" filled />
              <span>{closing.kicker}</span>
            </div>

            <h2
              id="closing-letter-heading"
              className="font-display text-3xl sm:text-4xl font-medium leading-tight"
            >
              {closing.headline}
            </h2>

            <div className="space-y-4 text-sm sm:text-base text-[#FAF7F2]/88 leading-[1.78] max-w-[62ch]">
              {closing.paragraphs.map((text, i) => (
                <p key={i}>{text}</p>
              ))}
            </div>

            <p className="text-sm font-medium text-[#F3D5B5] pt-2">
              {closing.signature}
            </p>

            <div className="pt-3 flex flex-wrap items-center gap-4">
              <button
                ref={lanternButtonRef}
                type="button"
                data-testid="release-lantern-btn"
                onClick={handleLanternRitual}
                className="btn-tactile btn-lantern group min-h-[52px] px-7 py-3 text-sm font-semibold inline-flex items-center gap-2.5 whitespace-nowrap"
              >
                <GiftMotifIcon
                  motif="cantoya"
                  className="w-5 h-5 text-[#FEF08A] transition-transform duration-300 group-hover:-translate-y-0.5"
                />
                <span>{closing.ritualButton}</span>
              </button>

              {isEditMode && onEditClosing && (
                <button
                  type="button"
                  data-testid="edit-closing-btn"
                  onClick={onEditClosing}
                  className="btn-tactile btn-moonlight min-h-[48px] px-5 py-2.5 text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <Pencil className="w-4 h-4 text-[#F3D5B5]" />
                  <span>Editar cierre y foto</span>
                </button>
              )}

              {lanternsReleased > 0 && (
                <div className="space-y-1">
                  <p className="text-xs text-[#FAF7F2]/85 tabular-nums">
                    {lanternsReleased}{' '}
                    {lanternsReleased === 1
                      ? 'globo de cantoya soltado'
                      : 'globos de cantoya soltados'}{' '}
                    · {closing.ritualSuccessNote}
                  </p>
                  {!isLanternCouponDiscovered && (
                    <p className="text-[11px] text-[#F5D0FE]/90">
                      Pista: si ves un globo rosado-lavanda subiendo, tócalo en el aire.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Columna de fotografía de ambos (siempre visible, sin bloquearse por regalos) */}
          <div className="lg:col-span-5">
            <figure className="rounded-3xl overflow-hidden border border-[#FAF7F2]/18 bg-[#101C2B]/80 shadow-2xl">
              <div className="aspect-[4/3] w-full overflow-hidden flex items-center justify-center">
                {hasClosingPhoto ? (
                  <img
                    src={closing.photoUrl}
                    alt="Fotografía especial de Jaqui y Darien"
                    referrerPolicy="no-referrer"
                    onError={() => setClosingPhotoFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full p-6 flex flex-col items-center justify-center text-center bg-gradient-to-br from-[#1E324A] via-[#243B56] to-[#131F2E]">
                    <div className="w-12 h-12 rounded-2xl border border-[#F3D5B5]/30 flex items-center justify-center mb-3">
                      <Camera className="w-5 h-5 text-[#F3D5B5]" />
                    </div>
                    <p className="font-display text-base font-medium text-[#FAF7F2]">
                      {closing.photoTitle}
                    </p>
                    <p className="text-xs text-[#FAF7F2]/72 mt-1.5 max-w-[28ch] leading-relaxed">
                      Este espacio queda guardado para nuestra foto juntos en este cumpleaños.
                    </p>
                  </div>
                )}
              </div>
              <figcaption className="px-5 py-4 text-xs text-[#F3D5B5]/85 leading-relaxed border-t border-[#FAF7F2]/10">
                {closing.photoCaption}
              </figcaption>
            </figure>
          </div>
        </div>
      </article>

      {/* Bottom Sheet detalle de cada regalo con opción "Marcar como vista" */}
      <BottomSheet
        open={Boolean(selectedGift)}
        onClose={() => onSelectGift(null)}
        title={selectedGift?.name ?? ''}
        subtitle={
          selectedGift
            ? `${selectedDisplayOrderLabel} · ${selectedGift.categoryHint}`
            : undefined
        }
        footer={
          selectedGift ? (
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => onToggleViewedGift(selectedGift.id)}
                className={`btn-tactile flex-1 min-h-[48px] px-6 py-2.5 text-sm font-semibold inline-flex items-center justify-center gap-2 ${
                  isSelectedViewed ? 'btn-twilight' : 'btn-wax'
                }`}
              >
                <Check className="w-4 h-4" />
                <span>
                  {isSelectedViewed ? 'Recibida en persona' : 'Marcar como recibida'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onSelectGift(null)}
                className="btn-tactile btn-linen min-h-[48px] px-6 py-2.5 text-sm font-medium"
              >
                Cerrar
              </button>
            </div>
          ) : null
        }
      >
        {selectedGift && (
          <div className="space-y-4">
            {selectedGift.imageUrl && !giftPhotoFailed && (
              <div className="aspect-[16/10] w-full rounded-2xl overflow-hidden border border-[#141312]/10 bg-[#EDE4D6]">
                <img
                  src={selectedGift.imageUrl}
                  alt={selectedGift.name}
                  referrerPolicy="no-referrer"
                  onError={() => setGiftPhotoFailed(true)}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="flex items-center gap-3 p-4 rounded-2xl bg-[#F5EFE6] border border-[#141312]/10">
              <div className="w-11 h-11 rounded-2xl bg-[#1E324A] text-[#FAF7F2] flex items-center justify-center shrink-0">
                <GiftMotifIcon motif={selectedGift.motif} className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#1E324A]">
                  {selectedGift.shortCopy}
                </p>
              </div>
            </div>
            <p className="text-base text-[#141312] leading-[1.75]">
              {selectedGift.personalReason}
            </p>
          </div>
        )}
      </BottomSheet>
    </section>
  );
}

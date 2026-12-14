/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Pencil, Ticket } from 'lucide-react';
import type { GiftItem } from './data/jaquiContent';
import { useAppContent } from './hooks/useAppContent';
import {
  createInitialProgress,
  detectHorizontalSwipe,
  findNextLockedGiftId,
  getAdjacentTab,
  getTabTransitionDirection,
  pickNextRandomItemId,
  removeCustomDedicatedSong,
  revealNextStanza,
  toggleSavedFavorite,
  toggleViewedGift,
  unlockGiftById,
  type CustomDedicatedSong,
  type DayPlanSelection,
  type ExperienceProgress,
  type TabId,
} from './utils/experienceState';
import {
  canTriggerSecretMiniGame,
  getCouponCollectionSummary,
  getSecretCouponById,
  toggleRedeemedCoupon,
  unlockSecretCoupon,
  type SecretCoupon,
  type SecretCouponId,
} from './utils/secretCoupons';
import { animateSectionEnter, animateSectionExit } from './utils/gsapAnimations';
import { clearProgress, loadProgress, saveProgress } from './utils/storage';
import { IntroInvitation } from './components/IntroInvitation';
import { LetterSection } from './components/LetterSection';
import { MemoriesSection } from './components/MemoriesSection';
import {
  FavoritesAndMusicSection,
  type ActiveMusicOrTasteDetail,
} from './components/FavoritesAndMusicSection';
import { DayTogetherSection } from './components/DayTogetherSection';
import { GiftsAndClosingSection } from './components/GiftsAndClosingSection';
import {
  CHAPTER_STORY_META,
  SectionNavigator,
} from './components/SectionNavigator';
import {
  ChapterTransitionOverlay,
  type ActiveCurtainTransition,
} from './components/ChapterTransitionOverlay';
import { Snackbar } from './components/Snackbar';
import { TangerineAtmosphere, TangerineMark } from './components/TangerineMotifs';
import { CinnamorollCameo } from './components/CinnamorollCameo';
import { CouponCinematicModal } from './components/CouponCinematicModal';
import { CouponVaultSheet } from './components/CouponVaultSheet';
import {
  ContentEditorModal,
  type ContentEditTarget,
} from './components/ContentEditorModal';
import { ShareCardModal } from './components/ShareCardModal';

function isAutostartEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1';
}

export default function App() {
  const { content, setContent } = useAppContent();
  const [isEditMode, setIsEditMode] = useState(false);
  const [editTarget, setEditTarget] = useState<ContentEditTarget | null>(null);
  const [isShareCardOpen, setIsShareCardOpen] = useState(false);
  const [progress, setProgress] = useState<ExperienceProgress>(() =>
    loadProgress(isAutostartEnabled())
  );
  const [activeMusicDetail, setActiveMusicDetail] =
    useState<ActiveMusicOrTasteDetail | null>(null);
  const [activeGift, setActiveGift] = useState<GiftItem | null>(null);
  const [activeCouponModal, setActiveCouponModal] = useState<{
    coupon: SecretCoupon;
    isNew: boolean;
  } | null>(null);
  const [isCouponVaultOpen, setIsCouponVaultOpen] = useState(false);
  const [isTangerineDropping, setIsTangerineDropping] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState<string | null>(null);
  const [curtainTransition, setCurtainTransition] =
    useState<ActiveCurtainTransition | null>(null);

  const mainContainerRef = useRef<HTMLElement | null>(null);
  const transitionDirRef = useRef<'forward' | 'backward' | 'none'>('none');
  const transitionKeyRef = useRef(0);
  const isTransitioningRef = useRef(false);
  const transitionFailsafeRef = useRef<number | null>(null);
  const exitCleanupRef = useRef<(() => void) | null>(null);
  const enterCleanupRef = useRef<(() => void) | null>(null);
  const snackbarTimerRef = useRef<number | null>(null);
  const tangerineDropTimerRef = useRef<number | null>(null);
  const touchOriginRef = useRef<{
    x: number;
    y: number;
    insideInteractive: boolean;
  } | null>(null);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    return () => {
      exitCleanupRef.current?.();
      enterCleanupRef.current?.();
      if (snackbarTimerRef.current !== null) {
        window.clearTimeout(snackbarTimerRef.current);
      }
      if (transitionFailsafeRef.current !== null) {
        window.clearTimeout(transitionFailsafeRef.current);
      }
      if (tangerineDropTimerRef.current !== null) {
        window.clearTimeout(tangerineDropTimerRef.current);
      }
    };
  }, []);

  // Timeline GSAP de entrada cuando cambia el apartado activo o se abre la carta
  useLayoutEffect(() => {
    if (!progress.hasEntered) return;
    enterCleanupRef.current?.();
    const cleanup = animateSectionEnter(
      mainContainerRef.current,
      transitionDirRef.current
    );
    enterCleanupRef.current = cleanup;
    return () => {
      cleanup();
    };
  }, [progress.activeTab, progress.hasEntered]);

  const showSnackbar = useCallback((message: string) => {
    setSnackbarMessage(message);
    if (snackbarTimerRef.current !== null) {
      window.clearTimeout(snackbarTimerRef.current);
    }
    snackbarTimerRef.current = window.setTimeout(() => {
      setSnackbarMessage(null);
    }, 2800);
  }, []);

  const canTriggerTangerineDrop = canTriggerSecretMiniGame(
    progress.discoveredCouponIds,
    'coupon-mandarina-drop'
  );
  const canCatchCinnamoroll = canTriggerSecretMiniGame(
    progress.discoveredCouponIds,
    'coupon-cinnamoroll-catch'
  );

  const handleDiscoverCoupon = useCallback(
    (couponId: SecretCouponId) => {
      if (!canTriggerSecretMiniGame(progress.discoveredCouponIds, couponId)) {
        return;
      }
      const coupon = getSecretCouponById(couponId);
      if (!coupon) return;

      setProgress((prev) => {
        const result = unlockSecretCoupon(prev.discoveredCouponIds, couponId);
        if (!result.isNew) return prev;
        return { ...prev, discoveredCouponIds: result.nextIds };
      });

      setActiveMusicDetail(null);
      setActiveGift(null);
      setIsCouponVaultOpen(false);
      setActiveCouponModal({ coupon, isNew: true });
    },
    [progress.discoveredCouponIds]
  );

  const handleToggleRedeemCoupon = useCallback(
    (couponId: SecretCouponId) => {
      setProgress((prev) => {
        const result = toggleRedeemedCoupon(
          prev.redeemedCouponIds,
          prev.discoveredCouponIds,
          couponId
        );
        showSnackbar(
          result.redeemed
            ? 'Cupón marcado como canjeado'
            : 'Cupón disponible otra vez'
        );
        return { ...prev, redeemedCouponIds: result.nextIds };
      });
    },
    [showSnackbar]
  );

  const handleHeaderTangerineDrop = useCallback(() => {
    if (isTangerineDropping || !canTriggerTangerineDrop) return;
    setIsTangerineDropping(true);
    if (tangerineDropTimerRef.current !== null) {
      window.clearTimeout(tangerineDropTimerRef.current);
    }
    tangerineDropTimerRef.current = window.setTimeout(() => {
      setIsTangerineDropping(false);
      handleDiscoverCoupon('coupon-mandarina-drop');
    }, 460);
  }, [canTriggerTangerineDrop, handleDiscoverCoupon, isTangerineDropping]);

  const handleCurtainComplete = useCallback(() => {
    if (transitionFailsafeRef.current !== null) {
      window.clearTimeout(transitionFailsafeRef.current);
      transitionFailsafeRef.current = null;
    }
    isTransitioningRef.current = false;
    setCurtainTransition(null);
  }, []);

  const armTransitionFailsafe = useCallback((durationMs = 2900) => {
    if (transitionFailsafeRef.current !== null) {
      window.clearTimeout(transitionFailsafeRef.current);
    }
    transitionFailsafeRef.current = window.setTimeout(() => {
      transitionFailsafeRef.current = null;
      isTransitioningRef.current = false;
      setCurtainTransition(null);
    }, durationMs);
  }, []);

  // Transición romántica y cinematográfica entre apartados
  const selectTab = useCallback(
    (tab: TabId) => {
      if (tab === progress.activeTab || isTransitioningRef.current) return;

      const dir = getTabTransitionDirection(progress.activeTab, tab);
      transitionDirRef.current = dir;
      isTransitioningRef.current = true;
      setActiveMusicDetail(null);
      setActiveGift(null);
      setIsCouponVaultOpen(false);
      enterCleanupRef.current?.();
      armTransitionFailsafe(2900);

      const chapter = CHAPTER_STORY_META[tab];
      exitCleanupRef.current?.();
      exitCleanupRef.current = animateSectionExit(
        mainContainerRef.current,
        dir,
        () => {}
      );

      transitionKeyRef.current += 1;
      setCurtainTransition({
        key: transitionKeyRef.current,
        variant: 'chapter',
        kicker: chapter.romanticKicker,
        title: chapter.curtainTitle,
        subtitle: chapter.curtainSubtitle,
        onMidpointSwap: () => {
          setProgress((prev) => ({ ...prev, activeTab: tab }));
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        },
      });
    },
    [armTransitionFailsafe, progress.activeTab]
  );

  // Transición cinematográfica con telón que se abre hacia los lados: Portada -> La carta
  const handleOpenGiftIntro = useCallback(() => {
    if (isTransitioningRef.current) return;
    isTransitioningRef.current = true;
    transitionDirRef.current = 'none';
    transitionKeyRef.current += 1;
    armTransitionFailsafe(4400);

    setCurtainTransition({
      key: transitionKeyRef.current,
      variant: 'intro',
      kicker: 'Para Jaqui',
      title: 'Capítulo I · La carta',
      subtitle: 'Abre sin prisa… cada palabra fue escrita pensando en ti.',
      onMidpointSwap: () => {
        setProgress((prev) => ({ ...prev, hasEntered: true, activeTab: 'carta' }));
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        showSnackbar('Carta abierta para ti');
      },
    });
  }, [armTransitionFailsafe, showSnackbar]);

  const handleToggleEditMode = useCallback(() => {
    setIsEditMode((prev) => {
      const next = !prev;
      if (!next) {
        setEditTarget(null);
        showSnackbar('Modo edición desactivado');
      } else {
        showSnackbar('Modo edición activado · Ya puedes editar textos y fotos');
      }
      return next;
    });
  }, [showSnackbar]);

  const handleResetAllProgress = useCallback(() => {
    if (tangerineDropTimerRef.current !== null) {
      window.clearTimeout(tangerineDropTimerRef.current);
      tangerineDropTimerRef.current = null;
    }
    clearProgress();
    setProgress(createInitialProgress(false));
    setActiveMusicDetail(null);
    setActiveGift(null);
    setActiveCouponModal(null);
    setIsCouponVaultOpen(false);
    setIsTangerineDropping(false);
    showSnackbar('Todo se reinició desde cero');
  }, [showSnackbar]);

  const handleRevealNextStanza = useCallback(() => {
    setProgress((prev) => {
      const next = revealNextStanza(
        prev.revealedStanzas,
        content.letterStanzas.length
      );
      return { ...prev, revealedStanzas: next };
    });
  }, [content.letterStanzas.length]);

  const handleRevealAllStanzas = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      revealedStanzas: content.letterStanzas.length,
    }));
    showSnackbar('Carta completa revelada');
  }, [content.letterStanzas.length, showSnackbar]);

  const handleRestartLetter = useCallback(() => {
    setProgress((prev) => ({ ...prev, revealedStanzas: 1 }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleToggleSaveFavorite = useCallback(
    (itemId: string) => {
      setProgress((prev) => {
        const result = toggleSavedFavorite(prev.savedFavoriteIds, itemId);
        showSnackbar(
          result.saved
            ? 'Guardado en nuestro repertorio'
            : 'Retirado de favoritos'
        );
        return { ...prev, savedFavoriteIds: result.nextIds };
      });
    },
    [showSnackbar]
  );

  const handleRemoveCustomSong = useCallback(
    (songId: string) => {
      setProgress((prev) => ({
        ...prev,
        customSongs: removeCustomDedicatedSong(prev.customSongs, songId),
      }));
      showSnackbar('Canción eliminada de tu lista');
    },
    [showSnackbar]
  );

  const handleUpdateDayPlan = useCallback((patch: Partial<DayPlanSelection>) => {
    setProgress((prev) => ({
      ...prev,
      dayPlan: { ...prev.dayPlan, ...patch },
    }));
  }, []);

  const handleConfirmDayPlan = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      dayPlan: {
        ...prev.dayPlan,
        confirmedAt: new Date().toISOString(),
      },
    }));
    showSnackbar('Plan guardado para nuestro día juntos');
  }, [showSnackbar]);

  const handleUnlockGift = useCallback(
    (giftId: string) => {
      setProgress((prev) => {
        const nextIds = unlockGiftById(prev.unlockedGiftIds, giftId);
        if (nextIds.length !== prev.unlockedGiftIds.length) {
          showSnackbar(
            `Sorpresa descubierta · ${nextIds.length} de ${content.gifts.length}`
          );
        }
        return { ...prev, unlockedGiftIds: nextIds };
      });
    },
    [content.gifts.length, showSnackbar]
  );

  const handleToggleViewedGift = useCallback(
    (giftId: string) => {
      setProgress((prev) => {
        const result = toggleViewedGift(prev.viewedGiftIds, giftId);
        showSnackbar(
          result.viewed
            ? 'Sorpresa marcada como recibida'
            : 'Marca de recibida retirada'
        );
        return { ...prev, viewedGiftIds: result.nextIds };
      });
    },
    [showSnackbar]
  );

  const handleNotifyWaitTurn = useCallback(() => {
    showSnackbar('Primero desbloquea y recibe la sorpresa anterior, mi vida');
  }, [showSnackbar]);

  const handleUnlockNextGift = useCallback(() => {
    const allIds = content.gifts.map((g) => g.id);
    const nextId = findNextLockedGiftId(allIds, progress.unlockedGiftIds);
    if (!nextId) {
      showSnackbar('Todas las sorpresas ya están abiertas');
      return;
    }
    handleUnlockGift(nextId);
    const giftObj = content.gifts.find((g) => g.id === nextId) ?? null;
    if (giftObj) {
      setActiveGift(giftObj);
    }
  }, [content.gifts, handleUnlockGift, progress.unlockedGiftIds, showSnackbar]);

  const handleReleaseLantern = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      lanternsReleased: prev.lanternsReleased + 1,
    }));
    showSnackbar('Globo de cantoya soltado · Guarda tu deseo conmigo');
  }, [showSnackbar]);

  const handlePickRandomMusic = useCallback(() => {
    const customIds = progress.customSongs.map((c) => c.id);
    const artistIds = content.favoriteArtists.map((a) => a.id);
    const songIds = content.dedicatedSongs.map((s) => s.id);
    const pool = [...customIds, ...artistIds, ...songIds];
    const currentId =
      activeMusicDetail?.kind === 'artist'
        ? activeMusicDetail.artist.id
        : activeMusicDetail?.kind === 'dedicated'
          ? activeMusicDetail.song.id
          : null;
    const pickedId = pickNextRandomItemId(pool, currentId);

    const foundCustom = progress.customSongs.find((c) => c.id === pickedId);
    if (foundCustom) {
      setActiveMusicDetail({
        kind: 'dedicated',
        isCustom: true,
        song: {
          id: foundCustom.id,
          title: foundCustom.title,
          artist: foundCustom.artist,
          dedicatedBy:
            (foundCustom.dedicatedBy as 'Darien → Jaqui' | 'Jaqui → Darien' | 'De los dos') ||
            'De los dos',
          momentNote: foundCustom.momentNote,
          lyricHint: 'Agregada a nuestra banda sonora.',
          ...(foundCustom.audioUrl ? { audioUrl: foundCustom.audioUrl } : {}),
        },
      });
      showSnackbar(`Nuestra lista · ${foundCustom.title}`);
      return;
    }

    const foundArtist = content.favoriteArtists.find((a) => a.id === pickedId);
    if (foundArtist) {
      setActiveMusicDetail({ kind: 'artist', artist: foundArtist });
      showSnackbar(`Tu música · ${foundArtist.artist}`);
      return;
    }

    const foundSong = content.dedicatedSongs.find((s) => s.id === pickedId);
    if (foundSong) {
      setActiveMusicDetail({
        kind: 'dedicated',
        song: foundSong,
        isCustom: false,
      });
      showSnackbar(`Nuestra lista · ${foundSong.title}`);
    }
  }, [
    activeMusicDetail,
    content.dedicatedSongs,
    content.favoriteArtists,
    progress.customSongs,
    showSnackbar,
  ]);

  const handleReturnToCover = useCallback(() => {
    if (isTransitioningRef.current) return;
    isTransitioningRef.current = true;
    setActiveMusicDetail(null);
    setActiveGift(null);
    setIsCouponVaultOpen(false);
    enterCleanupRef.current?.();
    armTransitionFailsafe();

    exitCleanupRef.current?.();
    exitCleanupRef.current = animateSectionExit(
      mainContainerRef.current,
      'backward',
      () => {}
    );

    transitionKeyRef.current += 1;
    setCurtainTransition({
      key: transitionKeyRef.current,
      variant: 'chapter',
      kicker: 'Edición de cumpleaños',
      title: 'Portada',
      subtitle: 'Volviendo al sobre del inicio…',
      onMidpointSwap: () => {
        setProgress((prev) => ({ ...prev, hasEntered: false }));
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      },
    });
  }, [armTransitionFailsafe]);

  const couponSummary = getCouponCollectionSummary(
    progress.discoveredCouponIds,
    progress.redeemedCouponIds
  );

  return (
    <>
      {!progress.hasEntered ? (
        <IntroInvitation
          intro={content.intro}
          isEditMode={isEditMode}
          onOpenGift={handleOpenGiftIntro}
          onSecretReset={handleResetAllProgress}
          onToggleEditMode={handleToggleEditMode}
          onEditIntro={() =>
            setEditTarget({ kind: 'intro', data: content.intro })
          }
          onOpenShareCard={() => setIsShareCardOpen(true)}
        />
      ) : (
        <div
          data-active-tab={progress.activeTab}
          className="relative min-h-dvh bg-[#F5EFE6] text-[#141312] pb-safe-page"
          onTouchStart={(e) => {
            const target = e.target as HTMLElement | null;
            const insideInteractive = Boolean(
              target?.closest(
                '.snap-x, [role="dialog"], input, textarea, select, [data-testid="letter-peel-corner"], [data-testid="cinnamoroll-catch-target"]'
              )
            );
            touchOriginRef.current = {
              x: e.touches[0].clientX,
              y: e.touches[0].clientY,
              insideInteractive,
            };
          }}
          onTouchEnd={(e) => {
            const origin = touchOriginRef.current;
            touchOriginRef.current = null;
            if (
              !origin ||
              origin.insideInteractive ||
              activeMusicDetail ||
              activeGift ||
              activeCouponModal ||
              isCouponVaultOpen ||
              editTarget ||
              curtainTransition ||
              isTransitioningRef.current
            ) {
              return;
            }
            const deltaX = e.changedTouches[0].clientX - origin.x;
            const deltaY = e.changedTouches[0].clientY - origin.y;
            const swipe = detectHorizontalSwipe(deltaX, deltaY);
            if (swipe === 'left') {
              const next = getAdjacentTab(progress.activeTab, 'next');
              if (next !== progress.activeTab) selectTab(next);
            } else if (swipe === 'right') {
              const prev = getAdjacentTab(progress.activeTab, 'prev');
              if (prev !== progress.activeTab) selectTab(prev);
            }
          }}
        >
          <TangerineAtmosphere />

          {/* Top Bar compacto con área segura, mandarina interactiva y cuponera */}
          <header className="sticky top-0 z-30 pt-safe border-b border-[#141312]/8 bg-[#FAF7F2]/94 backdrop-blur-sm">
            <div className="max-w-5xl mx-auto px-3.5 sm:px-8 h-14 flex items-center justify-between gap-2 sm:gap-4">
              <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                {canTriggerTangerineDrop ? (
                  <button
                    type="button"
                    data-testid="header-tangerine-secret"
                    onClick={handleHeaderTangerineDrop}
                    aria-label="Tocar la mandarina secreta"
                    title="Toca la mandarina"
                    className="w-9 h-9 -ml-1 rounded-full flex items-center justify-center hover:bg-[#D96B27]/12 active:scale-90 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[#B91C1C]"
                  >
                    <span
                      className={
                        isTangerineDropping
                          ? 'inline-flex animate-tangerine-header-drop'
                          : 'inline-flex transition-transform duration-300 hover:-rotate-12 hover:scale-110'
                      }
                    >
                      <TangerineMark className="w-5 h-5 text-[#D96B27]" filled />
                    </span>
                  </button>
                ) : (
                  <span
                    data-testid="header-tangerine-static"
                    aria-hidden="true"
                    className="w-9 h-9 -ml-1 rounded-full flex items-center justify-center"
                  >
                    <TangerineMark className="w-5 h-5 text-[#D96B27]" filled />
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => selectTab('carta')}
                  className="font-display text-base sm:text-lg font-medium text-[#141312] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#B91C1C]"
                >
                  Para Jaqui
                </button>
              </div>

              <button
                type="button"
                data-testid="open-coupon-vault-btn"
                onClick={() => setIsCouponVaultOpen(true)}
                aria-label={`Abrir cuponera secreta: ${couponSummary.discoveredCount} de ${couponSummary.total} descubiertos`}
                className="btn-tactile btn-linen min-h-[38px] px-3 sm:px-4 py-1 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 tabular-nums focus-visible:outline-2 focus-visible:outline-[#B91C1C]"
              >
                <Ticket className="w-3.5 h-3.5 text-[#C95232]" />
                <span className="hidden sm:inline">Cupones</span>
                <span className="font-semibold text-[#1E324A]">
                  {couponSummary.discoveredCount}/{couponSummary.total}
                </span>
              </button>

              <div className="flex items-center gap-2 shrink-0">
                {isEditMode && (
                  <button
                    type="button"
                    data-testid="header-edit-mode-indicator"
                    onClick={handleReturnToCover}
                    title="Toca 2 veces 'Si la vida te da mandarinas' en la portada para desactivar"
                    className="btn-tactile btn-lantern min-h-[38px] px-3 py-1 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Edición activa</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleReturnToCover}
                  className="btn-tactile btn-linen min-h-[38px] px-3.5 sm:px-4 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#B91C1C]"
                >
                  Ver portada
                </button>
              </div>
            </div>
          </header>

          {/* Contenido principal + cambio interactivo al final de cada apartado */}
          <main
            ref={mainContainerRef}
            key={progress.activeTab}
            className="relative z-10 max-w-5xl mx-auto px-5 sm:px-8 pt-6 sm:pt-9"
          >
            {progress.activeTab === 'carta' && (
              <LetterSection
                stanzas={content.letterStanzas}
                revealedCount={progress.revealedStanzas}
                discoveredCouponIds={progress.discoveredCouponIds}
                isEditMode={isEditMode}
                onRevealNext={handleRevealNextStanza}
                onRevealAll={handleRevealAllStanzas}
                onRestartLetter={handleRestartLetter}
                onDiscoverCoupon={handleDiscoverCoupon}
                onEditStanza={(stanza, sortOrder) =>
                  setEditTarget({ kind: 'stanza', data: stanza, sortOrder })
                }
              />
            )}

            {progress.activeTab === 'recuerdos' && (
              <MemoriesSection
                memories={content.memories}
                discoveredCouponIds={progress.discoveredCouponIds}
                isEditMode={isEditMode}
                onDiscoverCoupon={handleDiscoverCoupon}
                onEditMemory={(memory, sortOrder) =>
                  setEditTarget({ kind: 'memory', data: memory, sortOrder })
                }
                onAddMemory={() =>
                  setEditTarget({
                    kind: 'memory_create',
                    nextSortOrder: content.memories.length + 1,
                  })
                }
              />
            )}

            {progress.activeTab === 'musica' && (
              <FavoritesAndMusicSection
                dedicatedSongs={content.dedicatedSongs}
                favoriteArtists={content.favoriteArtists}
                isEditMode={isEditMode}
                isPreviewSuppressed={Boolean(
                  activeGift ||
                    activeCouponModal ||
                    isCouponVaultOpen ||
                    editTarget
                )}
                savedFavoriteIds={progress.savedFavoriteIds}
                discoveredCouponIds={progress.discoveredCouponIds}
                customSongs={progress.customSongs}
                activeDetail={activeMusicDetail}
                onSelectDetail={setActiveMusicDetail}
                onToggleSaveFavorite={handleToggleSaveFavorite}
                onRemoveCustomSong={handleRemoveCustomSong}
                onPickRandomMusic={handlePickRandomMusic}
                onDiscoverCoupon={handleDiscoverCoupon}
                onEditDedicatedSong={(song, sortOrder) =>
                  setEditTarget({ kind: 'song', data: song, sortOrder })
                }
                onEditFavoriteArtist={(artist, sortOrder) =>
                  setEditTarget({ kind: 'artist', data: artist, sortOrder })
                }
                onAddDedicatedSong={(defaultArtist, defaultTitle) =>
                  setEditTarget({
                    kind: 'song_create',
                    nextSortOrder: content.dedicatedSongs.length + 1,
                    defaultArtist,
                    defaultTitle,
                  })
                }
              />
            )}

            {progress.activeTab === 'dia' && (
              <DayTogetherSection
                invitation={content.dayInvitation}
                isEditMode={isEditMode}
                dayPlan={progress.dayPlan}
                onUpdatePlan={handleUpdateDayPlan}
                onConfirmPlan={handleConfirmDayPlan}
                onEditInvitation={() =>
                  setEditTarget({
                    kind: 'day_invitation',
                    data: content.dayInvitation,
                  })
                }
              />
            )}

            {progress.activeTab === 'regalos' && (
              <GiftsAndClosingSection
                gifts={content.gifts}
                giftsIntro={content.giftsIntro}
                closing={content.closing}
                isEditMode={isEditMode}
                unlockedGiftIds={progress.unlockedGiftIds}
                viewedGiftIds={progress.viewedGiftIds}
                discoveredCouponIds={progress.discoveredCouponIds}
                lanternsReleased={progress.lanternsReleased}
                selectedGift={activeGift}
                onSelectGift={setActiveGift}
                onUnlockGift={handleUnlockGift}
                onToggleViewedGift={handleToggleViewedGift}
                onUnlockNextGift={handleUnlockNextGift}
                onNotifyWaitTurn={handleNotifyWaitTurn}
                onReleaseLantern={handleReleaseLantern}
                onDiscoverCoupon={handleDiscoverCoupon}
                onEditGiftsIntro={() =>
                  setEditTarget({
                    kind: 'gifts_intro',
                    data: content.giftsIntro,
                  })
                }
                onAddGift={() =>
                  setEditTarget({
                    kind: 'gift_create',
                    nextSortOrder: content.gifts.length + 1,
                  })
                }
                onEditGift={(gift, sortOrder) =>
                  setEditTarget({ kind: 'gift', data: gift, sortOrder })
                }
                onEditClosing={() =>
                  setEditTarget({ kind: 'closing', data: content.closing })
                }
              />
            )}

            <SectionNavigator
              activeTab={progress.activeTab}
              onSelectTab={selectTab}
            />
          </main>

          <CinnamorollCameo
            paused={Boolean(
              activeMusicDetail ||
                activeGift ||
                activeCouponModal ||
                isCouponVaultOpen ||
                editTarget ||
                curtainTransition ||
                snackbarMessage
            )}
            catchDisabled={!canCatchCinnamoroll}
            onCatchCoupon={() => handleDiscoverCoupon('coupon-cinnamoroll-catch')}
          />

          <CouponCinematicModal
            coupon={activeCouponModal?.coupon ?? null}
            isNewlyDiscovered={activeCouponModal?.isNew ?? false}
            isRedeemed={
              activeCouponModal
                ? progress.redeemedCouponIds.includes(activeCouponModal.coupon.id)
                : false
            }
            onClose={() => setActiveCouponModal(null)}
            onToggleRedeem={handleToggleRedeemCoupon}
            onOpenVault={() => setIsCouponVaultOpen(true)}
          />

          <CouponVaultSheet
            open={isCouponVaultOpen}
            onClose={() => setIsCouponVaultOpen(false)}
            discoveredCouponIds={progress.discoveredCouponIds}
            redeemedCouponIds={progress.redeemedCouponIds}
            onInspectCoupon={(coupon) => {
              setIsCouponVaultOpen(false);
              setActiveCouponModal({ coupon, isNew: false });
            }}
            onToggleRedeem={handleToggleRedeemCoupon}
          />
        </div>
      )}

      <ContentEditorModal
        target={editTarget}
        onClose={() => setEditTarget(null)}
        onApplyUpdate={setContent}
        onNotify={showSnackbar}
        existingDedicatedSongs={[
          ...content.dedicatedSongs,
          ...progress.customSongs.map((custom) => ({
            id: custom.id,
            title: custom.title,
            artist: custom.artist,
            dedicatedBy: (custom.dedicatedBy === 'Darien → Jaqui' ||
            custom.dedicatedBy === 'Jaqui → Darien' ||
            custom.dedicatedBy === 'De los dos'
              ? custom.dedicatedBy
              : 'De los dos') as 'Darien → Jaqui' | 'Jaqui → Darien' | 'De los dos',
            momentNote: custom.momentNote,
            lyricHint: 'Agregada desde nuestro rincón musical.',
            ...(custom.audioUrl ? { audioUrl: custom.audioUrl } : {}),
          })),
        ]}
        onSwitchToExistingSong={(song) => {
          const idx = content.dedicatedSongs.findIndex(
            (item) => item.id === song.id
          );
          if (idx >= 0) {
            setEditTarget({ kind: 'song', data: song, sortOrder: idx + 1 });
          } else {
            setEditTarget(null);
            setActiveMusicDetail({
              kind: 'dedicated',
              song,
              isCustom: true,
            });
          }
        }}
        onGiftDeleted={(giftId) => {
          setProgress((prev) => ({
            ...prev,
            unlockedGiftIds: prev.unlockedGiftIds.filter((id) => id !== giftId),
            viewedGiftIds: prev.viewedGiftIds.filter((id) => id !== giftId),
          }));
          setActiveGift((prev) => (prev?.id === giftId ? null : prev));
        }}
      />

      <ShareCardModal
        open={isShareCardOpen}
        recipientName={content.intro.recipient}
        onClose={() => setIsShareCardOpen(false)}
        onNotify={showSnackbar}
      />

      <Snackbar message={snackbarMessage} />

      <ChapterTransitionOverlay
        transition={curtainTransition}
        onComplete={handleCurtainComplete}
      />
    </>
  );
}

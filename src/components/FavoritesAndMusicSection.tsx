import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Disc3,
  Film,
  Heart,
  Music2,
  Palette,
  Pencil,
  Plus,
  Search,
  Shuffle,
  Sparkles,
  Utensils,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  DEDICATED_SONGS_PRESETS,
  JAQUI_FAVORITE_ARTISTS,
  JAQUI_TASTE_ITEMS,
  type DedicatedSongPreset,
  type FavoriteArtistItem,
  type JaquiTasteItem,
  type TasteCategory,
} from '../data/jaquiContent';
import type { CustomDedicatedSong } from '../utils/experienceState';
import { animateCardsBatch } from '../utils/gsapAnimations';
import {
  canTriggerSecretMiniGame,
  type SecretCouponId,
} from '../utils/secretCoupons';
import {
  computePreviewWindow,
  filterDedicatedSongsByTitle,
  findMatchingDedicatedSongs,
  getDedicatedAlbumPalette,
  pickCenteredAlbumId,
} from '../utils/turntableHelpers';
import { BottomSheet } from './BottomSheet';
import {
  ArtistAlbumCover,
  DedicatedSongAlbumCover,
  VinylRecordSpinner,
  WorldStampIcon,
} from './MusicAlbumVisuals';
import { TangerineMark } from './TangerineMotifs';
import {
  TurntablePlayerModal,
  type TurntableAudioState,
  type TurntableSelection,
} from './TurntablePlayerModal';

export type ActiveMusicOrTasteDetail =
  | { kind: 'dedicated'; song: DedicatedSongPreset; isCustom: boolean }
  | { kind: 'artist'; artist: FavoriteArtistItem }
  | { kind: 'taste'; taste: JaquiTasteItem };

interface FavoritesAndMusicSectionProps {
  dedicatedSongs?: DedicatedSongPreset[];
  favoriteArtists?: FavoriteArtistItem[];
  isEditMode?: boolean;
  isPreviewSuppressed?: boolean;
  savedFavoriteIds: string[];
  discoveredCouponIds: string[];
  customSongs: CustomDedicatedSong[];
  activeDetail: ActiveMusicOrTasteDetail | null;
  onSelectDetail: (detail: ActiveMusicOrTasteDetail | null) => void;
  onToggleSaveFavorite: (itemId: string) => void;
  onRemoveCustomSong: (songId: string) => void;
  onPickRandomMusic: () => void;
  onDiscoverCoupon: (couponId: SecretCouponId) => void;
  onEditDedicatedSong?: (song: DedicatedSongPreset, sortOrder: number) => void;
  onEditFavoriteArtist?: (artist: FavoriteArtistItem, sortOrder: number) => void;
  onAddDedicatedSong?: (defaultArtist?: string, defaultTitle?: string) => void;
}

const TASTE_TABS: Array<{
  id: TasteCategory;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'personajes', label: 'Personajes', Icon: Sparkles },
  { id: 'peliculas', label: 'Películas', Icon: Film },
  { id: 'pasatiempos', label: 'Pasatiempos', Icon: Palette },
  { id: 'antojos', label: 'Antojos', Icon: Utensils },
];

const INITIAL_AUDIO_STATE: TurntableAudioState = {
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  isMuted: false,
  hasError: false,
};

export function FavoritesAndMusicSection({
  dedicatedSongs = DEDICATED_SONGS_PRESETS,
  favoriteArtists = JAQUI_FAVORITE_ARTISTS,
  isEditMode = false,
  isPreviewSuppressed = false,
  savedFavoriteIds,
  discoveredCouponIds,
  customSongs,
  activeDetail,
  onSelectDetail,
  onToggleSaveFavorite,
  onRemoveCustomSong,
  onPickRandomMusic,
  onDiscoverCoupon,
  onEditDedicatedSong,
  onEditFavoriteArtist,
  onAddDedicatedSong,
}: FavoritesAndMusicSectionProps) {
  const [selectedTasteCat, setSelectedTasteCat] =
    useState<TasteCategory>('personajes');
  const [selectedStampId, setSelectedStampId] = useState<string | null>(null);
  const [dedicatedSearchQuery, setDedicatedSearchQuery] = useState('');
  const [vinylSpins, setVinylSpins] = useState(0);
  const [vinylRotationDeg, setVinylRotationDeg] = useState(0);
  const [noteBurstKey, setNoteBurstKey] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const loadedSrcRef = useRef<string>('');
  const [audioState, setAudioState] =
    useState<TurntableAudioState>(INITIAL_AUDIO_STATE);

  // Estado y referencias de la vista previa automática 1 por 1 al hacer scroll
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const albumItemRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const [centeredAlbumKey, setCenteredAlbumKey] = useState<string | null>(null);
  const [previewEnabled, setPreviewEnabled] = useState(true);
  const [previewPlayingKey, setPreviewPlayingKey] = useState<string | null>(null);
  const [previewBlocked, setPreviewBlocked] = useState(false);
  const loadedPreviewKeyRef = useRef<string | null>(null);
  const completedPreviewKeyRef = useRef<string | null>(null);
  const lastSeenCenteredRef = useRef<string | null>(null);
  const previewWindowRef = useRef<{ startTime: number; endTime: number }>({
    startTime: 0,
    endTime: 18,
  });
  const previewFadeTimerRef = useRef<number | null>(null);
  const previewSwitchTimerRef = useRef<number | null>(null);
  const PREVIEW_TARGET_VOLUME = 0.62;

  const canSpinVinylSecret = canTriggerSecretMiniGame(
    discoveredCouponIds,
    'coupon-musica-vinilo'
  );

  // Al reiniciar la app, también se reinicia el contador de vueltas del vinilo
  useEffect(() => {
    if (canSpinVinylSecret) {
      setVinylSpins(0);
    }
  }, [canSpinVinylSecret]);

  const stopAndClearAudio = useCallback(() => {
    const audio = audioRef.current;
    loadedSrcRef.current = '';
    if (audio) {
      audio.pause();
      try {
        audio.currentTime = 0;
      } catch {
        // Ignorar si aún no hay metadata
      }
      audio.removeAttribute('src');
      audio.load();
    }
    setAudioState((prev) => ({
      ...INITIAL_AUDIO_STATE,
      isMuted: prev.isMuted,
    }));
  }, []);

  const playAudioFromUserGesture = useCallback(
    (rawUrl?: string) => {
      const url = (rawUrl ?? '').trim();
      const audio = audioRef.current;
      if (!audio || !url) {
        stopAndClearAudio();
        return;
      }

      loadedSrcRef.current = url;
      setAudioState((prev) => ({
        isPlaying: false,
        currentTime: 0,
        duration: 0,
        isMuted: prev.isMuted,
        hasError: false,
      }));

      audio.pause();
      audio.src = url;
      try {
        audio.currentTime = 0;
      } catch {
        // Ignorar antes de cargar
      }
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          setAudioState((prev) => ({ ...prev, isPlaying: false }));
        });
      }
    },
    [stopAndClearAudio]
  );

  // Detener y cerrar el audio inmediatamente al salir del tocadiscos o desmontar la sección
  const activeTrackUrl =
    activeDetail?.kind === 'artist'
      ? (activeDetail.artist.audioUrl ?? '')
      : activeDetail?.kind === 'dedicated'
        ? (activeDetail.song.audioUrl ?? '')
        : '';

  useEffect(() => {
    if (
      !activeDetail ||
      (activeDetail.kind !== 'artist' && activeDetail.kind !== 'dedicated')
    ) {
      stopAndClearAudio();
      return;
    }

    // Si se abrió desde "Elegir al azar", sincronizar la reproducción aquí también
    if (activeTrackUrl && loadedSrcRef.current !== activeTrackUrl) {
      playAudioFromUserGesture(activeTrackUrl);
    } else if (!activeTrackUrl) {
      stopAndClearAudio();
    }
  }, [activeDetail, activeTrackUrl, playAudioFromUserGesture, stopAndClearAudio]);

  const clearPreviewFade = useCallback(() => {
    if (previewFadeTimerRef.current !== null) {
      window.clearInterval(previewFadeTimerRef.current);
      previewFadeTimerRef.current = null;
    }
  }, []);

  const stopPreviewAudio = useCallback(() => {
    if (previewSwitchTimerRef.current !== null) {
      window.clearTimeout(previewSwitchTimerRef.current);
      previewSwitchTimerRef.current = null;
    }
    clearPreviewFade();
    loadedPreviewKeyRef.current = null;
    const previewAudio = previewAudioRef.current;
    if (previewAudio) {
      previewAudio.pause();
      try {
        previewAudio.currentTime = 0;
      } catch {
        // Ignorar si aún no carga
      }
      previewAudio.removeAttribute('src');
      previewAudio.load();
    }
    setPreviewPlayingKey(null);
  }, [clearPreviewFade]);

  useEffect(() => {
    return () => {
      if (previewSwitchTimerRef.current !== null) {
        window.clearTimeout(previewSwitchTimerRef.current);
      }
      if (previewFadeTimerRef.current !== null) {
        window.clearInterval(previewFadeTimerRef.current);
      }
      const previewAudio = previewAudioRef.current;
      if (previewAudio) {
        previewAudio.pause();
        previewAudio.removeAttribute('src');
        previewAudio.load();
      }
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
      }
    };
  }, []);

  const handleTogglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !loadedSrcRef.current) return;
    if (audio.paused) {
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          setAudioState((prev) => ({ ...prev, hasError: true, isPlaying: false }));
        });
      }
    } else {
      audio.pause();
    }
  }, []);

  const handleSeekRatio = useCallback((ratio: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration) || audio.duration <= 0) {
      return;
    }
    const nextTime = Math.min(
      audio.duration,
      Math.max(0, ratio * audio.duration)
    );
    audio.currentTime = nextTime;
    setAudioState((prev) => ({ ...prev, currentTime: nextTime }));
  }, []);

  const handleToggleMute = useCallback(() => {
    const audio = audioRef.current;
    setAudioState((prev) => {
      const nextMuted = !prev.isMuted;
      if (audio) {
        audio.muted = nextMuted;
      }
      return { ...prev, isMuted: nextMuted };
    });
  }, []);

  const handleCloseTurntable = useCallback(() => {
    stopAndClearAudio();
    onSelectDetail(null);
  }, [onSelectDetail, stopAndClearAudio]);

  const handleVinylSpin = () => {
    if (!canSpinVinylSecret) return;
    setVinylRotationDeg((deg) => deg + 420);
    setNoteBurstKey((k) => k + 1);

    const nextSpins = vinylSpins + 1;
    if (nextSpins >= 3) {
      setVinylSpins(0);
      onDiscoverCoupon('coupon-musica-vinilo');
    } else {
      setVinylSpins(nextSpins);
    }
  };

  const artistsGridRef = useRef<HTMLDivElement | null>(null);
  const dedicatedRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const cleanArtists = animateCardsBatch(
      artistsGridRef.current,
      '.gsap-artist-card'
    );
    const cleanDedicated = animateCardsBatch(
      dedicatedRef.current,
      '.gsap-dedicated-card'
    );
    return () => {
      cleanArtists();
      cleanDedicated();
    };
  }, [dedicatedSongs.length, customSongs.length, favoriteArtists.length]);

  const allDedicatedSongs: Array<{ song: DedicatedSongPreset; isCustom: boolean }> = [
    ...customSongs.map((c) => ({
      isCustom: true,
      song: {
        id: c.id,
        title: c.title,
        artist: c.artist,
        dedicatedBy:
          (c.dedicatedBy as DedicatedSongPreset['dedicatedBy']) || 'De los dos',
        momentNote: c.momentNote,
        lyricHint: 'Agregada a nuestra banda sonora.',
        ...(c.audioUrl ? { audioUrl: c.audioUrl } : {}),
      },
    })),
    ...dedicatedSongs.map((song) => ({ isCustom: false, song })),
  ];

  const trimmedDedicatedQuery = dedicatedSearchQuery.trim();
  const filteredDedicatedSongs = trimmedDedicatedQuery
    ? filterDedicatedSongsByTitle(
        allDedicatedSongs.map((entry) => ({
          ...entry.song,
          __entry: entry,
        })),
        trimmedDedicatedQuery
      ).map((item) => item.__entry)
    : allDedicatedSongs;
  const hasExactDedicatedSearchMatch = trimmedDedicatedQuery
    ? Boolean(
        findMatchingDedicatedSongs(
          trimmedDedicatedQuery,
          allDedicatedSongs.map((entry) => entry.song)
        ).exactMatch
      )
    : false;

  const visibleTastes = JAQUI_TASTE_ITEMS.filter(
    (item) => item.category === selectedTasteCat
  );

  const activeStamp =
    visibleTastes.find((item) => item.id === selectedStampId) ?? null;

  const activeItemId =
    activeDetail?.kind === 'dedicated'
      ? activeDetail.song.id
      : activeDetail?.kind === 'artist'
        ? activeDetail.artist.id
        : activeDetail?.kind === 'taste'
          ? activeDetail.taste.id
          : null;

  const isSelectedSaved = activeItemId
    ? savedFavoriteIds.includes(activeItemId)
    : false;

  const turntableSelection: TurntableSelection | null =
    activeDetail?.kind === 'artist'
      ? {
          kind: 'artist',
          artist: activeDetail.artist,
          index: Math.max(
            0,
            favoriteArtists.findIndex((a) => a.id === activeDetail.artist.id)
          ),
        }
      : activeDetail?.kind === 'dedicated'
        ? {
            kind: 'dedicated',
            song: activeDetail.song,
            index: Math.max(
              0,
              allDedicatedSongs.findIndex(
                (entry) => entry.song.id === activeDetail.song.id
              )
            ),
            isCustom: activeDetail.isCustom,
          }
        : null;

  const setAlbumItemRef = useCallback(
    (focusKey: string) => (el: HTMLDivElement | null) => {
      if (el) {
        albumItemRefs.current.set(focusKey, el);
      } else {
        albumItemRefs.current.delete(focusKey);
      }
    },
    []
  );

  const getPreviewUrlForKey = useCallback(
    (focusKey: string | null): string => {
      if (!focusKey) return '';
      if (focusKey.startsWith('artist:')) {
        const artistId = focusKey.slice('artist:'.length);
        const found = favoriteArtists.find((a) => a.id === artistId);
        return (found?.audioUrl ?? '').trim();
      }
      if (focusKey.startsWith('dedicated:')) {
        const songId = focusKey.slice('dedicated:'.length);
        const found = allDedicatedSongs.find((entry) => entry.song.id === songId);
        return (found?.song.audioUrl ?? '').trim();
      }
      return '';
    },
    [allDedicatedSongs, favoriteArtists]
  );

  const fadePreviewIn = useCallback(
    (audio: HTMLAudioElement) => {
      clearPreviewFade();
      try {
        audio.volume = 0.08;
      } catch {
        return;
      }
      const steps = 10;
      let step = 0;
      previewFadeTimerRef.current = window.setInterval(() => {
        step += 1;
        try {
          audio.volume = Math.min(
            PREVIEW_TARGET_VOLUME,
            0.08 + ((PREVIEW_TARGET_VOLUME - 0.08) * step) / steps
          );
        } catch {
          clearPreviewFade();
          return;
        }
        if (step >= steps) {
          clearPreviewFade();
        }
      }, 42);
    },
    [clearPreviewFade]
  );

  const startPreviewForKey = useCallback(
    (focusKey: string, fromUserGesture = false) => {
      const audioUrl = getPreviewUrlForKey(focusKey);
      if (!audioUrl) {
        stopPreviewAudio();
        return;
      }
      if (!fromUserGesture && loadedPreviewKeyRef.current === focusKey) {
        return;
      }
      if (!fromUserGesture && completedPreviewKeyRef.current === focusKey) {
        return;
      }

      const previewAudio = previewAudioRef.current;
      if (!previewAudio) return;

      clearPreviewFade();
      loadedPreviewKeyRef.current = focusKey;
      completedPreviewKeyRef.current = null;
      previewWindowRef.current = { startTime: 0, endTime: 18 };

      previewAudio.pause();
      previewAudio.src = audioUrl;
      try {
        previewAudio.volume = 0.08;
      } catch {
        // Ignorar en Safari móvil donde volume es de solo lectura
      }

      const playPromise = previewAudio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            setPreviewBlocked(false);
            setPreviewPlayingKey(focusKey);
            fadePreviewIn(previewAudio);
          })
          .catch((err: unknown) => {
            const name =
              err && typeof err === 'object' && 'name' in err
                ? String((err as { name?: string }).name)
                : '';
            if (name === 'NotAllowedError') {
              loadedPreviewKeyRef.current = null;
              setPreviewBlocked(true);
              setPreviewPlayingKey(null);
            } else {
              loadedPreviewKeyRef.current = null;
              setPreviewPlayingKey(null);
            }
          });
      } else {
        setPreviewBlocked(false);
        setPreviewPlayingKey(focusKey);
        fadePreviewIn(previewAudio);
      }
    },
    [clearPreviewFade, fadePreviewIn, getPreviewUrlForKey, stopPreviewAudio]
  );

  // Detectar en todo momento el único álbum centrado al hacer scroll vertical
  useEffect(() => {
    let rafId: number | null = null;

    const evaluateCentered = () => {
      rafId = null;
      const candidates: Array<{ id: string; top: number; bottom: number }> = [];
      albumItemRefs.current.forEach((el, id) => {
        const rect = el.getBoundingClientRect();
        candidates.push({ id, top: rect.top, bottom: rect.bottom });
      });
      const next = pickCenteredAlbumId(candidates, window.innerHeight);
      if (next !== lastSeenCenteredRef.current) {
        completedPreviewKeyRef.current = null;
        lastSeenCenteredRef.current = next;
      }
      setCenteredAlbumKey(next);
    };

    const scheduleEvaluate = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(evaluateCentered);
    };

    evaluateCentered();
    const settleTimer = window.setTimeout(scheduleEvaluate, 980);
    window.addEventListener('scroll', scheduleEvaluate, { passive: true });
    window.addEventListener('resize', scheduleEvaluate, { passive: true });

    return () => {
      window.clearTimeout(settleTimer);
      window.removeEventListener('scroll', scheduleEvaluate);
      window.removeEventListener('resize', scheduleEvaluate);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [
    favoriteArtists.length,
    allDedicatedSongs.length,
    filteredDedicatedSongs.length,
  ]);

  // Coordinar la reproducción de la vista previa cuando se estabiliza en 1 álbum
  useEffect(() => {
    if (previewSwitchTimerRef.current !== null) {
      window.clearTimeout(previewSwitchTimerRef.current);
      previewSwitchTimerRef.current = null;
    }

    if (
      !previewEnabled ||
      Boolean(activeDetail) ||
      isPreviewSuppressed ||
      !centeredAlbumKey
    ) {
      stopPreviewAudio();
      return;
    }

    const audioUrl = getPreviewUrlForKey(centeredAlbumKey);
    if (!audioUrl) {
      stopPreviewAudio();
      return;
    }

    if (loadedPreviewKeyRef.current === centeredAlbumKey) {
      return;
    }

    previewSwitchTimerRef.current = window.setTimeout(() => {
      previewSwitchTimerRef.current = null;
      startPreviewForKey(centeredAlbumKey);
    }, 220);

    return () => {
      if (previewSwitchTimerRef.current !== null) {
        window.clearTimeout(previewSwitchTimerRef.current);
        previewSwitchTimerRef.current = null;
      }
    };
  }, [
    activeDetail,
    centeredAlbumKey,
    getPreviewUrlForKey,
    isPreviewSuppressed,
    previewEnabled,
    startPreviewForKey,
    stopPreviewAudio,
  ]);

  // Desbloquear automáticamente tras el primer toque si el navegador bloqueó autoplay
  useEffect(() => {
    if (
      !previewBlocked ||
      !previewEnabled ||
      Boolean(activeDetail) ||
      isPreviewSuppressed ||
      !centeredAlbumKey
    ) {
      return;
    }
    const audioUrl = getPreviewUrlForKey(centeredAlbumKey);
    if (!audioUrl) return;

    const handleUnlockTap = () => {
      startPreviewForKey(centeredAlbumKey, true);
    };

    window.addEventListener('click', handleUnlockTap, { once: true, capture: true });
    return () => {
      window.removeEventListener('click', handleUnlockTap, { capture: true });
    };
  }, [
    activeDetail,
    centeredAlbumKey,
    getPreviewUrlForKey,
    isPreviewSuppressed,
    previewBlocked,
    previewEnabled,
    startPreviewForKey,
  ]);

  const handleSelectArtistAlbum = (item: FavoriteArtistItem) => {
    stopPreviewAudio();
    playAudioFromUserGesture(item.audioUrl);
    onSelectDetail({ kind: 'artist', artist: item });
  };

  const handleSelectDedicatedAlbum = (
    song: DedicatedSongPreset,
    isCustom: boolean
  ) => {
    stopPreviewAudio();
    playAudioFromUserGesture(song.audioUrl);
    onSelectDetail({ kind: 'dedicated', song, isCustom });
  };

  return (
    <section
      aria-labelledby="music-universe-heading"
      className="space-y-12 sm:space-y-14"
    >
      {/* Elemento de audio único gestionado para el tocadiscos */}
      <audio
        ref={audioRef}
        preload="auto"
        playsInline
        onPlay={() =>
          setAudioState((prev) => ({
            ...prev,
            isPlaying: true,
            hasError: false,
          }))
        }
        onPause={() =>
          setAudioState((prev) => ({ ...prev, isPlaying: false }))
        }
        onEnded={() =>
          setAudioState((prev) => ({
            ...prev,
            isPlaying: false,
            currentTime: prev.duration || prev.currentTime,
          }))
        }
        onLoadedMetadata={(e) => {
          const el = e.currentTarget;
          setAudioState((prev) => ({
            ...prev,
            duration: Number.isFinite(el.duration) ? el.duration : 0,
          }));
        }}
        onTimeUpdate={(e) => {
          const el = e.currentTarget;
          setAudioState((prev) => ({
            ...prev,
            currentTime: el.currentTime,
            duration: Number.isFinite(el.duration) ? el.duration : prev.duration,
          }));
        }}
        onError={() => {
          if (!loadedSrcRef.current) return;
          setAudioState((prev) => ({
            ...prev,
            isPlaying: false,
            hasError: true,
          }));
        }}
      />

      {/* Elemento de audio dedicado a la sección previa 1 por 1 al bajar */}
      <audio
        ref={previewAudioRef}
        preload="auto"
        playsInline
        onLoadedMetadata={(e) => {
          const el = e.currentTarget;
          const win = computePreviewWindow(el.duration);
          previewWindowRef.current = win;
          if (win.startTime > 0 && Math.abs(el.currentTime - win.startTime) > 1) {
            try {
              el.currentTime = win.startTime;
            } catch {
              // Ignorar si no soporta seek inicial
            }
          }
        }}
        onTimeUpdate={(e) => {
          const el = e.currentTarget;
          const { endTime } = previewWindowRef.current;
          const remaining = endTime - el.currentTime;
          if (remaining > 0 && remaining <= 1.1) {
            clearPreviewFade();
            try {
              el.volume = Math.max(
                0.04,
                (remaining / 1.1) * PREVIEW_TARGET_VOLUME
              );
            } catch {
              // Ignorar en iOS
            }
          }
          if (el.currentTime >= endTime) {
            completedPreviewKeyRef.current = loadedPreviewKeyRef.current;
            loadedPreviewKeyRef.current = null;
            el.pause();
            setPreviewPlayingKey(null);
          }
        }}
        onEnded={() => {
          completedPreviewKeyRef.current = loadedPreviewKeyRef.current;
          loadedPreviewKeyRef.current = null;
          setPreviewPlayingKey(null);
        }}
        onError={() => {
          if (!loadedPreviewKeyRef.current) return;
          loadedPreviewKeyRef.current = null;
          setPreviewPlayingKey(null);
        }}
      />

      {/* Cabecera editorial */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#1E324A]/75">
          <TangerineMark className="w-4 h-4 text-[#D96B27]" filled />
          <span>Tu mundo y nuestra música</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {savedFavoriteIds.length} guardadas en tu repertorio
          </span>
        </div>

        <h1
          id="music-universe-heading"
          className="font-display text-3xl sm:text-4xl font-medium text-[#141312] leading-tight"
        >
          Lo que suena contigo y tu álbum personal
        </h1>
      </div>

      {/* 1. CABECERA BANDA SONORA + VINILO SECRETO GIRATORIO */}
      <div className="rounded-3xl bg-[#16263A] text-[#FAF7F2] p-6 sm:p-8 shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-5 sm:gap-6">
            {/* Vinilo real giratorio para descubrir el cupón secreto */}
            <VinylRecordSpinner
              rotationDeg={vinylRotationDeg}
              spinCount={vinylSpins}
              noteBurstKey={noteBurstKey}
              disabled={!canSpinVinylSecret}
              onSpin={handleVinylSpin}
            />

            <div className="space-y-1.5 min-w-0">
              <p className="text-xs font-medium text-[#F3D5B5]/90">
                Banda sonora de nosotros
              </p>
              <h2 className="font-display text-2xl sm:text-[1.7rem] font-medium leading-tight">
                Tu tocadiscos y nuestra música
              </h2>
              <p className="text-sm text-[#FAF7F2]/75 max-w-lg leading-relaxed">
                Toca cualquier portada abajo para poner su vinilo en el tocadiscos, gira este disco o agrega una canción nueva.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onPickRandomMusic}
              className="btn-tactile btn-moonlight group min-h-[46px] px-5 py-2.5 text-sm font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <Shuffle className="w-4 h-4 text-[#F3D5B5] transition-transform duration-300 group-hover:rotate-12" />
              <span>Elegir al azar</span>
            </button>

            {onAddDedicatedSong && (
              <button
                type="button"
                data-testid="add-dedicated-song-btn"
                onClick={() => onAddDedicatedSong()}
                className="btn-tactile btn-wax group min-h-[46px] px-5 py-2.5 text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Plus className="w-4 h-4 transition-transform duration-300 group-hover:rotate-90" />
                <span>Agregar canción</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. ÁLBUM DE TUS ARTISTAS FAVORITOS (1 POR 1 CON VISTA PREVIA AL BAJAR + TOCADISCOS MP3) */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-medium text-[#1E324A]/75">
              <Disc3 className="w-4 h-4 text-[#B91C1C]" />
              <span>Colección en vinilo · {favoriteArtists.length} discos</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#141312]">
              Álbum de tus artistas
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <p className="text-xs text-[#524B44]">
              Baja uno por uno para escuchar su vista previa o toca una portada
            </p>
            <button
              type="button"
              data-testid="toggle-scroll-preview-btn"
              onClick={() => {
                setPreviewEnabled((prev) => {
                  const next = !prev;
                  if (!next) {
                    stopPreviewAudio();
                  } else if (centeredAlbumKey) {
                    completedPreviewKeyRef.current = null;
                    startPreviewForKey(centeredAlbumKey, true);
                  }
                  return next;
                });
              }}
              className={`btn-tactile min-h-[38px] px-3.5 py-1.5 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                previewEnabled ? 'btn-linen' : 'btn-choice'
              }`}
            >
              {previewEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-[#C95232]" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-[#524B44]" />
              )}
              <span>
                {previewEnabled ? 'Vista previa: Activa' : 'Vista previa: Pausada'}
              </span>
            </button>
          </div>
        </div>

        <div
          ref={artistsGridRef}
          data-testid="artists-album-wall"
          className="grid grid-cols-1 gap-8 sm:gap-10"
        >
          {favoriteArtists.map((item, idx) => {
            const saved = savedFavoriteIds.includes(item.id);
            const hasAudio = Boolean(item.audioUrl);
            const focusKey = `artist:${item.id}`;
            const isCentered = centeredAlbumKey === focusKey;
            const isPreviewPlaying = previewPlayingKey === focusKey;

            return (
              <div
                key={item.id}
                ref={setAlbumItemRef(focusKey)}
                data-album-focus-id={focusKey}
                data-centered={isCentered ? 'true' : 'false'}
                data-preview-playing={isPreviewPlaying ? 'true' : 'false'}
                className="gsap-artist-card w-full max-w-[272px] sm:max-w-[310px] mx-auto flex flex-col gap-2.5"
              >
                <button
                  type="button"
                  data-testid={`artist-album-${item.id}`}
                  onClick={() => handleSelectArtistAlbum(item)}
                  className="group w-full text-left rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B91C1C] transition-transform duration-300 hover:-translate-y-1 active:scale-[0.98]"
                >
                  <div className="relative pr-2">
                    <ArtistAlbumCover
                      artistId={item.id}
                      artistName={item.artist}
                      vibeLabel={item.vibeLabel}
                      trackNumber={idx + 1}
                      songTitle={item.songTitle}
                      hasAudio={hasAudio}
                      isPeeking={isCentered}
                    />
                    {saved && (
                      <span
                        aria-label="En favoritos"
                        className="absolute bottom-3 right-4 z-20 w-7 h-7 rounded-full bg-[#FAF7F2]/95 text-[#B91C1C] flex items-center justify-center shadow-sm"
                      >
                        <Heart className="w-3.5 h-3.5 fill-current" />
                      </span>
                    )}
                  </div>
                </button>

                {hasAudio && isPreviewPlaying && (
                  <div
                    role="status"
                    className="flex items-center justify-center gap-2 text-xs font-medium text-[#1E324A] pt-0.5"
                  >
                    <span
                      aria-hidden="true"
                      className="inline-flex items-end gap-0.5 h-3"
                    >
                      <span className="w-0.5 h-2 rounded-full bg-[#C95232] animate-preview-bar-1" />
                      <span className="w-0.5 h-3 rounded-full bg-[#C95232] animate-preview-bar-2" />
                      <span className="w-0.5 h-2.5 rounded-full bg-[#C95232] animate-preview-bar-3" />
                    </span>
                    <span>Escuchando vista previa</span>
                  </div>
                )}

                {hasAudio && isCentered && previewBlocked && previewEnabled && !isPreviewPlaying && (
                  <button
                    type="button"
                    data-testid="unlock-preview-audio-btn"
                    onClick={() => startPreviewForKey(focusKey, true)}
                    className="btn-tactile btn-linen w-full min-h-[38px] px-3 py-1.5 text-xs font-medium inline-flex items-center justify-center gap-1.5"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-[#C95232]" />
                    <span>Tocar para escuchar vista previa</span>
                  </button>
                )}

                {isEditMode && onEditFavoriteArtist && (
                  <button
                    type="button"
                    data-testid={`edit-artist-${item.id}`}
                    onClick={() => onEditFavoriteArtist(item, idx + 1)}
                    className="btn-tactile btn-linen w-full min-h-[36px] px-3 py-1.5 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                  >
                    <Pencil className="w-3.5 h-3.5 text-[#B91C1C]" />
                    <span>{hasAudio ? 'Editar · MP3' : 'Editar / Subir MP3'}</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Separador aireado */}
      <hr className="border-t border-[#141312]/8" />

      {/* 3. ÁLBUM DE CANCIONES QUE NOS HEMOS DEDICADO (1 POR 1 CON VISTA PREVIA AL BAJAR) */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-medium text-[#1E324A]/75">
              <Music2 className="w-4 h-4 text-[#B91C1C]" />
              <span>
                Nuestra lista dedicada · {allDedicatedSongs.length} discos
              </span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#141312]">
              Canciones que nos hemos dedicado
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <p className="text-xs text-[#524B44]">
              Busca por título antes de subir una canción para no repetirla
            </p>
            {isEditMode && onAddDedicatedSong && (
              <button
                type="button"
                data-testid="edit-add-dedicated-song-btn"
                onClick={() => onAddDedicatedSong()}
                className="btn-tactile btn-twilight min-h-[38px] px-4 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Nueva canción</span>
              </button>
            )}
          </div>
        </div>

        {/* Buscador por título para verificar canciones ya subidas antes de agregar */}
        <div className="max-w-md mx-auto space-y-2">
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#1E324A]/65"
            />
            <input
              type="text"
              inputMode="search"
              data-testid="dedicated-songs-search-input"
              aria-label="Buscar canción por título en canciones dedicadas"
              value={dedicatedSearchQuery}
              onChange={(e) => setDedicatedSearchQuery(e.target.value)}
              placeholder="Buscar canción ya subida por su título..."
              className="w-full min-h-[44px] pl-10 pr-10 py-2 rounded-2xl bg-[#FAF7F2] border border-[#141312]/15 text-sm text-[#141312] placeholder:text-[#524B44]/65 shadow-xs focus:outline-2 focus:outline-[#1E324A]"
            />
            {dedicatedSearchQuery && (
              <button
                type="button"
                data-testid="dedicated-songs-search-clear"
                aria-label="Limpiar búsqueda de canciones"
                onClick={() => setDedicatedSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[34px] min-h-[34px] rounded-full flex items-center justify-center text-[#524B44] hover:text-[#141312] hover:bg-[#141312]/8 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {trimmedDedicatedQuery && filteredDedicatedSongs.length > 0 && (
            <div
              role="status"
              className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-[#1E324A]/85"
            >
              <span>
                {filteredDedicatedSongs.length === 1
                  ? 'Ya existe 1 canción coincidente — no hace falta volver a subirla.'
                  : `Encontramos ${filteredDedicatedSongs.length} canciones coincidentes.`}
              </span>
              {!hasExactDedicatedSearchMatch && onAddDedicatedSong && (
                <button
                  type="button"
                  data-testid="dedicated-search-upload-partial-new-btn"
                  onClick={() => onAddDedicatedSong(undefined, trimmedDedicatedQuery)}
                  className="font-semibold text-[#B91C1C] underline underline-offset-2 hover:text-[#991B1B]"
                >
                  Subir «{trimmedDedicatedQuery}» como nueva
                </button>
              )}
            </div>
          )}
        </div>

        {trimmedDedicatedQuery && filteredDedicatedSongs.length === 0 ? (
          <div
            data-testid="dedicated-songs-search-empty"
            className="max-w-md mx-auto rounded-3xl bg-[#FAF7F2] border border-[#141312]/10 p-6 sm:p-7 text-center space-y-3 shadow-xs"
          >
            <p className="font-display text-lg font-medium text-[#141312]">
              No se encontró «{trimmedDedicatedQuery}»
            </p>
            <p className="text-sm text-[#524B44] leading-relaxed">
              Esta canción todavía no está subida en nuestra lista. Como es nueva, puedes subirla ahora sin duplicados.
            </p>
            {onAddDedicatedSong && (
              <button
                type="button"
                data-testid="dedicated-search-upload-new-btn"
                onClick={() => onAddDedicatedSong(undefined, trimmedDedicatedQuery)}
                className="btn-tactile btn-wax min-h-[44px] px-5 py-2 text-xs font-semibold inline-flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>Subir «{trimmedDedicatedQuery}»</span>
              </button>
            )}
          </div>
        ) : (
          <div
            ref={dedicatedRef}
            data-testid="dedicated-album-wall"
            className="grid grid-cols-1 gap-8 sm:gap-10"
          >
            {filteredDedicatedSongs.map(({ song, isCustom }) => {
              const fullIdx = allDedicatedSongs.findIndex(
                (entry) => entry.song.id === song.id
              );
              const idx = fullIdx >= 0 ? fullIdx : 0;
              const saved = savedFavoriteIds.includes(song.id);
              const presetIndex = isCustom
                ? -1
                : dedicatedSongs.findIndex((s) => s.id === song.id);
              const palette = getDedicatedAlbumPalette(idx, song.dedicatedBy);
              const hasAudio = Boolean(song.audioUrl);
              const focusKey = `dedicated:${song.id}`;
              const isCentered = centeredAlbumKey === focusKey;
              const isPreviewPlaying = previewPlayingKey === focusKey;

              return (
                <div
                  key={song.id}
                  ref={setAlbumItemRef(focusKey)}
                  data-album-focus-id={focusKey}
                  data-centered={isCentered ? 'true' : 'false'}
                  data-preview-playing={isPreviewPlaying ? 'true' : 'false'}
                  className="gsap-dedicated-card w-full max-w-[272px] sm:max-w-[310px] mx-auto flex flex-col gap-2.5"
                >
                  <button
                    type="button"
                    data-testid={`dedicated-album-${song.id}`}
                    onClick={() => handleSelectDedicatedAlbum(song, isCustom)}
                    className="group w-full text-left rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B91C1C] transition-transform duration-300 hover:-translate-y-1 active:scale-[0.98]"
                  >
                    <div className="relative pr-2">
                      <DedicatedSongAlbumCover
                        title={song.title}
                        artist={song.artist}
                        dedicatedBy={song.dedicatedBy}
                        trackNumber={idx + 1}
                        palette={palette}
                        hasAudio={hasAudio}
                        isPeeking={isCentered}
                      />
                      {saved && (
                        <span
                          aria-label="En favoritos"
                          className="absolute bottom-3 right-4 z-20 w-7 h-7 rounded-full bg-[#FAF7F2]/95 text-[#B91C1C] flex items-center justify-center shadow-sm"
                        >
                          <Heart className="w-3.5 h-3.5 fill-current" />
                        </span>
                      )}
                    </div>
                  </button>

                  {hasAudio && isPreviewPlaying && (
                    <div
                      role="status"
                      className="flex items-center justify-center gap-2 text-xs font-medium text-[#1E324A] pt-0.5"
                    >
                      <span
                        aria-hidden="true"
                        className="inline-flex items-end gap-0.5 h-3"
                      >
                        <span className="w-0.5 h-2 rounded-full bg-[#C95232] animate-preview-bar-1" />
                        <span className="w-0.5 h-3 rounded-full bg-[#C95232] animate-preview-bar-2" />
                        <span className="w-0.5 h-2.5 rounded-full bg-[#C95232] animate-preview-bar-3" />
                      </span>
                      <span>Escuchando vista previa</span>
                    </div>
                  )}

                  {hasAudio && isCentered && previewBlocked && previewEnabled && !isPreviewPlaying && (
                    <button
                      type="button"
                      data-testid="unlock-preview-audio-btn"
                      onClick={() => startPreviewForKey(focusKey, true)}
                      className="btn-tactile btn-linen w-full min-h-[38px] px-3 py-1.5 text-xs font-medium inline-flex items-center justify-center gap-1.5"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-[#C95232]" />
                      <span>Tocar para escuchar vista previa</span>
                    </button>
                  )}

                  {isEditMode && !isCustom && onEditDedicatedSong && (
                    <button
                      type="button"
                      data-testid={`edit-song-${song.id}`}
                      onClick={() =>
                        onEditDedicatedSong(
                          song,
                          presetIndex >= 0 ? presetIndex + 1 : idx + 1
                        )
                      }
                      className="btn-tactile btn-linen w-full min-h-[36px] px-3 py-1.5 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                    >
                      <Pencil className="w-3.5 h-3.5 text-[#B91C1C]" />
                      <span>{hasAudio ? 'Editar · MP3' : 'Editar / Subir MP3'}</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Separador aireado */}
      <hr className="border-t border-[#141312]/8" />

      {/* 4. ÁLBUM VISUAL DE TU MUNDO (ESTAMPAS COLECCIONABLES CONSERVADO INTACTO) */}
      <div className="bg-[#FAF7F2] rounded-3xl border border-[#141312]/10 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#1E324A]/75">
              Álbum de estampas
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#141312]">
              Tu mundo en pequeños recuerdos
            </h2>
          </div>

          <div
            className="flex flex-wrap md:flex-nowrap gap-2 shrink-0"
            role="tablist"
            aria-label="Categorías del álbum de Jaqui"
          >
            {TASTE_TABS.map(({ id, label, Icon }) => {
              const active = selectedTasteCat === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setSelectedTasteCat(id);
                    setSelectedStampId(null);
                  }}
                  className={`btn-tactile min-h-[44px] px-4 py-2 text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 whitespace-nowrap ${
                    active ? 'btn-twilight' : 'btn-choice'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Cuadrícula visual de estampas tipo álbum */}
        <div
          data-testid="world-stamps-album"
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5 sm:gap-4"
        >
          {visibleTastes.map((taste) => {
            const saved = savedFavoriteIds.includes(taste.id);
            const isSelected = selectedStampId === taste.id;
            return (
              <button
                key={taste.id}
                type="button"
                data-testid={`world-stamp-${taste.id}`}
                onClick={() =>
                  setSelectedStampId((prev) =>
                    prev === taste.id ? null : taste.id
                  )
                }
                aria-pressed={isSelected}
                className={`card-interactive group relative rounded-2xl p-4 flex flex-col items-center justify-center text-center gap-2.5 min-h-[136px] border transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[#B91C1C] ${
                  isSelected
                    ? 'bg-[#FFFDF9] border-[#C95232] shadow-md ring-2 ring-[#C95232]/20'
                    : 'bg-[#F5EFE6]/85 hover:bg-[#EFE6D8] border-[#141312]/10'
                }`}
              >
                {saved && (
                  <Heart
                    aria-hidden="true"
                    className="absolute top-3 right-3 w-3.5 h-3.5 text-[#B91C1C] fill-current"
                  />
                )}

                <div className="w-14 h-14 rounded-2xl bg-[#FAF7F2] border border-[#141312]/8 flex items-center justify-center shadow-xs transition-transform duration-300 group-hover:scale-105">
                  <WorldStampIcon itemId={taste.id} className="w-11 h-11" />
                </div>

                <div className="space-y-0.5">
                  <h3 className="font-display text-sm sm:text-base font-medium text-[#141312] leading-tight">
                    {taste.title}
                  </h3>
                  <p className="text-[11px] text-[#524B44] leading-tight">
                    {taste.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Nota breve en 1 línea solo cuando toca una estampa */}
        {activeStamp && (
          <div
            data-testid="world-stamp-note"
            className="fade-up rounded-2xl bg-[#F5EFE6] border border-[#141312]/10 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#FAF7F2] border border-[#141312]/8 flex items-center justify-center shrink-0">
                <WorldStampIcon itemId={activeStamp.id} className="w-8 h-8" />
              </div>
              <p className="text-sm text-[#141312] leading-snug">
                <span className="font-semibold">{activeStamp.title}:</span>{' '}
                {activeStamp.personalNote}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onToggleSaveFavorite(activeStamp.id)}
              className={`btn-tactile min-h-[40px] px-4 py-1.5 text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 ${
                savedFavoriteIds.includes(activeStamp.id)
                  ? 'btn-rose-outline'
                  : 'btn-twilight'
              }`}
            >
              <Heart
                className={`w-3.5 h-3.5 ${
                  savedFavoriteIds.includes(activeStamp.id) ? 'fill-current' : ''
                }`}
              />
              <span>
                {savedFavoriteIds.includes(activeStamp.id)
                  ? 'En favoritos'
                  : 'Guardar'}
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Tocadiscos interactivo con animación de vinilo y reproducción MP3 */}
      <TurntablePlayerModal
        selection={turntableSelection}
        audioState={audioState}
        isEditMode={isEditMode}
        isFavorite={isSelectedSaved}
        onClose={handleCloseTurntable}
        onTogglePlay={handleTogglePlay}
        onSeekRatio={handleSeekRatio}
        onToggleMute={handleToggleMute}
        onToggleFavorite={() => {
          if (activeItemId) onToggleSaveFavorite(activeItemId);
        }}
        onAddSongForArtist={
          onAddDedicatedSong
            ? (artistName) => {
                handleCloseTurntable();
                onAddDedicatedSong(artistName);
              }
            : undefined
        }
        onRemoveCustomSong={onRemoveCustomSong}
        onEditItem={
          turntableSelection?.kind === 'artist' && onEditFavoriteArtist
            ? () => {
                const targetArtist = turntableSelection.artist;
                const sortOrder = turntableSelection.index + 1;
                handleCloseTurntable();
                onEditFavoriteArtist(targetArtist, sortOrder);
              }
            : turntableSelection?.kind === 'dedicated' &&
                !turntableSelection.isCustom &&
                onEditDedicatedSong
              ? () => {
                  const targetSong = turntableSelection.song;
                  const presetIdx = dedicatedSongs.findIndex(
                    (s) => s.id === targetSong.id
                  );
                  handleCloseTurntable();
                  onEditDedicatedSong(
                    targetSong,
                    presetIdx >= 0 ? presetIdx + 1 : turntableSelection.index + 1
                  );
                }
              : undefined
        }
      />

      {/* Bottom Sheet de respaldo para estampas si se abre externamente */}
      <BottomSheet
        open={activeDetail?.kind === 'taste'}
        onClose={() => onSelectDetail(null)}
        title={activeDetail?.kind === 'taste' ? activeDetail.taste.title : ''}
        subtitle={
          activeDetail?.kind === 'taste' ? activeDetail.taste.subtitle : undefined
        }
        footer={
          activeDetail?.kind === 'taste' && activeItemId ? (
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => onToggleSaveFavorite(activeItemId)}
                className={`btn-tactile flex-1 min-h-[48px] px-6 py-2.5 text-sm font-semibold inline-flex items-center justify-center gap-2 ${
                  isSelectedSaved ? 'btn-rose-outline' : 'btn-wax'
                }`}
              >
                <Heart
                  className={`w-4 h-4 ${isSelectedSaved ? 'fill-current' : ''}`}
                />
                <span>
                  {isSelectedSaved ? 'En favoritas' : 'Guardar favorita'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onSelectDetail(null)}
                className="btn-tactile btn-linen min-h-[48px] px-6 py-2.5 text-sm font-medium"
              >
                Cerrar
              </button>
            </div>
          ) : null
        }
      >
        {activeDetail?.kind === 'taste' && (
          <div className="rounded-2xl bg-[#F5EFE6] border border-[#141312]/8 p-5">
            <p className="text-base text-[#141312] leading-[1.75]">
              {activeDetail.taste.personalNote}
            </p>
          </div>
        )}
      </BottomSheet>
    </section>
  );
}

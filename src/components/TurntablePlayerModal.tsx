import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Heart,
  Music,
  Pause,
  Pencil,
  Play,
  Plus,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { DedicatedSongPreset, FavoriteArtistItem } from '../data/jaquiContent';
import {
  computeAudioProgressPercent,
  formatAudioTime,
  getDedicatedAlbumPalette,
} from '../utils/turntableHelpers';
import {
  ArtistAlbumCover,
  DedicatedSongAlbumCover,
  getArtistAlbumPalette,
} from './MusicAlbumVisuals';

export type TurntableSelection =
  | { kind: 'artist'; artist: FavoriteArtistItem; index: number }
  | {
      kind: 'dedicated';
      song: DedicatedSongPreset;
      index: number;
      isCustom: boolean;
    };

export interface TurntableAudioState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  isMuted: boolean;
  hasError: boolean;
}

interface TurntablePlayerModalProps {
  selection: TurntableSelection | null;
  audioState: TurntableAudioState;
  isEditMode?: boolean;
  isFavorite: boolean;
  onClose: () => void;
  onTogglePlay: () => void;
  onSeekRatio: (ratio: number) => void;
  onToggleMute: () => void;
  onToggleFavorite: () => void;
  onEditItem?: () => void;
  onAddSongForArtist?: (artistName: string) => void;
  onRemoveCustomSong?: (songId: string) => void;
}

export function TurntablePlayerModal({
  selection,
  audioState,
  isEditMode = false,
  isFavorite,
  onClose,
  onTogglePlay,
  onSeekRatio,
  onToggleMute,
  onToggleFavorite,
  onEditItem,
  onAddSongForArtist,
  onRemoveCustomSong,
}: TurntablePlayerModalProps) {
  const titleId = useId();
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const [stagePhase, setStagePhase] = useState<'pulling' | 'needle' | 'active'>(
    'pulling'
  );

  const selectionKey = selection
    ? selection.kind === 'artist'
      ? `artist:${selection.artist.id}`
      : `song:${selection.song.id}`
    : '';

  useEffect(() => {
    if (!selectionKey) return;
    setStagePhase('pulling');
    const t1 = window.setTimeout(() => setStagePhase('needle'), 1580);
    const t2 = window.setTimeout(() => setStagePhase('active'), 2100);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [selectionKey]);

  useEffect(() => {
    if (!selection) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [selection, onClose]);

  if (!selection || typeof document === 'undefined') return null;

  const isArtist = selection.kind === 'artist';
  const audioUrl = isArtist ? selection.artist.audioUrl : selection.song.audioUrl;
  const hasAudio = Boolean(audioUrl);

  const heading = isArtist
    ? selection.artist.songTitle || selection.artist.artist
    : selection.song.title;
  const subheading = isArtist
    ? `${selection.artist.artist} · ${selection.artist.vibeLabel}`
    : `${selection.song.artist} · ${selection.song.dedicatedBy}`;

  const labelAccent = isArtist
    ? getArtistAlbumPalette(selection.artist.id).accent
    : getDedicatedAlbumPalette(selection.index, selection.song.dedicatedBy).accent;

  const vinylLabelTitle = isArtist
    ? selection.artist.songTitle || selection.artist.artist
    : selection.song.title;
  const vinylLabelSub = isArtist
    ? selection.artist.artist
    : selection.song.artist;

  const noteText = isArtist
    ? selection.artist.whyItFitsJaqui
    : selection.song.momentNote;

  // El disco gira cuando ya salió del cartón y se posó sobre el plato
  const isDiscSpinning =
    stagePhase !== 'pulling' && (hasAudio ? audioState.isPlaying : true);
  const isTonearmOnDisc =
    stagePhase === 'needle' ||
    (stagePhase === 'active' && (hasAudio ? audioState.isPlaying : true));

  const progressPercent = computeAudioProgressPercent(
    audioState.currentTime,
    audioState.duration
  );

  const handleProgressBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!hasAudio || audioState.duration <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = (e.clientX - rect.left) / rect.width;
    onSeekRatio(Math.min(1, Math.max(0, ratio)));
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 overflow-y-auto overscroll-contain flex items-center justify-center px-4 py-10 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      data-testid="turntable-player-modal"
      data-phase={stagePhase}
      data-playing={audioState.isPlaying ? 'true' : 'false'}
    >
      {/* Escenario abierto sin recuadros: al tocar fuera se detiene la canción y se cierra */}
      <button
        type="button"
        aria-label="Cerrar tocadiscos"
        onClick={onClose}
        className="animate-turntable-backdrop fixed inset-0 bg-[#0A1018]/92 backdrop-blur-md"
      />

      {/* Luz cálida sutil flotante detrás del tocadiscos */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(217,107,39,0.18)_0%,rgba(28,46,69,0.22)_38%,transparent_72%)]"
      />

      {/* Botón discreto para cerrar en esquina superior derecha */}
      <button
        ref={closeBtnRef}
        type="button"
        onClick={onClose}
        aria-label="Cerrar tocadiscos"
        data-testid="turntable-close-btn"
        className="fixed top-4 right-4 sm:top-6 sm:right-6 z-40 min-w-[44px] min-h-[44px] rounded-full bg-[#FAF7F2]/10 hover:bg-[#FAF7F2]/20 text-[#FAF7F2]/90 flex items-center justify-center backdrop-blur-sm transition-colors focus-visible:outline-2 focus-visible:outline-[#F3D5B5]"
      >
        <X className="w-5 h-5" />
      </button>

      {/* Escena libre en pantalla: Álbum de cartón + Vinilo saliendo + Tocadiscos real */}
      <div className="relative z-10 w-full max-w-3xl flex flex-col items-center gap-7 sm:gap-9 my-auto">
        <div className="turntable-stage-vars relative flex flex-col sm:flex-row items-center justify-center gap-5 sm:gap-8">
          {/* 1. FUNDA DE CARTÓN DEL ÁLBUM (abierta a la derecha para sacar el vinilo) */}
          <div
            data-testid="turntable-sleeve"
            className="relative w-[152px] h-[152px] sm:w-[196px] sm:h-[196px] shrink-0"
          >
            {/* Interior oscuro de la funda de cartón */}
            <div
              aria-hidden="true"
              className="animate-turntable-deck-in relative z-10 w-full h-full rounded-2xl bg-gradient-to-r from-[#211A15] via-[#17120F] to-[#2B221B] shadow-[0_24px_45px_-16px_rgba(0,0,0,0.85)] translate-x-1"
            >
              {/* Muesca semicircular clásica de apertura de funda LP */}
              <span className="absolute right-0 top-1/2 -translate-y-1/2 w-2.5 h-10 rounded-l-full bg-[#0A1018]/80" />
            </div>

            {/* Portada frontal del cartón (z-20: cubre al vinilo mientras está adentro) */}
            <div className="animate-turntable-deck-in absolute inset-0 z-20 pointer-events-none rounded-2xl shadow-[0_20px_38px_-14px_rgba(0,0,0,0.8)]">
              {isArtist ? (
                <ArtistAlbumCover
                  artistId={selection.artist.id}
                  artistName={selection.artist.artist}
                  vibeLabel={selection.artist.vibeLabel}
                  trackNumber={selection.index + 1}
                  songTitle={selection.artist.songTitle}
                  hasAudio={hasAudio}
                  compact
                />
              ) : (
                <DedicatedSongAlbumCover
                  title={selection.song.title}
                  artist={selection.song.artist}
                  dedicatedBy={selection.song.dedicatedBy}
                  trackNumber={selection.index + 1}
                  palette={getDedicatedAlbumPalette(
                    selection.index,
                    selection.song.dedicatedBy
                  )}
                  hasAudio={hasAudio}
                  compact
                />
              )}
              {/* Pliegue lateral izquierdo de cartón + abertura derecha */}
              <span
                aria-hidden="true"
                className="absolute inset-y-0 right-0 w-1 rounded-r-2xl bg-gradient-to-l from-black/45 to-transparent"
              />
            </div>
          </div>

          {/* 2. TOCADISCOS FÍSICO DE MADERA DE NOGAL + PLATO + VINILO QUE SALE DEL CARTÓN */}
          <div className="relative shrink-0">
            {/* Mueble / gabinete del tocadiscos (madera cálida + cubierta cepillada) */}
            <div
              data-testid="turntable-deck"
              className="animate-turntable-deck-in relative z-10 w-[268px] h-[228px] sm:w-[288px] sm:h-[252px] rounded-2xl bg-gradient-to-br from-[#5A3923] via-[#3F2617] to-[#26150C] p-2.5 shadow-[0_32px_60px_-14px_rgba(0,0,0,0.9)] ring-1 ring-[#F3D5B5]/20"
            >
              {/* Cubierta superior cepillada oscura del tocadiscos */}
              <div className="relative w-full h-full rounded-xl bg-gradient-to-b from-[#1B222D] via-[#131820] to-[#0E1319] shadow-inner border border-white/8">
                {/* Hueco circular del plato */}
                <div className="absolute top-[10px] left-[10px] sm:top-[9px] sm:left-[10px] w-[188px] h-[188px] sm:w-[214px] sm:h-[214px] rounded-full bg-[#090D12] shadow-[inset_0_4px_14px_rgba(0,0,0,0.9)] ring-1 ring-[#D9C5A7]/15" />

                {/* Botón encendido / luz piloto cálida abajo a la izquierda */}
                <div
                  aria-hidden="true"
                  className="absolute bottom-2.5 left-3 flex items-center gap-1.5"
                >
                  <span
                    className={`w-2 h-2 rounded-full transition-colors duration-500 ${
                      isDiscSpinning
                        ? 'bg-[#F59E0B] shadow-[0_0_8px_#F59E0B]'
                        : 'bg-[#F3D5B5]/25'
                    }`}
                  />
                  <span className="text-[8px] tracking-widest uppercase text-[#FAF7F2]/40 font-medium">
                    33⅓
                  </span>
                </div>

                {/* Selector de brazo / pitch discreto abajo a la derecha */}
                <div
                  aria-hidden="true"
                  className="absolute bottom-3 right-3.5 flex flex-col items-center gap-1"
                >
                  <span className="w-5 h-5 rounded-full bg-gradient-to-br from-[#D9C5A7] to-[#8C7A68] shadow border border-black/40" />
                  <span className="w-2.5 h-6 rounded-full bg-[#090D12] border border-white/10 flex items-center justify-center">
                    <span className="w-1.5 h-2 rounded-sm bg-[#D9C5A7]/80" />
                  </span>
                </div>
              </div>
            </div>

            {/* Capa del plato + vinilo + aguja (sin transform ni z-index contenedor para que el vinilo salga del cartón) */}
            <div
              data-testid="turntable-platter"
              className="absolute top-[20px] left-[20px] sm:top-[19px] sm:left-[20px] w-[188px] h-[188px] sm:w-[214px] sm:h-[214px] flex items-center justify-center"
            >
              {/* Plato giratorio de aluminio + puntos estroboscópicos */}
              <div
                aria-hidden="true"
                className="relative z-10 w-full h-full rounded-full bg-[#151A22] border border-[#E5D5BE]/20 flex items-center justify-center"
              >
                <span className="pointer-events-none absolute inset-1.5 rounded-full border border-dashed border-[#F3D5B5]/25" />
                <span className="pointer-events-none w-3.5 h-3.5 rounded-full bg-[#D9C5A7]/80 shadow" />
              </div>

              {/* DISCO DE VINILO: inicia dentro del cartón (z-15), sale por la abertura, pasa a z-25 y gira */}
              <div
                key={selectionKey}
                data-testid="turntable-vinyl-disc"
                className="animate-vinyl-pull-from-carton absolute inset-[8px] sm:inset-[8px] flex items-center justify-center"
              >
                <svg
                  viewBox="0 0 140 140"
                  className="animate-turntable-spin w-full h-full drop-shadow-[0_14px_24px_rgba(0,0,0,0.75)]"
                  style={{
                    animationPlayState: isDiscSpinning ? 'running' : 'paused',
                  }}
                  aria-hidden="true"
                >
                  <defs>
                    <radialGradient id="ttVinylGrad" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#2A2724" />
                      <stop offset="56%" stopColor="#121110" />
                      <stop offset="86%" stopColor="#211E1B" />
                      <stop offset="100%" stopColor="#0A0908" />
                    </radialGradient>
                    <linearGradient id="ttSheen" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.24" />
                      <stop offset="35%" stopColor="#FFFFFF" stopOpacity="0" />
                      <stop offset="65%" stopColor="#FFFFFF" stopOpacity="0" />
                      <stop offset="100%" stopColor="#F3D5B5" stopOpacity="0.18" />
                    </linearGradient>
                  </defs>

                  <circle
                    cx="70"
                    cy="70"
                    r="67"
                    fill="url(#ttVinylGrad)"
                    stroke="#3F3A35"
                    strokeWidth="1.2"
                  />
                  <circle cx="70" cy="70" r="66" fill="url(#ttSheen)" />

                  <circle cx="70" cy="70" r="61" fill="none" stroke="#FAF7F2" strokeOpacity="0.11" strokeWidth="0.7" />
                  <circle cx="70" cy="70" r="55" fill="none" stroke="#FAF7F2" strokeOpacity="0.08" strokeWidth="0.6" />
                  <circle cx="70" cy="70" r="49" fill="none" stroke="#FAF7F2" strokeOpacity="0.12" strokeWidth="0.7" />
                  <circle cx="70" cy="70" r="43" fill="none" stroke="#FAF7F2" strokeOpacity="0.08" strokeWidth="0.6" />
                  <circle cx="70" cy="70" r="37" fill="none" stroke="#FAF7F2" strokeOpacity="0.11" strokeWidth="0.6" />

                  <path
                    d="M 27 52 A 47 47 0 0 1 56 25"
                    fill="none"
                    stroke="#FAF7F2"
                    strokeOpacity="0.3"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 113 88 A 47 47 0 0 1 84 115"
                    fill="none"
                    stroke="#F3D5B5"
                    strokeOpacity="0.22"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                  />

                  <circle
                    cx="70"
                    cy="70"
                    r="25"
                    fill={labelAccent}
                    fillOpacity="0.94"
                    stroke="#FAF7F2"
                    strokeOpacity="0.5"
                    strokeWidth="1.2"
                  />
                  <circle
                    cx="70"
                    cy="70"
                    r="20.5"
                    fill="none"
                    stroke="#141312"
                    strokeOpacity="0.22"
                    strokeWidth="0.7"
                    strokeDasharray="2 2"
                  />
                  <text
                    x="70"
                    y="60"
                    textAnchor="middle"
                    fill="#141312"
                    fontSize="5.4"
                    fontWeight="700"
                    fontFamily="Georgia, serif"
                  >
                    {vinylLabelTitle.slice(0, 15)}
                  </text>
                  <text
                    x="70"
                    y="83"
                    textAnchor="middle"
                    fill="#141312"
                    fillOpacity="0.78"
                    fontSize="4.6"
                  >
                    {vinylLabelSub.slice(0, 17)}
                  </text>

                  <circle
                    cx="70"
                    cy="70"
                    r="5"
                    fill="#16263A"
                    stroke="#FAF7F2"
                    strokeWidth="1.2"
                  />
                  <circle cx="70" cy="70" r="1.8" fill="#FAF7F2" />
                </svg>
              </div>

              {/* BRAZO Y AGUJA DEL TOCADISCOS (z-30: se posa suavemente sobre el vinilo girando) */}
              <svg
                viewBox="0 0 68 124"
                data-testid="turntable-tonearm"
                aria-hidden="true"
                className={`pointer-events-none absolute -top-2 -right-[56px] sm:-right-[58px] z-30 w-16 h-32 origin-[44px_20px] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isTonearmOnDisc ? 'rotate-[9deg]' : '-rotate-[26deg]'
                }`}
              >
                <circle
                  cx="44"
                  cy="20"
                  r="11"
                  fill="#D9C5A7"
                  stroke="#0C121B"
                  strokeWidth="2"
                />
                <circle cx="44" cy="20" r="4.5" fill="#3D342C" />
                <rect x="40" y="3" width="8" height="8" rx="2" fill="#8B7B6B" />
                <path
                  d="M44 27 L41 78 L27 98"
                  fill="none"
                  stroke="#F1E6D6"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <rect
                  x="17"
                  y="94"
                  width="11"
                  height="16"
                  rx="2.5"
                  transform="rotate(34 22.5 102)"
                  fill="#C95232"
                  stroke="#FAF7F2"
                  strokeWidth="1"
                />
                <circle cx="17.5" cy="108" r="2" fill="#FEF08A" />
              </svg>
            </div>
          </div>
        </div>

        {/* TÍTULO Y CONTROLES DISCRETOS EN EL AIRE (SIN CAJAS NI RECUADROS) */}
        <div className="w-full max-w-md text-center space-y-4 px-2">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#F3D5B5]/85">
              {subheading}
            </p>
            <h3
              id={titleId}
              className="font-display text-2xl sm:text-3xl font-medium text-[#FAF7F2] leading-tight"
            >
              {heading}
            </h3>
            <p className="text-xs sm:text-sm text-[#FAF7F2]/68 leading-relaxed pt-1">
              {noteText}
            </p>
          </div>

          {/* Barra libre de reproducción MP3 cuando hay audio asignado */}
          {hasAudio ? (
            <div className="space-y-2 pt-1">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onTogglePlay}
                  data-testid="turntable-play-toggle"
                  aria-label={
                    audioState.isPlaying ? 'Pausar canción' : 'Reproducir canción'
                  }
                  className="btn-tactile btn-wax w-11 h-11 rounded-full flex items-center justify-center shrink-0"
                >
                  {audioState.isPlaying ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4 ml-0.5" />
                  )}
                </button>

                <div className="flex-1 min-w-0 space-y-1">
                  <div
                    role="slider"
                    tabIndex={0}
                    aria-label="Progreso de la canción"
                    aria-valuemin={0}
                    aria-valuemax={Math.round(audioState.duration || 100)}
                    aria-valuenow={Math.round(audioState.currentTime)}
                    onClick={handleProgressBarClick}
                    onKeyDown={(e) => {
                      if (!audioState.duration) return;
                      if (e.key === 'ArrowRight') {
                        onSeekRatio(
                          Math.min(
                            1,
                            (audioState.currentTime + 5) / audioState.duration
                          )
                        );
                      } else if (e.key === 'ArrowLeft') {
                        onSeekRatio(
                          Math.max(
                            0,
                            (audioState.currentTime - 5) / audioState.duration
                          )
                        );
                      }
                    }}
                    className="relative h-2 w-full rounded-full bg-[#FAF7F2]/18 cursor-pointer overflow-hidden"
                  >
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#D96B27] to-[#F3D5B5] transition-[width] duration-150"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-[#FAF7F2]/60 tabular-nums">
                    <span>{formatAudioTime(audioState.currentTime)}</span>
                    <span>{formatAudioTime(audioState.duration)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onToggleMute}
                  aria-label={
                    audioState.isMuted ? 'Activar sonido' : 'Silenciar'
                  }
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[#FAF7F2]/80 hover:text-[#FAF7F2] hover:bg-[#FAF7F2]/10 transition-colors shrink-0"
                >
                  {audioState.isMuted ? (
                    <VolumeX className="w-4 h-4" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
              </div>

              {audioState.hasError && (
                <p role="alert" className="text-xs text-[#FCA5A5]">
                  No se pudo reproducir el enlace MP3 de este disco.
                </p>
              )}
            </div>
          ) : (
            <p className="inline-flex items-center justify-center gap-2 text-xs text-[#FAF7F2]/55">
              <Music className="w-3.5 h-3.5 text-[#F3D5B5]/70 shrink-0" />
              <span>Aún no hay un MP3 asignado a este disco</span>
            </p>
          )}

          {/* Enlaces/acciones ligeras flotantes (sin recuadros de formulario) */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={onToggleFavorite}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                isFavorite
                  ? 'text-[#FCA5A5] bg-[#B91C1C]/25'
                  : 'text-[#FAF7F2]/80 hover:text-[#FAF7F2] hover:bg-[#FAF7F2]/10'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-current' : ''}`} />
              <span>{isFavorite ? 'Favorita' : 'Guardar favorita'}</span>
            </button>

            {isArtist && onAddSongForArtist && (
              <button
                type="button"
                onClick={() => onAddSongForArtist(selection.artist.artist)}
                className="min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-medium text-[#F3D5B5]/85 hover:text-[#FAF7F2] hover:bg-[#FAF7F2]/10 inline-flex items-center gap-1.5 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Dedicar canción</span>
              </button>
            )}

            {isEditMode && onEditItem && (
              <button
                type="button"
                onClick={onEditItem}
                data-testid={
                  hasAudio ? 'turntable-edit-item-btn' : 'turntable-upload-mp3-btn'
                }
                className="min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-medium text-[#F3D5B5] bg-[#F3D5B5]/12 hover:bg-[#F3D5B5]/20 inline-flex items-center gap-1.5 transition-colors"
              >
                {hasAudio ? (
                  <Pencil className="w-3.5 h-3.5" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                <span>{hasAudio ? 'Editar / MP3' : 'Subir MP3'}</span>
              </button>
            )}

            {!isArtist && selection.isCustom && onRemoveCustomSong && (
              <button
                type="button"
                onClick={() => {
                  onRemoveCustomSong(selection.song.id);
                  onClose();
                }}
                className="min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-medium text-[#FCA5A5] hover:bg-[#B91C1C]/20 inline-flex items-center gap-1.5 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Quitar</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

import React from 'react';

interface VinylRecordSpinnerProps {
  rotationDeg: number;
  spinCount: number;
  noteBurstKey: number;
  disabled: boolean;
  onSpin: () => void;
}

/**
 * Disco de vinilo interactivo con surcos reales, etiqueta cálida y brazo de tocadiscos.
 * Se gira 3 veces para revelar el cupón secreto y queda en reposo una vez descubierto
 * hasta que se reinicia la aplicación.
 */
export function VinylRecordSpinner({
  rotationDeg,
  spinCount,
  noteBurstKey,
  disabled,
  onSpin,
}: VinylRecordSpinnerProps) {
  const tonearmClass = disabled
    ? '-rotate-[24deg]'
    : spinCount > 0
      ? 'rotate-[6deg]'
      : '-rotate-[8deg] group-hover:rotate-[4deg]';

  return (
    <div className="relative flex flex-col items-center shrink-0">
      <button
        type="button"
        data-testid="music-vinyl-secret"
        disabled={disabled}
        onClick={disabled ? undefined : onSpin}
        aria-label={
          disabled
            ? 'Disco de vinilo en reposo'
            : `Girar disco de vinilo (${spinCount} de 3 vueltas)`
        }
        className={`group relative w-[92px] h-[92px] sm:w-[104px] sm:h-[104px] rounded-full flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F3D5B5] ${
          disabled
            ? 'cursor-default opacity-85'
            : 'cursor-pointer active:scale-95 transition-transform duration-200'
        }`}
      >
        {/* Base suave del plato */}
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-[#0B1420]/70 shadow-[0_14px_28px_-10px_rgba(0,0,0,0.75)] ring-1 ring-[#F3D5B5]/20"
        />

        {/* Disco de vinilo giratorio */}
        <svg
          viewBox="0 0 120 120"
          className="relative z-10 w-[86px] h-[86px] sm:w-[96px] sm:h-[96px] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: `rotate(${rotationDeg}deg)` }}
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="vinylDiscGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#262422" />
              <stop offset="58%" stopColor="#141312" />
              <stop offset="88%" stopColor="#1F1D1B" />
              <stop offset="100%" stopColor="#0E0D0C" />
            </radialGradient>
            <linearGradient id="vinylSheen" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
              <stop offset="35%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="65%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="100%" stopColor="#F3D5B5" stopOpacity="0.16" />
            </linearGradient>
            <radialGradient id="vinylLabelGrad" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#E07538" />
              <stop offset="60%" stopColor="#B92D2C" />
              <stop offset="100%" stopColor="#7C1B22" />
            </radialGradient>
          </defs>

          {/* Cuerpo del disco */}
          <circle cx="60" cy="60" r="57" fill="url(#vinylDiscGrad)" stroke="#383430" strokeWidth="1" />

          {/* Brillo diagonal tipo vinilo real */}
          <circle cx="60" cy="60" r="56" fill="url(#vinylSheen)" />

          {/* Surcos concéntricos */}
          <circle cx="60" cy="60" r="51" fill="none" stroke="#FAF7F2" strokeOpacity="0.1" strokeWidth="0.7" />
          <circle cx="60" cy="60" r="46" fill="none" stroke="#FAF7F2" strokeOpacity="0.08" strokeWidth="0.6" />
          <circle cx="60" cy="60" r="41" fill="none" stroke="#FAF7F2" strokeOpacity="0.11" strokeWidth="0.7" />
          <circle cx="60" cy="60" r="36" fill="none" stroke="#FAF7F2" strokeOpacity="0.08" strokeWidth="0.6" />
          <circle cx="60" cy="60" r="31" fill="none" stroke="#FAF7F2" strokeOpacity="0.1" strokeWidth="0.6" />

          {/* Destello curvo superior-izquierdo para percibir claramente el giro */}
          <path
            d="M 24 44 A 40 40 0 0 1 48 22"
            fill="none"
            stroke="#FAF7F2"
            strokeOpacity="0.28"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M 96 76 A 40 40 0 0 1 72 98"
            fill="none"
            stroke="#F3D5B5"
            strokeOpacity="0.2"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Etiqueta central del disco */}
          <circle cx="60" cy="60" r="22" fill="url(#vinylLabelGrad)" stroke="#F3D5B5" strokeOpacity="0.55" strokeWidth="1" />
          <circle cx="60" cy="60" r="17" fill="none" stroke="#FAF7F2" strokeOpacity="0.25" strokeWidth="0.6" strokeDasharray="2 2" />
          <text
            x="60"
            y="53"
            textAnchor="middle"
            fill="#FAF7F2"
            fontSize="5.2"
            letterSpacing="1.1"
            fontFamily="Georgia, serif"
          >
            LADO A
          </text>
          <text
            x="60"
            y="72"
            textAnchor="middle"
            fill="#F3D5B5"
            fontSize="5"
            letterSpacing="0.8"
          >
            J · D
          </text>

          {/* Eje central metálico */}
          <circle cx="60" cy="60" r="4.2" fill="#16263A" stroke="#F3D5B5" strokeWidth="1.1" />
          <circle cx="60" cy="60" r="1.4" fill="#FAF7F2" />
        </svg>

        {/* Brazo aguja del tocadiscos */}
        <svg
          viewBox="0 0 40 60"
          aria-hidden="true"
          className={`pointer-events-none absolute -top-1 -right-2.5 z-20 w-8 h-12 origin-[28px_10px] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${tonearmClass}`}
        >
          <circle cx="28" cy="10" r="5.5" fill="#D9C5A7" stroke="#16263A" strokeWidth="1.5" />
          <circle cx="28" cy="10" r="2" fill="#524B44" />
          <path
            d="M28 14 L25 38 L17 47"
            fill="none"
            stroke="#E7D8C3"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect
            x="11.5"
            y="45"
            width="6.5"
            height="9"
            rx="1.6"
            transform="rotate(36 14.5 49.5)"
            fill="#C95232"
            stroke="#FAF7F2"
            strokeWidth="0.8"
          />
        </svg>

        {/* Notas musicales flotantes al girar */}
        {noteBurstKey > 0 && !disabled && (
          <span
            key={noteBurstKey}
            aria-hidden="true"
            className="animate-music-note pointer-events-none absolute -top-2 left-2 z-30 text-base text-[#FEF08A]"
          >
            ♫
          </span>
        )}
      </button>

      {/* Indicador sutil de 3 puntitos solo cuando el vinilo aún tiene su secreto activo */}
      {!disabled && spinCount > 0 && (
        <div
          aria-hidden="true"
          className="mt-2 flex items-center gap-1.5"
        >
          {[1, 2, 3].map((step) => (
            <span
              key={step}
              className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${
                spinCount >= step ? 'bg-[#F59E0B]' : 'bg-[#FAF7F2]/25'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface AlbumPalette {
  bg: string;
  accent: string;
  ink: string;
  secondary: string;
  motif: 'waves' | 'sun' | 'rings' | 'moon' | 'rose' | 'compass' | 'smoke' | 'spark' | 'burst' | 'eclipse';
}

const ARTIST_ALBUM_PALETTES: Record<string, AlbumPalette> = {
  'artist-billie': {
    bg: 'from-[#102530] via-[#153442] to-[#0B1820]',
    accent: '#7DD3C0',
    ink: '#F4FAF8',
    secondary: '#9DD6C8',
    motif: 'waves',
  },
  'artist-harry': {
    bg: 'from-[#D96B43] via-[#C6513C] to-[#8F2F34]',
    accent: '#FCE5C8',
    ink: '#FFFBF5',
    secondary: '#F9D6B5',
    motif: 'sun',
  },
  'artist-taylor': {
    bg: 'from-[#5A2030] via-[#461A2A] to-[#2B101C]',
    accent: '#F0C79B',
    ink: '#FDF7F1',
    secondary: '#E2B48D',
    motif: 'rings',
  },
  'artist-ivan': {
    bg: 'from-[#22344D] via-[#1A2A40] to-[#111B2B]',
    accent: '#E8B67D',
    ink: '#FAF5EE',
    secondary: '#C7D3E3',
    motif: 'moon',
  },
  'artist-mon': {
    bg: 'from-[#8E1E2B] via-[#6F1624] to-[#420C16]',
    accent: '#F6C2B8',
    ink: '#FFF8F6',
    secondary: '#F2A99E',
    motif: 'rose',
  },
  'artist-morat': {
    bg: 'from-[#27405C] via-[#1E324A] to-[#132032]',
    accent: '#F2B749',
    ink: '#FAF7F2',
    secondary: '#E6CFA8',
    motif: 'compass',
  },
  'artist-cas': {
    bg: 'from-[#262524] via-[#1A1918] to-[#0F0E0E]',
    accent: '#D8D3CC',
    ink: '#F5F2EE',
    secondary: '#B5AFA7',
    motif: 'smoke',
  },
  'artist-latin-mafia': {
    bg: 'from-[#203966] via-[#192D54] to-[#101C36]',
    accent: '#F49D6E',
    ink: '#F7F9FC',
    secondary: '#B9CCF0',
    motif: 'spark',
  },
  'artist-5sos': {
    bg: 'from-[#B53D2A] via-[#8E2A26] to-[#57191C]',
    accent: '#FAD78E',
    ink: '#FFF8F2',
    secondary: '#F4C392',
    motif: 'burst',
  },
  'artist-caifanes': {
    bg: 'from-[#2E2528] via-[#221A1E] to-[#151013]',
    accent: '#DE8B4B',
    ink: '#F8F2EC',
    secondary: '#D4B69D',
    motif: 'eclipse',
  },
};

function AlbumMotifSvg({
  motif,
  color,
}: {
  motif: AlbumPalette['motif'];
  color: string;
}) {
  switch (motif) {
    case 'waves':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full" fill="none" aria-hidden="true">
          <path d="M8 34 Q24 22 40 34 T72 34" stroke={color} strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
          <path d="M8 46 Q24 34 40 46 T72 46" stroke={color} strokeWidth="1.8" strokeLinecap="round" opacity="0.55" />
          <path d="M8 58 Q24 46 40 58 T72 58" stroke={color} strokeWidth="1.4" strokeLinecap="round" opacity="0.35" />
        </svg>
      );
    case 'sun':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full" fill="none" aria-hidden="true">
          <circle cx="40" cy="40" r="14" stroke={color} strokeWidth="2.2" />
          <circle cx="40" cy="40" r="6" fill={color} opacity="0.85" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="40"
              y1="14"
              x2="40"
              y2="21"
              stroke={color}
              strokeWidth="2"
              strokeLinecap="round"
              transform={`rotate(${deg} 40 40)`}
            />
          ))}
        </svg>
      );
    case 'rings':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full" fill="none" aria-hidden="true">
          <circle cx="40" cy="40" r="24" stroke={color} strokeWidth="1.5" opacity="0.45" />
          <circle cx="40" cy="40" r="16" stroke={color} strokeWidth="1.8" opacity="0.75" />
          <path d="M40 28 L42.8 36.8 L52 40 L42.8 43.2 L40 52 L37.2 43.2 L28 40 L37.2 36.8 Z" fill={color} opacity="0.9" />
        </svg>
      );
    case 'moon':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full" fill="none" aria-hidden="true">
          <path d="M49 24 A18 18 0 1 0 56 52 A14 14 0 1 1 49 24 Z" fill={color} opacity="0.9" />
          <circle cx="56" cy="27" r="2.2" fill={color} opacity="0.8" />
          <circle cx="62" cy="36" r="1.4" fill={color} opacity="0.6" />
        </svg>
      );
    case 'rose':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full" fill="none" aria-hidden="true">
          <circle cx="40" cy="38" r="16" stroke={color} strokeWidth="1.8" opacity="0.8" />
          <path d="M40 26 C48 26 51 35 45 41 C39 46 31 43 32 36 C33 31 40 30 43 34" stroke={color} strokeWidth="2.1" strokeLinecap="round" />
          <path d="M40 54 V66" stroke={color} strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
        </svg>
      );
    case 'compass':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full" fill="none" aria-hidden="true">
          <circle cx="40" cy="40" r="22" stroke={color} strokeWidth="1.6" opacity="0.55" />
          <polygon points="40,18 45,40 40,62 35,40" fill={color} opacity="0.85" />
          <polygon points="18,40 40,35 62,40 40,45" fill={color} opacity="0.4" />
        </svg>
      );
    case 'smoke':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full" fill="none" aria-hidden="true">
          <circle cx="40" cy="40" r="20" stroke={color} strokeWidth="1.4" strokeDasharray="3 3" opacity="0.7" />
          <circle cx="40" cy="40" r="9" stroke={color} strokeWidth="1.8" opacity="0.9" />
          <circle cx="40" cy="40" r="2.5" fill={color} />
        </svg>
      );
    case 'spark':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full" fill="none" aria-hidden="true">
          <path d="M40 16 L45 35 L64 40 L45 45 L40 64 L35 45 L16 40 L35 35 Z" stroke={color} strokeWidth="1.9" fill={color} fillOpacity="0.22" />
          <circle cx="57" cy="23" r="2.5" fill={color} />
        </svg>
      );
    case 'burst':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full" fill="none" aria-hidden="true">
          <path d="M22 50 L36 26 L44 44 L58 28" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="22" cy="50" r="3" fill={color} />
          <circle cx="58" cy="28" r="3" fill={color} />
        </svg>
      );
    case 'eclipse':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full" fill="none" aria-hidden="true">
          <circle cx="38" cy="40" r="18" fill={color} opacity="0.22" stroke={color} strokeWidth="1.8" />
          <circle cx="44" cy="40" r="14" fill="#181215" stroke={color} strokeWidth="1.4" opacity="0.92" />
        </svg>
      );
  }
}

export function getArtistAlbumPalette(artistId: string): AlbumPalette {
  return ARTIST_ALBUM_PALETTES[artistId] ?? ARTIST_ALBUM_PALETTES['artist-morat'];
}

interface ArtistAlbumCoverProps {
  artistId: string;
  artistName: string;
  vibeLabel: string;
  trackNumber: number;
  songTitle?: string;
  hasAudio?: boolean;
  compact?: boolean;
  isPeeking?: boolean;
}

/**
 * Portada cuadrada estilo álbum de vinilo con disco asomándose en el borde.
 */
export function ArtistAlbumCover({
  artistId,
  artistName,
  vibeLabel,
  trackNumber,
  songTitle,
  hasAudio = false,
  compact = false,
  isPeeking = false,
}: ArtistAlbumCoverProps) {
  const palette = getArtistAlbumPalette(artistId);

  return (
    <div className="relative w-full aspect-square">
      {/* Disco negro asomándose suavemente al centrar o pasar el cursor */}
      {!compact && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-[8%] bottom-[8%] right-0 w-[84%] rounded-full bg-gradient-to-br from-[#23211F] via-[#121110] to-[#2A2623] border border-[#FAF7F2]/12 shadow-md transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isPeeking
              ? 'translate-x-4 sm:translate-x-5'
              : 'translate-x-0 group-hover:translate-x-3'
          }`}
        >
          <span
            className="absolute inset-[34%] rounded-full border border-[#FAF7F2]/20"
            style={{ backgroundColor: palette.accent, opacity: 0.78 }}
          />
          <span className="absolute inset-[46%] rounded-full bg-[#141312]" />
        </div>
      )}

      {/* Funda del álbum */}
      <div
        className={`relative z-10 w-full h-full rounded-2xl bg-gradient-to-br ${palette.bg} p-3.5 sm:p-4 flex flex-col justify-between overflow-hidden shadow-[0_10px_22px_-12px_rgba(20,19,18,0.55)] ring-1 ring-white/12`}
      >
        {/* Textura sutil de borde de funda */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1.5 bg-gradient-to-r from-white/18 to-transparent"
        />

        <div className="flex items-center justify-between gap-1.5 text-[9.5px] tracking-wider uppercase opacity-85" style={{ color: palette.secondary }}>
          <span className="tabular-nums shrink-0 inline-flex items-center gap-1">
            <span>LP {String(trackNumber).padStart(2, '0')}</span>
            {hasAudio && (
              <span aria-label="Tiene audio MP3" title="Listo para tocadiscos">
                ♫
              </span>
            )}
          </span>
          <span className="truncate text-right normal-case tracking-normal">
            {vibeLabel}
          </span>
        </div>

        {/* Motivo gráfico central */}
        <div className={`mx-auto ${compact ? 'w-11 h-11' : 'w-12 h-12 sm:w-14 sm:h-14'} my-auto`}>
          <AlbumMotifSvg motif={palette.motif} color={palette.accent} />
        </div>

        <div className="space-y-0.5 min-w-0">
          <p
            className={`font-display font-medium leading-[1.15] line-clamp-2 ${
              compact ? 'text-sm' : 'text-[15px] sm:text-base'
            }`}
            style={{ color: palette.ink }}
          >
            {artistName}
          </p>
          {songTitle && !compact && (
            <p
              className="text-[11px] truncate opacity-85"
              style={{ color: palette.secondary }}
            >
              {songTitle}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function DedicatedMotifSvg({
  motif,
  color,
}: {
  motif: 'duet-rings' | 'heart-wave' | 'horizon' | 'spark-duo';
  color: string;
}) {
  switch (motif) {
    case 'heart-wave':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full" fill="none" aria-hidden="true">
          <circle cx="40" cy="40" r="23" stroke={color} strokeWidth="1.4" opacity="0.35" />
          <path
            d="M40 53 C40 53 23 42.5 23 31.5 C23 26.2 27.2 22.5 32 22.5 C35.5 22.5 38.4 24.6 40 27.3 C41.6 24.6 44.5 22.5 48 22.5 C52.8 22.5 57 26.2 57 31.5 C57 42.5 40 53 40 53 Z"
            stroke={color}
            strokeWidth="2.1"
            fill={color}
            fillOpacity="0.18"
          />
        </svg>
      );
    case 'duet-rings':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full" fill="none" aria-hidden="true">
          <circle cx="33" cy="40" r="15" stroke={color} strokeWidth="2" opacity="0.85" />
          <circle cx="47" cy="40" r="15" stroke={color} strokeWidth="2" opacity="0.6" />
          <circle cx="40" cy="40" r="3" fill={color} />
        </svg>
      );
    case 'horizon':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full" fill="none" aria-hidden="true">
          <circle cx="40" cy="36" r="13" fill={color} fillOpacity="0.22" stroke={color} strokeWidth="2" />
          <path d="M14 48 H66" stroke={color} strokeWidth="1.8" strokeLinecap="round" opacity="0.85" />
          <path d="M22 56 H58" stroke={color} strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
        </svg>
      );
    case 'spark-duo':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full" fill="none" aria-hidden="true">
          <path
            d="M34 20 L37.5 32.5 L50 36 L37.5 39.5 L34 52 L30.5 39.5 L18 36 L30.5 32.5 Z"
            fill={color}
            fillOpacity="0.25"
            stroke={color}
            strokeWidth="1.8"
          />
          <circle cx="56" cy="26" r="4" stroke={color} strokeWidth="1.6" />
          <circle cx="52" cy="54" r="2.5" fill={color} />
        </svg>
      );
  }
}

interface DedicatedSongAlbumCoverProps {
  title: string;
  artist: string;
  dedicatedBy: string;
  trackNumber: number;
  palette: {
    bg: string;
    accent: string;
    ink: string;
    secondary: string;
    motif: 'duet-rings' | 'heart-wave' | 'horizon' | 'spark-duo';
  };
  hasAudio?: boolean;
  compact?: boolean;
  isPeeking?: boolean;
}

/**
 * Portada cuadrada de álbum para canciones dedicadas entre Darien y Jaqui.
 */
export function DedicatedSongAlbumCover({
  title,
  artist,
  dedicatedBy,
  trackNumber,
  palette,
  hasAudio = false,
  compact = false,
  isPeeking = false,
}: DedicatedSongAlbumCoverProps) {
  return (
    <div className="relative w-full aspect-square">
      {!compact && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-[8%] bottom-[8%] right-0 w-[84%] rounded-full bg-gradient-to-br from-[#23211F] via-[#121110] to-[#2A2623] border border-[#FAF7F2]/12 shadow-md transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isPeeking
              ? 'translate-x-4 sm:translate-x-5'
              : 'translate-x-0 group-hover:translate-x-3'
          }`}
        >
          <span
            className="absolute inset-[34%] rounded-full border border-[#FAF7F2]/20"
            style={{ backgroundColor: palette.accent, opacity: 0.78 }}
          />
          <span className="absolute inset-[46%] rounded-full bg-[#141312]" />
        </div>
      )}

      <div
        className={`relative z-10 w-full h-full rounded-2xl bg-gradient-to-br ${palette.bg} p-3.5 sm:p-4 flex flex-col justify-between overflow-hidden shadow-[0_10px_22px_-12px_rgba(20,19,18,0.55)] ring-1 ring-white/12`}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1.5 bg-gradient-to-r from-white/18 to-transparent"
        />

        <div
          className="flex items-center justify-between gap-1.5 text-[9.5px] tracking-wider uppercase opacity-85"
          style={{ color: palette.secondary }}
        >
          <span className="tabular-nums shrink-0 inline-flex items-center gap-1">
            <span>{String(trackNumber).padStart(2, '0')}</span>
            {hasAudio && (
              <span aria-label="Tiene audio MP3" title="Listo para tocadiscos">
                ♫
              </span>
            )}
          </span>
          <span className="truncate text-right normal-case tracking-normal">
            {dedicatedBy}
          </span>
        </div>

        <div className={`mx-auto ${compact ? 'w-11 h-11' : 'w-12 h-12 sm:w-14 sm:h-14'} my-auto`}>
          <DedicatedMotifSvg motif={palette.motif} color={palette.accent} />
        </div>

        <div className="space-y-0.5 min-w-0">
          <p
            className={`font-display font-medium leading-[1.15] line-clamp-2 ${
              compact ? 'text-sm' : 'text-[15px] sm:text-base'
            }`}
            style={{ color: palette.ink }}
          >
            {title}
          </p>
          <p
            className="text-[11px] truncate opacity-80"
            style={{ color: palette.secondary }}
          >
            {artist}
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * Estampas ilustradas minimalistas para el álbum «Tu mundo».
 */
export function WorldStampIcon({
  itemId,
  className = 'w-11 h-11',
}: {
  itemId: string;
  className?: string;
}) {
  switch (itemId) {
    case 'taste-cinnamoroll':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path
            d="M21 26C15 21 6 23 3.5 30C1.5 36 5.5 43 12 42C17 41.5 20 37 22 33Z"
            fill="#FFFFFF"
            stroke="#6BA5E3"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M4.5 35.5C5.5 39.5 10.5 41 15.5 39C18.5 37.8 20.2 35.5 21 33C17.5 36.8 10.5 39 4.5 35.5Z"
            fill="#E4F2FE"
          />
          <path
            d="M43 26C49 21 58 23 60.5 30C62.5 36 58.5 43 52 42C47 41.5 44 37 42 33Z"
            fill="#FFFFFF"
            stroke="#6BA5E3"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M59.5 35.5C58.5 39.5 53.5 41 48.5 39C45.5 37.8 43.8 35.5 43 33C46.5 36.8 53.5 39 59.5 35.5Z"
            fill="#E4F2FE"
          />
          <path
            d="M32 19C41 19 46.5 24 47 31C47.5 37.5 42.5 44 32 44C21.5 44 16.5 37.5 17 31C17.5 24 23 19 32 19Z"
            fill="#FFFFFF"
            stroke="#6BA5E3"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <ellipse cx="22" cy="37" rx="2.9" ry="1.6" fill="#F9A8C6" opacity="0.82" />
          <ellipse cx="42" cy="37" rx="2.9" ry="1.6" fill="#F9A8C6" opacity="0.82" />
          <ellipse cx="24.5" cy="33.5" rx="2" ry="2.6" fill="#468BE6" />
          <circle cx="24" cy="32.5" r="0.75" fill="#FFFFFF" />
          <ellipse cx="39.5" cy="33.5" rx="2" ry="2.6" fill="#468BE6" />
          <circle cx="39" cy="32.5" r="0.75" fill="#FFFFFF" />
          <path
            d="M29.4 36.2C30.3 38 31.6 37.8 32 36.4C32.4 37.8 33.7 38 34.6 36.2"
            stroke="#5388CD"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'taste-kuromi':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M18 32L12 14L26 24L32 22L38 24L52 14L46 32" fill="#2A2438" stroke="#2A2438" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="12" cy="14" r="3" fill="#F472B6" />
          <circle cx="52" cy="14" r="3" fill="#F472B6" />
          <ellipse cx="32" cy="38" rx="14" ry="12" fill="#FFFFFF" stroke="#2A2438" strokeWidth="2.1" />
          <circle cx="32" cy="27" r="3" fill="#F472B6" />
          <circle cx="26.5" cy="38" r="1.8" fill="#2A2438" />
          <circle cx="37.5" cy="38" r="1.8" fill="#2A2438" />
          <path d="M29 42Q32 44.2 35 42" stroke="#2A2438" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case 'taste-rapunzel':
    case 'taste-enredados':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <rect x="19" y="13" width="26" height="34" rx="8" fill="#FDE68A" stroke="#D96B27" strokeWidth="2" />
          <circle cx="32" cy="30" r="6" fill="#F59E0B" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line key={deg} x1="32" y1="19" x2="32" y2="22" stroke="#B45309" strokeWidth="1.7" strokeLinecap="round" transform={`rotate(${deg} 32 30)`} />
          ))}
          <path d="M25 47H39" stroke="#92400E" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'taste-baymax':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="33" rx="20" ry="15" fill="#FFFFFF" stroke="#1E324A" strokeWidth="2.1" />
          <circle cx="22.5" cy="33" r="3" fill="#141312" />
          <circle cx="41.5" cy="33" r="3" fill="#141312" />
          <line x1="25.5" y1="33" x2="38.5" y2="33" stroke="#141312" strokeWidth="2" />
        </svg>
      );
    case 'taste-pochacco':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M20 26C13 21 11 14 15 12C19 11 23 17 24 23" fill="#232226" />
          <path d="M44 26C51 21 53 14 49 12C45 11 41 17 40 23" fill="#232226" />
          <ellipse cx="32" cy="36" rx="14.5" ry="13" fill="#FFFFFF" stroke="#232226" strokeWidth="2.1" />
          <circle cx="26.5" cy="35" r="1.9" fill="#232226" />
          <circle cx="37.5" cy="35" r="1.9" fill="#232226" />
          <circle cx="32" cy="39" r="2.1" fill="#232226" />
        </svg>
      );
    case 'taste-ironman':
    case 'taste-avengers':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="18" fill="#1E324A" stroke="#C95232" strokeWidth="2.4" />
          <circle cx="32" cy="32" r="11" fill="#38BDF8" fillOpacity="0.28" stroke="#7DD3FC" strokeWidth="2" />
          <polygon points="32,23 39.5,36 24.5,36" fill="#E0F2FE" stroke="#7DD3FC" strokeWidth="1.5" />
        </svg>
      );
    case 'taste-chihiro':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <rect x="13" y="21" width="38" height="22" rx="6" fill="#1E324A" stroke="#D96B27" strokeWidth="2" />
          <rect x="19" y="26" width="8" height="8" rx="1.5" fill="#FDE68A" />
          <rect x="30" y="26" width="8" height="8" rx="1.5" fill="#FDE68A" />
          <rect x="41" y="26" width="5" height="8" rx="1.5" fill="#FDE68A" />
          <path d="M10 47 Q22 43 32 47 T54 47" stroke="#5B88B2" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'taste-love-rosie':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <rect x="12" y="19" width="40" height="27" rx="5" fill="#FFF8EF" stroke="#B91C1C" strokeWidth="2" />
          <path d="M14 21 L32 34 L50 21" stroke="#B91C1C" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="32" cy="34" r="4.2" fill="#B91C1C" />
        </svg>
      );
    case 'taste-your-name':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="19" fill="#1B2C4A" />
          <path d="M16 20 Q34 26 48 44" stroke="#F9A8D4" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M22 17 Q37 25 50 38" stroke="#93C5FD" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="48" cy="43" r="3.2" fill="#FEF08A" />
        </svg>
      );
    case 'taste-dragon':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M14 40 C16 24 28 18 48 20 C42 28 40 35 44 44 C36 39 26 39 14 40 Z" fill="#1E324A" stroke="#141312" strokeWidth="2" strokeLinejoin="round" />
          <path d="M36 42 L48 48 L43 36 Z" fill="#B91C1C" />
        </svg>
      );
    case 'taste-rompecabezas':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path
            d="M20 20 H28 C28 16 36 16 36 20 H44 V28 C48 28 48 36 44 36 V44 H20 V36 C24 36 24 28 20 28 Z"
            fill="#F3D5B5"
            stroke="#C95232"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'taste-legos':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <rect x="20" y="18" width="9" height="6" rx="1.5" fill="#D96B27" stroke="#8C2F1E" strokeWidth="1.8" />
          <rect x="35" y="18" width="9" height="6" rx="1.5" fill="#D96B27" stroke="#8C2F1E" strokeWidth="1.8" />
          <rect x="14" y="24" width="36" height="22" rx="4" fill="#E37B35" stroke="#8C2F1E" strokeWidth="2" />
        </svg>
      );
    case 'taste-cuadritos':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M32 14 C21 14 13 22 13 33 C13 43 20 50 30 50 C34 50 36 47 35 44 C34 41 37 39 40 39 H44 C49 39 51 35 51 31 C51 21 43 14 32 14 Z" fill="#FAF0E1" stroke="#1E324A" strokeWidth="2" />
          <circle cx="23" cy="27" r="3" fill="#C95232" />
          <circle cx="33" cy="22" r="3" fill="#EAB308" />
          <circle cx="42" cy="27" r="3" fill="#4A8FE7" />
          <circle cx="24" cy="38" r="3" fill="#EC4899" />
        </svg>
      );
    case 'taste-pastel-turin':
    case 'taste-cheesecake':
    case 'taste-pay-limon':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M15 36 L49 36 L47 48 H17 Z" fill="#F3D5B5" stroke="#8C4A27" strokeWidth="2" strokeLinejoin="round" />
          <path d="M15 36 L38 20 L49 36 Z" fill={itemId === 'taste-pay-limon' ? '#FDE68A' : itemId === 'taste-cheesecake' ? '#E9D5FF' : '#7C3F2C'} stroke="#8C4A27" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="35" cy="19" r="3.5" fill={itemId === 'taste-pay-limon' ? '#84CC16' : '#B91C1C'} />
        </svg>
      );
    case 'taste-crepas':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M16 44 L32 16 L48 44 Q32 50 16 44 Z" fill="#F3D5B5" stroke="#9A5B2C" strokeWidth="2" strokeLinejoin="round" />
          <path d="M23 32 Q32 37 41 32" stroke="#7C3F2C" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="32" cy="26" r="3" fill="#B91C1C" />
        </svg>
      );
    case 'taste-tacos':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M13 42 C13 26 23 19 32 19 C41 19 51 26 51 42 Z" fill="#F5C77E" stroke="#9A5B2C" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="25" cy="31" r="2.5" fill="#4D7C0F" />
          <circle cx="33" cy="27" r="2.5" fill="#B91C1C" />
          <circle cx="39" cy="32" r="2.5" fill="#4D7C0F" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="34" r="18" fill="#FAF0E1" stroke="#C95232" strokeWidth="2" />
          <ellipse cx="32" cy="34" rx="11" ry="8" fill="#D98A43" stroke="#8C4A27" strokeWidth="1.8" />
          <circle cx="28" cy="32" r="1.5" fill="#FFF8EF" />
          <circle cx="36" cy="35" r="1.5" fill="#FFF8EF" />
        </svg>
      );
  }
}

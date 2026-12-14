export interface DedicatedAlbumPalette {
  bg: string;
  accent: string;
  ink: string;
  secondary: string;
  motif: 'duet-rings' | 'heart-wave' | 'horizon' | 'spark-duo';
}

const DEDICATED_PALETTES: DedicatedAlbumPalette[] = [
  {
    bg: 'from-[#8E1E2B] via-[#6F1624] to-[#3B0B14]',
    accent: '#F6C2B8',
    ink: '#FFF8F6',
    secondary: '#F2A99E',
    motif: 'heart-wave',
  },
  {
    bg: 'from-[#1D3557] via-[#172A45] to-[#0E1A2B]',
    accent: '#F3D5B5',
    ink: '#FAF7F2',
    secondary: '#D2DEEE',
    motif: 'duet-rings',
  },
  {
    bg: 'from-[#B54D2E] via-[#8F3526] to-[#561C19]',
    accent: '#FAD78E',
    ink: '#FFFBF5',
    secondary: '#F5C496',
    motif: 'horizon',
  },
  {
    bg: 'from-[#2A3B36] via-[#1F2D29] to-[#131C19]',
    accent: '#9DD6C8',
    ink: '#F4FAF8',
    secondary: '#C7E6DD',
    motif: 'spark-duo',
  },
  {
    bg: 'from-[#532134] via-[#3E1828] to-[#260D19]',
    accent: '#F0C79B',
    ink: '#FDF7F1',
    secondary: '#E2B48D',
    motif: 'duet-rings',
  },
];

export function getDedicatedAlbumPalette(
  index: number,
  dedicatedBy: string
): DedicatedAlbumPalette {
  const safeIndex = Math.max(0, Math.floor(index));
  if (safeIndex === 0 && dedicatedBy === 'Darien → Jaqui') {
    return DEDICATED_PALETTES[0];
  }
  if (safeIndex === 1 && dedicatedBy === 'Jaqui → Darien') {
    return DEDICATED_PALETTES[1];
  }
  if (safeIndex === 2 && dedicatedBy === 'De los dos') {
    return DEDICATED_PALETTES[2];
  }
  return DEDICATED_PALETTES[safeIndex % DEDICATED_PALETTES.length];
}

export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return '0:00';
  }
  const whole = Math.floor(seconds);
  const mins = Math.floor(whole / 60);
  const secs = whole % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function computeAudioProgressPercent(
  currentTime: number,
  duration: number
): number {
  if (
    !Number.isFinite(currentTime) ||
    !Number.isFinite(duration) ||
    duration <= 0 ||
    currentTime <= 0
  ) {
    return 0;
  }
  return Math.min(100, Math.max(0, (currentTime / duration) * 100));
}

const DEFAULT_DEDICATED_SONG_IDS = new Set([
  'dedicada-1',
  'dedicada-2',
  'dedicada-3',
]);

export function isDefaultDedicatedSongSlot(songId: string): boolean {
  return DEFAULT_DEDICATED_SONG_IDS.has(songId);
}

export interface AlbumScrollCandidate {
  id: string;
  top: number;
  bottom: number;
}

/**
 * Selecciona el único álbum centrado dentro de la zona de lectura activa
 * al desplazarse verticalmente (1 por 1, nunca dos a la vez).
 */
export function pickCenteredAlbumId(
  candidates: AlbumScrollCandidate[],
  viewportHeight: number
): string | null {
  if (
    !Number.isFinite(viewportHeight) ||
    viewportHeight <= 0 ||
    candidates.length === 0
  ) {
    return null;
  }

  const focusY = viewportHeight * 0.46;
  const bandTop = viewportHeight * 0.14;
  const bandBottom = viewportHeight * 0.84;

  let bestId: string | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;

  for (const item of candidates) {
    if (!Number.isFinite(item.top) || !Number.isFinite(item.bottom)) {
      continue;
    }
    if (item.bottom <= bandTop || item.top >= bandBottom) {
      continue;
    }
    const centerY = (item.top + item.bottom) / 2;
    const distance = Math.abs(centerY - focusY);
    if (distance < bestDistance) {
      bestDistance = distance;
      bestId = item.id;
    }
  }

  return bestId;
}

export interface AudioPreviewWindow {
  startTime: number;
  endTime: number;
}

/**
 * Calcula un fragmento breve (vista previa) representativo de la canción
 * evitando silencios iniciales en pistas largas.
 */
export function computePreviewWindow(durationSeconds: number): AudioPreviewWindow {
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) {
    return { startTime: 0, endTime: 18 };
  }
  if (durationSeconds <= 22) {
    return { startTime: 0, endTime: durationSeconds };
  }
  if (durationSeconds <= 60) {
    const startTime = Math.floor(durationSeconds * 0.2);
    return {
      startTime,
      endTime: Math.min(durationSeconds, startTime + 18),
    };
  }
  const startTime = Math.min(35, Math.floor(durationSeconds * 0.22));
  return {
    startTime,
    endTime: Math.min(durationSeconds, startTime + 18),
  };
}

/**
 * Normaliza texto para buscar y comparar títulos de canciones sin distinguir
 * mayúsculas, tildes ni espacios repetidos.
 */
export function normalizeSongSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}

/**
 * Filtra canciones dedicadas priorizando coincidencias por el título asignado.
 */
export function filterDedicatedSongsByTitle<
  T extends { title: string; artist?: string },
>(items: T[], query: string): T[] {
  const normQuery = normalizeSongSearchText(query);
  if (!normQuery) return items;

  const titleMatches: T[] = [];
  const artistOnlyMatches: T[] = [];

  for (const item of items) {
    const normTitle = normalizeSongSearchText(item.title);
    if (normTitle.includes(normQuery)) {
      titleMatches.push(item);
      continue;
    }
    const normArtist = normalizeSongSearchText(item.artist ?? '');
    if (normArtist && normArtist.includes(normQuery)) {
      artistOnlyMatches.push(item);
    }
  }

  return [...titleMatches, ...artistOnlyMatches];
}

export interface DedicatedSongMatchResult<T> {
  exactMatch: T | null;
  partialMatches: T[];
}

/**
 * Busca coincidencias exactas y parciales entre las canciones dedicadas ya
 * subidas para evitar volver a subir una canción existente.
 */
export function findMatchingDedicatedSongs<
  T extends { id: string; title: string },
>(titleQuery: string, existingSongs: T[], excludeSongId?: string): DedicatedSongMatchResult<T> {
  const normQuery = normalizeSongSearchText(titleQuery);
  if (!normQuery) {
    return { exactMatch: null, partialMatches: [] };
  }

  let exactMatch: T | null = null;
  const partialMatches: T[] = [];

  for (const song of existingSongs) {
    if (excludeSongId && song.id === excludeSongId) {
      continue;
    }
    const normTitle = normalizeSongSearchText(song.title);
    if (!normTitle) continue;

    if (normTitle === normQuery) {
      if (!exactMatch) {
        exactMatch = song;
      }
      continue;
    }

    if (
      normTitle.includes(normQuery) ||
      (normQuery.length >= 3 && normQuery.includes(normTitle))
    ) {
      partialMatches.push(song);
    }
  }

  return {
    exactMatch,
    partialMatches: partialMatches.slice(0, 5),
  };
}

export function isDuplicateDedicatedSongTitle<
  T extends { id: string; title: string },
>(title: string, existingSongs: T[], excludeSongId?: string): T | null {
  return findMatchingDedicatedSongs(title, existingSongs, excludeSongId).exactMatch;
}



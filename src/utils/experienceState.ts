export type TabId = 'carta' | 'recuerdos' | 'musica' | 'dia' | 'regalos';

export const TAB_ORDER: TabId[] = ['carta', 'recuerdos', 'musica', 'dia', 'regalos'];

export interface DayPlanSelection {
  food: string;
  dessert: string;
  movie: string;
  music: string;
  customNote: string;
  confirmedAt: string | null;
}

export interface CustomDedicatedSong {
  id: string;
  title: string;
  artist: string;
  dedicatedBy: string;
  momentNote: string;
  audioUrl?: string;
}

export interface ExperienceProgress {
  hasEntered: boolean;
  activeTab: TabId;
  revealedStanzas: number;
  savedFavoriteIds: string[];
  customSongs: CustomDedicatedSong[];
  unlockedGiftIds: string[];
  viewedGiftIds: string[];
  lanternsReleased: number;
  discoveredCouponIds: string[];
  redeemedCouponIds: string[];
  dayPlan: DayPlanSelection;
}

export const INITIAL_DAY_PLAN: DayPlanSelection = {
  food: '',
  dessert: '',
  movie: '',
  music: '',
  customNote: '',
  confirmedAt: null,
};

export function createInitialProgress(autostart = false): ExperienceProgress {
  return {
    hasEntered: autostart,
    activeTab: 'carta',
    revealedStanzas: 1,
    savedFavoriteIds: [],
    customSongs: [],
    unlockedGiftIds: [],
    viewedGiftIds: [],
    lanternsReleased: 0,
    discoveredCouponIds: [],
    redeemedCouponIds: [],
    dayPlan: { ...INITIAL_DAY_PLAN },
  };
}

/**
 * Navegación secuencial o por gesto swipe entre los 5 apartados.
 */
export function getAdjacentTab(current: TabId, direction: 'next' | 'prev'): TabId {
  const index = TAB_ORDER.indexOf(current);
  if (index === -1) return 'carta';
  if (direction === 'next') {
    return TAB_ORDER[Math.min(index + 1, TAB_ORDER.length - 1)];
  }
  return TAB_ORDER[Math.max(index - 1, 0)];
}

/**
 * Dirección espacial de transición entre dos apartados para animar con contexto.
 */
export function getTabTransitionDirection(
  from: TabId,
  to: TabId
): 'forward' | 'backward' | 'none' {
  const fromIdx = TAB_ORDER.indexOf(from);
  const toIdx = TAB_ORDER.indexOf(to);
  if (fromIdx === -1 || toIdx === -1 || fromIdx === toIdx) return 'none';
  return toIdx > fromIdx ? 'forward' : 'backward';
}

/**
 * Revela el siguiente párrafo de la carta sin exceder el total disponible.
 */
export function revealNextStanza(currentCount: number, totalCount: number): number {
  if (totalCount <= 0) return 0;
  return Math.min(Math.max(currentCount, 1) + 1, totalCount);
}

/**
 * Alterna una canción o artista favorito en la lista guardada.
 */
export function toggleSavedFavorite(
  savedIds: string[],
  itemId: string
): {
  nextIds: string[];
  saved: boolean;
} {
  if (savedIds.includes(itemId)) {
    return {
      nextIds: savedIds.filter((id) => id !== itemId),
      saved: false,
    };
  }
  return {
    nextIds: [...savedIds, itemId],
    saved: true,
  };
}

/**
 * Agrega una canción dedicada personalizada si tiene título válido.
 */
export function addCustomDedicatedSong(
  songs: CustomDedicatedSong[],
  draft: Omit<CustomDedicatedSong, 'id'>,
  id = `custom-song-${Date.now()}`
): CustomDedicatedSong[] {
  const title = draft.title.trim();
  const artist = draft.artist.trim();
  const momentNote = draft.momentNote.trim();
  if (!title) return songs;

  const entry: CustomDedicatedSong = {
    id,
    title,
    artist: artist || 'Artista favorito',
    dedicatedBy: draft.dedicatedBy.trim() || 'De los dos',
    momentNote:
      momentNote || 'Una canción especial guardada en nuestro repertorio.',
  };
  return [entry, ...songs];
}

export function removeCustomDedicatedSong(
  songs: CustomDedicatedSong[],
  songId: string
): CustomDedicatedSong[] {
  return songs.filter((s) => s.id !== songId);
}

/**
 * Alterna el estado de "vista" de una sorpresa abierta.
 */
export function toggleViewedGift(
  viewedIds: string[],
  giftId: string
): {
  nextIds: string[];
  viewed: boolean;
} {
  if (viewedIds.includes(giftId)) {
    return {
      nextIds: viewedIds.filter((id) => id !== giftId),
      viewed: false,
    };
  }
  return {
    nextIds: [...viewedIds, giftId],
    viewed: true,
  };
}

/**
 * Desbloquea el siguiente regalo cerrado en orden secuencial.
 * Devuelve null si todos los regalos ya fueron revelados.
 */
export function findNextLockedGiftId(
  allGiftIds: string[],
  unlockedIds: string[]
): string | null {
  for (const id of allGiftIds) {
    if (!unlockedIds.includes(id)) {
      return id;
    }
  }
  return null;
}

export function unlockGiftById(unlockedIds: string[], giftId: string): string[] {
  if (unlockedIds.includes(giftId)) {
    return unlockedIds;
  }
  return [...unlockedIds, giftId];
}

export type GiftCardStatus = 'received' | 'unlocked' | 'next' | 'locked';

/**
 * Resuelve el estado único y claro de cada tarjeta de sorpresa.
 * Un regalo solo puede estar 'received' si también está desbloqueado.
 */
export function getGiftCardStatus(
  giftId: string,
  unlockedIds: string[],
  viewedIds: string[],
  nextLockedId: string | null
): GiftCardStatus {
  const isUnlocked = unlockedIds.includes(giftId);
  if (isUnlocked) {
    return viewedIds.includes(giftId) ? 'received' : 'unlocked';
  }
  return giftId === nextLockedId ? 'next' : 'locked';
}

/**
 * Calcula contadores consistentes para las sorpresas sin contradicciones
 * entre regalos abiertos, entregados en persona y aún bloqueados.
 */
export function getGiftProgressSummary(
  allGiftIds: string[],
  unlockedIds: string[],
  viewedIds: string[]
): {
  total: number;
  unlockedCount: number;
  receivedCount: number;
  pendingDeliveryCount: number;
  remainingLockedCount: number;
} {
  const validSet = new Set(allGiftIds);
  const unlockedSet = new Set(unlockedIds.filter((id) => validSet.has(id)));
  const receivedSet = new Set(
    viewedIds.filter((id) => unlockedSet.has(id))
  );
  const total = allGiftIds.length;
  const unlockedCount = unlockedSet.size;
  const receivedCount = receivedSet.size;

  return {
    total,
    unlockedCount,
    receivedCount,
    pendingDeliveryCount: Math.max(0, unlockedCount - receivedCount),
    remainingLockedCount: Math.max(0, total - unlockedCount),
  };
}

/**
 * Elige un elemento aleatorio evitando repetir el último abierto cuando hay > 1.
 */
export function pickNextRandomItemId(
  itemIds: string[],
  currentItemId: string | null,
  randomValue = Math.random()
): string | null {
  if (itemIds.length === 0) return null;
  if (itemIds.length === 1) return itemIds[0];
  const candidates = itemIds.filter((id) => id !== currentItemId);
  const safeIndex = Math.min(
    Math.floor(Math.max(0, randomValue) * candidates.length),
    candidates.length - 1
  );
  return candidates[safeIndex];
}

/**
 * Determina si un desplazamiento táctil horizontal califica como swipe válido.
 */
export function detectHorizontalSwipe(
  deltaX: number,
  deltaY: number,
  thresholdPx = 56
): 'left' | 'right' | null {
  if (Math.abs(deltaX) < thresholdPx) return null;
  if (Math.abs(deltaX) <= Math.abs(deltaY) * 1.25) return null;
  return deltaX < 0 ? 'left' : 'right';
}

/**
 * Controla el conteo de toques del botón oculto de reinicio en la portada.
 * Al alcanzar el umbral (por defecto 3), devuelve triggered: true y reinicia el contador.
 */
export function advanceSecretResetTaps(
  currentCount: number,
  threshold = 3
): {
  nextCount: number;
  triggered: boolean;
} {
  const safeThreshold = Math.max(1, Math.floor(threshold));
  const next = Math.max(0, Math.floor(currentCount)) + 1;
  if (next >= safeThreshold) {
    return { nextCount: 0, triggered: true };
  }
  return { nextCount: next, triggered: false };
}

export interface MemoryFrameLayout {
  orientation: 'portrait' | 'square' | 'landscape' | 'unknown';
  aspectRatio: string;
  fitMode: 'cover' | 'contain';
  objectPosition: string;
}

/**
 * Calcula la mejor proporción y ajuste para cada fotografía según su orientación real,
 * evitando recortes incómodos en retratos verticales o panorámicas muy anchas.
 */
export function computeMemoryFrameLayout(dimensions?: {
  width: number;
  height: number;
}): MemoryFrameLayout {
  if (!dimensions || dimensions.width <= 0 || dimensions.height <= 0) {
    return {
      orientation: 'unknown',
      aspectRatio: '4 / 3',
      fitMode: 'cover',
      objectPosition: '50% 35%',
    };
  }

  const ratio = dimensions.width / dimensions.height;

  if (ratio < 0.7) {
    return {
      orientation: 'portrait',
      aspectRatio: '3 / 4',
      fitMode: 'contain',
      objectPosition: '50% 50%',
    };
  }

  if (ratio < 0.94) {
    const clamped = Math.max(0.72, Math.min(0.94, ratio));
    return {
      orientation: 'portrait',
      aspectRatio: `${Math.round(clamped * 1000)} / 1000`,
      fitMode: 'cover',
      objectPosition: '50% 24%',
    };
  }

  if (ratio <= 1.08) {
    return {
      orientation: 'square',
      aspectRatio: '1 / 1',
      fitMode: 'cover',
      objectPosition: '50% 40%',
    };
  }

  if (ratio <= 1.78) {
    const clamped = Math.max(1.08, Math.min(1.65, ratio));
    return {
      orientation: 'landscape',
      aspectRatio: `${Math.round(clamped * 1000)} / 1000`,
      fitMode: 'cover',
      objectPosition: '50% 42%',
    };
  }

  return {
    orientation: 'landscape',
    aspectRatio: '16 / 9',
    fitMode: 'contain',
    objectPosition: '50% 50%',
  };
}

const BASE_MEMORY_IDS = new Set([
  'recuerdo-1',
  'recuerdo-2',
  'recuerdo-3',
  'recuerdo-4',
]);

export function isDefaultMemorySlot(memoryId: string): boolean {
  return BASE_MEMORY_IDS.has(memoryId);
}

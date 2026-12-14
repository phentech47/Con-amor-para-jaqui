import { JAQUI_GIFTS, LETTER_STANZAS } from '../data/jaquiContent';
import {
  ExperienceProgress,
  TAB_ORDER,
  type CustomDedicatedSong,
  type TabId,
  createInitialProgress,
} from './experienceState';
import { VALID_COUPON_IDS } from './secretCoupons';

const STORAGE_KEY = 'jaqui_birthday_experience_v1';
const VALID_GIFT_IDS = new Set(JAQUI_GIFTS.map((g) => g.id));
const VALID_TABS = new Set<TabId>(TAB_ORDER);

function isValidCustomSong(item: unknown): item is CustomDedicatedSong {
  if (!item || typeof item !== 'object') return false;
  const candidate = item as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.title === 'string' &&
    candidate.title.trim().length > 0 &&
    typeof candidate.artist === 'string' &&
    typeof candidate.dedicatedBy === 'string' &&
    typeof candidate.momentNote === 'string'
  );
}

/*
 * ============================================================================
 * ADAPTADOR DE PERSISTENCIA (LISTO PARA CONECTAR CON SUPABASE)
 * ============================================================================
 * Actualmente guarda el progreso de Jaqui en localStorage.
 * ============================================================================
 */
export function loadProgress(autostart = false): ExperienceProgress {
  const fallback = createInitialProgress(autostart);
  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsedUnknown: unknown = JSON.parse(raw);
    if (!parsedUnknown || typeof parsedUnknown !== 'object' || Array.isArray(parsedUnknown)) {
      return fallback;
    }

    const parsed = parsedUnknown as Omit<
      Partial<ExperienceProgress>,
      'activeTab'
    > & {
      activeTab?: string;
      savedNoteIds?: string[];
    };

    const rawTab = parsed.activeTab === 'botella' ? 'musica' : parsed.activeTab;
    const safeTab: TabId =
      rawTab && VALID_TABS.has(rawTab as TabId) ? (rawTab as TabId) : 'carta';

    const savedFavorites = Array.isArray(parsed.savedFavoriteIds)
      ? parsed.savedFavoriteIds.filter((id): id is string => typeof id === 'string')
      : Array.isArray(parsed.savedNoteIds)
        ? parsed.savedNoteIds.filter((id): id is string => typeof id === 'string')
        : [];

    const safeRevealedStanzas =
      typeof parsed.revealedStanzas === 'number' &&
      Number.isFinite(parsed.revealedStanzas)
        ? Math.min(
            Math.max(1, Math.floor(parsed.revealedStanzas)),
            LETTER_STANZAS.length
          )
        : fallback.revealedStanzas;

    const safeLanterns =
      typeof parsed.lanternsReleased === 'number' &&
      Number.isFinite(parsed.lanternsReleased)
        ? Math.max(0, Math.floor(parsed.lanternsReleased))
        : 0;

    const rawDayPlan =
      parsed.dayPlan && typeof parsed.dayPlan === 'object'
        ? (parsed.dayPlan as unknown as Record<string, unknown>)
        : {};

    const safeUnlockedGiftIds = Array.isArray(parsed.unlockedGiftIds)
      ? Array.from(
          new Set(
            parsed.unlockedGiftIds.filter(
              (id): id is string =>
                typeof id === 'string' && VALID_GIFT_IDS.has(id)
            )
          )
        )
      : [];
    const unlockedSet = new Set(safeUnlockedGiftIds);
    const safeViewedGiftIds = Array.isArray(parsed.viewedGiftIds)
      ? Array.from(
          new Set(
            parsed.viewedGiftIds.filter(
              (id): id is string =>
                typeof id === 'string' && unlockedSet.has(id)
            )
          )
        )
      : [];

    const safeDiscoveredCoupons = Array.isArray(parsed.discoveredCouponIds)
      ? Array.from(
          new Set(
            parsed.discoveredCouponIds.filter(
              (id): id is string =>
                typeof id === 'string' && VALID_COUPON_IDS.has(id)
            )
          )
        )
      : [];
    const discoveredCouponSet = new Set(safeDiscoveredCoupons);
    const safeRedeemedCoupons = Array.isArray(parsed.redeemedCouponIds)
      ? Array.from(
          new Set(
            parsed.redeemedCouponIds.filter(
              (id): id is string =>
                typeof id === 'string' && discoveredCouponSet.has(id)
            )
          )
        )
      : [];

    return {
      ...fallback,
      activeTab: safeTab,
      hasEntered: autostart ? true : Boolean(parsed.hasEntered),
      revealedStanzas: safeRevealedStanzas,
      lanternsReleased: safeLanterns,
      discoveredCouponIds: safeDiscoveredCoupons,
      redeemedCouponIds: safeRedeemedCoupons,
      dayPlan: {
        food: typeof rawDayPlan.food === 'string' ? rawDayPlan.food : '',
        dessert: typeof rawDayPlan.dessert === 'string' ? rawDayPlan.dessert : '',
        movie: typeof rawDayPlan.movie === 'string' ? rawDayPlan.movie : '',
        music: typeof rawDayPlan.music === 'string' ? rawDayPlan.music : '',
        customNote:
          typeof rawDayPlan.customNote === 'string' ? rawDayPlan.customNote : '',
        confirmedAt:
          typeof rawDayPlan.confirmedAt === 'string' ? rawDayPlan.confirmedAt : null,
      },
      savedFavoriteIds: savedFavorites,
      customSongs: Array.isArray(parsed.customSongs)
        ? parsed.customSongs.filter(isValidCustomSong)
        : [],
      unlockedGiftIds: safeUnlockedGiftIds,
      viewedGiftIds: safeViewedGiftIds,
    };
  } catch {
    return fallback;
  }
}

export function saveProgress(progress: ExperienceProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignorar errores de cuota en navegación privada
  }
}

export function clearProgress(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignorar errores de almacenamiento en navegación privada
  }
}

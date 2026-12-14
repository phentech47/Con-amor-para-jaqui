import {
  CLOSING_CONTENT,
  DAY_INVITATION,
  DEDICATED_SONGS_PRESETS,
  GIFTS_INTRO,
  INTRO_CONTENT,
  JAQUI_FAVORITE_ARTISTS,
  JAQUI_GIFTS,
  LETTER_STANZAS,
  MEDIA_ASSETS,
  MEMORY_PLACEHOLDERS,
} from '../data/jaquiContent';
import {
  DEFAULT_STORAGE_BUCKET,
  GIFT_MOTIF_OPTIONS,
  buildSafeStorageObjectPath,
  formatGiftOrderLabel,
  formatParagraphsText,
  mapDedicatedSongsFromRows,
  mapFavoriteArtistsFromRows,
  mapGiftsFromRows,
  mapLetterStanzasFromRows,
  mapMemoriesFromRows,
  mergeSiteSectionsFromRows,
  normalizeSupabaseProjectUrl,
  parseParagraphsText,
  resolveSafeMediaUrl,
  validateAudioUploadFile,
  validateImageUploadFile,
  validateMediaReference,
  type AppContentData,
  type ClosingContentData,
  type DayInvitationData,
  type GiftsIntroData,
  type IntroContentData,
} from './supabaseMappers';

export {
  DEFAULT_STORAGE_BUCKET,
  GIFT_MOTIF_OPTIONS,
  buildSafeStorageObjectPath,
  formatGiftOrderLabel,
  formatParagraphsText,
  mapDedicatedSongsFromRows,
  mapFavoriteArtistsFromRows,
  mapGiftsFromRows,
  mapLetterStanzasFromRows,
  mapMemoriesFromRows,
  mergeSiteSectionsFromRows,
  normalizeSupabaseProjectUrl,
  parseParagraphsText,
  resolveSafeMediaUrl,
  validateAudioUploadFile,
  validateImageUploadFile,
  validateMediaReference,
  type AppContentData,
  type ClosingContentData,
  type DayInvitationData,
  type GiftsIntroData,
  type IntroContentData,
};

export const DEFAULT_APP_CONTENT: AppContentData = {
  intro: {
    ...INTRO_CONTENT,
    heroImageUrl: MEDIA_ASSETS.heroTangerine,
  },
  letterStanzas: LETTER_STANZAS,
  memories: MEMORY_PLACEHOLDERS,
  dedicatedSongs: DEDICATED_SONGS_PRESETS,
  favoriteArtists: JAQUI_FAVORITE_ARTISTS,
  dayInvitation: DAY_INVITATION,
  giftsIntro: GIFTS_INTRO,
  gifts: JAQUI_GIFTS,
  closing: {
    ...CLOSING_CONTENT,
    backgroundImageUrl: MEDIA_ASSETS.lanternSky,
  },
};

export function getSupabaseConfig(): { projectUrl: string; anonKey: string } | null {
  const rawUrl = import.meta.env?.VITE_SUPABASE_URL ?? '';
  const rawKey = import.meta.env?.VITE_SUPABASE_ANON_KEY ?? '';
  const projectUrl = normalizeSupabaseProjectUrl(String(rawUrl));
  const anonKey = String(rawKey).trim();
  if (!projectUrl || !anonKey) return null;
  return { projectUrl, anonKey };
}

async function fetchTableRows(
  projectUrl: string,
  anonKey: string,
  table: string,
  orderBy?: string,
  signal?: AbortSignal
): Promise<unknown[] | null> {
  const query = orderBy ? `?select=*&order=${encodeURIComponent(orderBy)}` : '?select=*';
  const endpoint = `${projectUrl}/rest/v1/${encodeURIComponent(table)}${query}`;

  const response = await fetch(endpoint, {
    method: 'GET',
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${anonKey}`,
      Accept: 'application/json',
    },
    signal,
  });

  if (!response.ok) return null;
  const payload: unknown = await response.json();
  return Array.isArray(payload) ? payload : null;
}

/**
 * Carga en paralelo todas las tablas de contenido desde Supabase REST API.
 * Si alguna tabla aún no existe o está vacía, mantiene intacto el contenido base
 * para que la app siempre funcione sin errores.
 */
export async function fetchSupabaseAppContent(
  timeoutMs = 6000
): Promise<AppContentData> {
  const config = getSupabaseConfig();
  if (!config) return DEFAULT_APP_CONTENT;

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const [
      sectionsRes,
      lettersRes,
      memoriesRes,
      songsRes,
      artistsRes,
      giftsRes,
    ] = await Promise.allSettled([
      fetchTableRows(
        config.projectUrl,
        config.anonKey,
        'site_sections',
        undefined,
        controller.signal
      ),
      fetchTableRows(
        config.projectUrl,
        config.anonKey,
        'letter_stanzas',
        'sort_order.asc',
        controller.signal
      ),
      fetchTableRows(
        config.projectUrl,
        config.anonKey,
        'memories',
        'sort_order.asc',
        controller.signal
      ),
      fetchTableRows(
        config.projectUrl,
        config.anonKey,
        'dedicated_songs',
        'sort_order.asc',
        controller.signal
      ),
      fetchTableRows(
        config.projectUrl,
        config.anonKey,
        'favorite_artists',
        'sort_order.asc',
        controller.signal
      ),
      fetchTableRows(
        config.projectUrl,
        config.anonKey,
        'gifts',
        'sort_order.asc',
        controller.signal
      ),
    ]);

    const sectionsRows =
      sectionsRes.status === 'fulfilled' ? sectionsRes.value : null;
    const letterRows =
      lettersRes.status === 'fulfilled' ? lettersRes.value : null;
    const memoryRows =
      memoriesRes.status === 'fulfilled' ? memoriesRes.value : null;
    const songRows = songsRes.status === 'fulfilled' ? songsRes.value : null;
    const artistRows =
      artistsRes.status === 'fulfilled' ? artistsRes.value : null;
    const giftRows = giftsRes.status === 'fulfilled' ? giftsRes.value : null;

    const mergedSections = mergeSiteSectionsFromRows(
      sectionsRows,
      config.projectUrl,
      DEFAULT_APP_CONTENT
    );

    return {
      intro: mergedSections.intro,
      dayInvitation: mergedSections.dayInvitation,
      giftsIntro: mergedSections.giftsIntro,
      closing: mergedSections.closing,
      letterStanzas: mapLetterStanzasFromRows(
        letterRows,
        DEFAULT_APP_CONTENT.letterStanzas
      ),
      memories: mapMemoriesFromRows(
        memoryRows,
        config.projectUrl,
        DEFAULT_APP_CONTENT.memories
      ),
      dedicatedSongs: mapDedicatedSongsFromRows(
        songRows,
        DEFAULT_APP_CONTENT.dedicatedSongs,
        config.projectUrl
      ),
      favoriteArtists: mapFavoriteArtistsFromRows(
        artistRows,
        DEFAULT_APP_CONTENT.favoriteArtists,
        config.projectUrl
      ),
      gifts: mapGiftsFromRows(
        giftRows,
        config.projectUrl,
        DEFAULT_APP_CONTENT.gifts
      ),
    };
  } catch {
    return DEFAULT_APP_CONTENT;
  } finally {
    window.clearTimeout(timer);
  }
}

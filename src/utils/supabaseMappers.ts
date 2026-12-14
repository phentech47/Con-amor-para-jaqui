import type {
  DedicatedSongPreset,
  FavoriteArtistItem,
  GiftItem,
  LetterStanza,
  MemoryItem,
} from '../data/jaquiContent';

export interface IntroContentData {
  kicker: string;
  recipient: string;
  headline: string;
  subcopy: string;
  ctaLabel: string;
  signatureLine: string;
  heroImageUrl: string;
}

export interface DayInvitationData {
  kicker: string;
  title: string;
  datePlaceholder: string;
  placePlaceholder: string;
  introText: string;
}

export interface GiftsIntroData {
  kicker: string;
  title: string;
  introText: string;
}

export interface ClosingContentData {
  kicker: string;
  headline: string;
  paragraphs: string[];
  photoUrl: string;
  photoTitle: string;
  photoCaption: string;
  signature: string;
  ritualButton: string;
  ritualSuccessNote: string;
  backgroundImageUrl: string;
}

export interface AppContentData {
  intro: IntroContentData;
  letterStanzas: LetterStanza[];
  memories: MemoryItem[];
  dedicatedSongs: DedicatedSongPreset[];
  favoriteArtists: FavoriteArtistItem[];
  dayInvitation: DayInvitationData;
  giftsIntro: GiftsIntroData;
  gifts: GiftItem[];
  closing: ClosingContentData;
}

export const DEFAULT_STORAGE_BUCKET = 'jaqui-media';

const VALID_GIFT_MOTIFS = new Set<GiftItem['motif']>([
  'cantoya',
  'botella',
  'pastel',
  'cinnamoroll',
  'colorear',
  'smartwatch',
  'coser',
  'maquillaje',
  'tonystark',
  'rosca',
  'ropa',
]);

export const GIFT_MOTIF_OPTIONS: Array<{
  value: GiftItem['motif'];
  label: string;
}> = [
  { value: 'cantoya', label: 'Globo de cantoya' },
  { value: 'botella', label: 'Frasco / nota escrita' },
  { value: 'pastel', label: 'Pastel / postre' },
  { value: 'cinnamoroll', label: 'Cinnamoroll / peluche' },
  { value: 'colorear', label: 'Libros / pintar' },
  { value: 'smartwatch', label: 'Reloj / smartwatch' },
  { value: 'coser', label: 'Costura / manualidades' },
  { value: 'maquillaje', label: 'Maquillaje / cuidado' },
  { value: 'tonystark', label: 'Iron Man / luz' },
  { value: 'rosca', label: 'Pan / hecho por mí' },
  { value: 'ropa', label: 'Ropa / estilo' },
];

export function formatGiftOrderLabel(index: number, total: number): string {
  const safeTotal = Math.max(1, total);
  const safeIdx = Math.max(1, Math.min(index + 1, safeTotal));
  return `${String(safeIdx).padStart(2, '0')} de ${safeTotal}`;
}

const LEGACY_INTRO_SUBCOPY_SET = new Set([
  'Quise reunir en un solo lugar un poquito de todo lo que me recuerda a ti, de las cosas que disfrutas y de algunos momentos que todavía nos esperan. No tienes que descubrirlo todo de una vez. Este pequeño espacio es tuyo; disfrútalo a tu ritmo.',
  'Quise reunir en un solo lugar un poquito de todo lo que me recuerda a ti, de las cosas que disfrutas y de algunos momentos que todavia nos esperan. No tienes que descubrirlo todo de una vez. Este pequeño espacio es tuyo; disfrútalo a tu ritmo.',
]);

const VALID_DEDICATED_BY = new Set<DedicatedSongPreset['dedicatedBy']>([
  'Darien → Jaqui',
  'Jaqui → Darien',
  'De los dos',
]);

/**
 * Normaliza la URL base de Supabase aceptando tanto el dominio raíz
 * (`https://xxx.supabase.co`) como la URL REST (`https://xxx.supabase.co/rest/v1/`).
 */
export function normalizeSupabaseProjectUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return '';
    return parsed.origin;
  } catch {
    return '';
  }
}

/**
 * Valida y resuelve URLs de imágenes provenientes de Supabase.
 * - Acepta URLs seguras `https://...`
 * - Acepta rutas locales relativas `./fotos/...`
 * - Acepta nombres o rutas dentro del bucket público de Supabase Storage (ej. `recuerdo-1.jpg`)
 * - Bloquea cualquier esquema inseguro (`javascript:`, `data:`, `file:`, `http:`) y traversal (`..`).
 */
export function resolveSafeMediaUrl(
  rawValue: unknown,
  projectUrl: string,
  bucket = DEFAULT_STORAGE_BUCKET
): string {
  if (typeof rawValue !== 'string') return '';
  const trimmed = rawValue.trim();
  if (!trimmed) return '';

  // Bloqueo explícito de traversal o esquemas peligrosos
  if (trimmed.includes('..') || trimmed.includes('\\')) return '';

  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('vbscript:') ||
    lower.startsWith('file:') ||
    lower.startsWith('http:')
  ) {
    return '';
  }

  if (lower.startsWith('https://')) {
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'https:' ? parsed.toString() : '';
    } catch {
      return '';
    }
  }

  // Rutas relativas locales seguras dentro de public/
  if (trimmed.startsWith('./')) {
    return trimmed;
  }

  // Ruta de archivo en Supabase Storage (ej. "recuerdo-1.jpg" o "fotos/recuerdo-1.jpg")
  const normalizedBase = normalizeSupabaseProjectUrl(projectUrl);
  if (!normalizedBase) return '';

  const cleanedPath = trimmed.replace(/^\/+/, '');
  if (!cleanedPath || /[^a-zA-Z0-9._\-\/ ]/.test(cleanedPath)) {
    return '';
  }

  const encodedPath = cleanedPath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');

  return `${normalizedBase}/storage/v1/object/public/${encodeURIComponent(bucket)}/${encodedPath}`;
}

export function validateMediaReference(
  rawValue: string,
  projectUrl: string,
  bucket = DEFAULT_STORAGE_BUCKET
):
  | { ok: true; storedValue: string; resolvedUrl: string }
  | { ok: false; error: string } {
  const trimmed = rawValue.trim();
  if (!trimmed) {
    return { ok: true, storedValue: '', resolvedUrl: '' };
  }
  const resolvedUrl = resolveSafeMediaUrl(trimmed, projectUrl, bucket);
  if (!resolvedUrl) {
    return {
      ok: false,
      error:
        'El enlace o nombre de imagen no es válido. Usa "Subir foto" o pega una URL https:// limpia sin mezclar texto.',
    };
  }
  return { ok: true, storedValue: trimmed, resolvedUrl };
}

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
] as const;

export const MAX_IMAGE_UPLOAD_BYTES = 8 * 1024 * 1024; // 8 MB

export const ALLOWED_AUDIO_MIME_TYPES = [
  'audio/mpeg',
  'audio/mp3',
  'audio/x-mpeg-3',
  'audio/mpeg3',
] as const;

export const MAX_AUDIO_UPLOAD_BYTES = 20 * 1024 * 1024; // 20 MB

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'audio/mpeg': 'mp3',
  'audio/mp3': 'mp3',
  'audio/x-mpeg-3': 'mp3',
  'audio/mpeg3': 'mp3',
};

export function validateImageUploadFile(file: {
  type: string;
  size: number;
  name: string;
}): { ok: true } | { ok: false; error: string } {
  const mime = (file.type || '').toLowerCase().trim();
  if (!(ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(mime)) {
    return {
      ok: false,
      error: 'Solo se permiten imágenes JPG, PNG, WebP o GIF.',
    };
  }
  if (!Number.isFinite(file.size) || file.size <= 0) {
    return { ok: false, error: 'El archivo seleccionado está vacío.' };
  }
  if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
    return {
      ok: false,
      error: 'La imagen supera el límite de 8 MB. Elige una más ligera.',
    };
  }
  return { ok: true };
}

export function validateAudioUploadFile(file: {
  type: string;
  size: number;
  name: string;
}): { ok: true; mimeType: string } | { ok: false; error: string } {
  const mime = (file.type || '').toLowerCase().trim();
  const hasMp3Ext = file.name.trim().toLowerCase().endsWith('.mp3');
  const isAllowedMime = (ALLOWED_AUDIO_MIME_TYPES as readonly string[]).includes(mime);

  if (!isAllowedMime && !(mime === '' && hasMp3Ext)) {
    return {
      ok: false,
      error: 'Solo se permiten canciones en formato MP3 (.mp3).',
    };
  }
  if (!Number.isFinite(file.size) || file.size <= 0) {
    return { ok: false, error: 'El archivo de audio seleccionado está vacío.' };
  }
  if (file.size > MAX_AUDIO_UPLOAD_BYTES) {
    return {
      ok: false,
      error: 'El archivo MP3 supera el límite de 20 MB. Usa una versión más ligera.',
    };
  }
  return { ok: true, mimeType: isAllowedMime ? mime : 'audio/mpeg' };
}

export function buildSafeStorageObjectPath(
  folder: string,
  originalName: string,
  mimeType: string,
  timestamp = Date.now()
): string {
  const safeFolder =
    folder
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '')
      .slice(0, 32) || 'fotos';

  const baseName =
    originalName
      .replace(/\.[^/.]+$/, '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || (safeFolder === 'audio' ? 'cancion' : 'foto');

  const normalizedMime = (mimeType || '').toLowerCase().trim();
  const extFromName = originalName.trim().toLowerCase().endsWith('.mp3')
    ? 'mp3'
    : 'jpg';
  const ext = MIME_TO_EXT[normalizedMime] || extFromName;
  return `${safeFolder}/${baseName}-${timestamp}.${ext}`;
}

export function parseParagraphsText(rawText: string): string[] {
  return rawText
    .split(/\r?\n\s*\r?\n/)
    .map((block) => block.trim())
    .filter((block) => block.length > 0);
}

export function formatParagraphsText(paragraphs: string[]): string {
  return paragraphs.join('\n\n');
}

function asNonEmptyString(value: unknown, fallback = ''): string {
  return typeof value === 'string' && value.trim().length > 0
    ? value.trim()
    : fallback;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((entry): entry is string => typeof entry === 'string' && entry.trim().length > 0)
    .map((entry) => entry.trim());
}

export function mapLetterStanzasFromRows(
  rows: unknown,
  fallback: LetterStanza[]
): LetterStanza[] {
  if (!Array.isArray(rows) || rows.length === 0) return fallback;

  const mapped: LetterStanza[] = [];
  for (const row of rows) {
    if (!row || typeof row !== 'object') continue;
    const r = row as Record<string, unknown>;
    const id = asNonEmptyString(r.id);
    const chapter = asNonEmptyString(r.chapter);
    const title = asNonEmptyString(r.title);
    const paragraphs = asStringArray(r.paragraphs);
    if (!id || !title || paragraphs.length === 0) continue;

    const marginalia = asNonEmptyString(r.marginalia);
    mapped.push({
      id,
      chapter: chapter || `Parte 0${mapped.length + 1}`,
      title,
      paragraphs,
      ...(marginalia ? { marginalia } : {}),
    });
  }

  return mapped.length > 0 ? mapped : fallback;
}

export function mapMemoriesFromRows(
  rows: unknown,
  projectUrl: string,
  fallback: MemoryItem[]
): MemoryItem[] {
  if (!Array.isArray(rows) || rows.length === 0) return fallback;

  const mapped: MemoryItem[] = [];
  for (const row of rows) {
    if (!row || typeof row !== 'object') continue;
    const r = row as Record<string, unknown>;
    const id = asNonEmptyString(r.id);
    const title = asNonEmptyString(r.title);
    if (!id || !title) continue;

    mapped.push({
      id,
      dateLabel: asNonEmptyString(r.date_label, `Recuerdo 0${mapped.length + 1}`),
      title,
      imageUrl: resolveSafeMediaUrl(r.image_url, projectUrl),
      caption: asNonEmptyString(r.caption),
      fullStory: asNonEmptyString(r.full_story, asNonEmptyString(r.caption)),
      locationLabel: asNonEmptyString(r.location_label, 'Contigo'),
    });
  }

  return mapped.length > 0 ? mapped : fallback;
}

export function mapDedicatedSongsFromRows(
  rows: unknown,
  fallback: DedicatedSongPreset[],
  projectUrl = ''
): DedicatedSongPreset[] {
  if (!Array.isArray(rows) || rows.length === 0) return fallback;

  const mapped: DedicatedSongPreset[] = [];
  for (const row of rows) {
    if (!row || typeof row !== 'object') continue;
    const r = row as Record<string, unknown>;
    const id = asNonEmptyString(r.id);
    const title = asNonEmptyString(r.title);
    if (!id || !title) continue;

    const rawWho = asNonEmptyString(r.dedicated_by, 'De los dos');
    const dedicatedBy: DedicatedSongPreset['dedicatedBy'] = VALID_DEDICATED_BY.has(
      rawWho as DedicatedSongPreset['dedicatedBy']
    )
      ? (rawWho as DedicatedSongPreset['dedicatedBy'])
      : 'De los dos';
    const audioUrl = resolveSafeMediaUrl(r.audio_url, projectUrl);

    mapped.push({
      id,
      title,
      artist: asNonEmptyString(r.artist, 'Nuestra lista'),
      dedicatedBy,
      momentNote: asNonEmptyString(r.moment_note),
      lyricHint: asNonEmptyString(r.lyric_hint),
      ...(audioUrl ? { audioUrl } : {}),
    });
  }

  return mapped.length > 0 ? mapped : fallback;
}

export function mapFavoriteArtistsFromRows(
  rows: unknown,
  fallback: FavoriteArtistItem[],
  projectUrl = ''
): FavoriteArtistItem[] {
  if (!Array.isArray(rows) || rows.length === 0) return fallback;

  const rowMap = new Map<string, Record<string, unknown>>();
  for (const row of rows) {
    if (!row || typeof row !== 'object') continue;
    const r = row as Record<string, unknown>;
    const id = asNonEmptyString(r.id);
    if (id) {
      rowMap.set(id, r);
    }
  }

  if (rowMap.size === 0) return fallback;

  const merged: FavoriteArtistItem[] = fallback.map((baseItem) => {
    const r = rowMap.get(baseItem.id);
    if (!r) return baseItem;
    rowMap.delete(baseItem.id);
    const audioUrl = resolveSafeMediaUrl(r.audio_url, projectUrl);
    const songTitle = asNonEmptyString(r.song_title);
    return {
      ...baseItem,
      artist: asNonEmptyString(r.artist, baseItem.artist),
      vibeLabel: asNonEmptyString(r.vibe_label, baseItem.vibeLabel),
      whyItFitsJaqui: asNonEmptyString(
        r.why_it_fits_jaqui,
        baseItem.whyItFitsJaqui
      ),
      editableSongHint: asNonEmptyString(
        r.editable_song_hint,
        baseItem.editableSongHint
      ),
      ...(songTitle ? { songTitle } : {}),
      ...(audioUrl ? { audioUrl } : {}),
    };
  });

  // Conservar filas extra si en el futuro se agregan más artistas en Supabase
  for (const [id, r] of rowMap.entries()) {
    const artist = asNonEmptyString(r.artist);
    if (!artist) continue;
    const audioUrl = resolveSafeMediaUrl(r.audio_url, projectUrl);
    const songTitle = asNonEmptyString(r.song_title);
    merged.push({
      id,
      artist,
      vibeLabel: asNonEmptyString(r.vibe_label, 'Tu música'),
      whyItFitsJaqui: asNonEmptyString(
        r.why_it_fits_jaqui,
        'Un artista especial en tu repertorio.'
      ),
      editableSongHint: asNonEmptyString(
        r.editable_song_hint,
        'Canción guardada para ti.'
      ),
      ...(songTitle ? { songTitle } : {}),
      ...(audioUrl ? { audioUrl } : {}),
    });
  }

  return merged;
}

export function mapGiftsFromRows(
  rows: unknown,
  projectUrl: string,
  fallback: GiftItem[]
): GiftItem[] {
  if (!Array.isArray(rows) || rows.length === 0) return fallback;

  const mapped: GiftItem[] = [];
  for (const row of rows) {
    if (!row || typeof row !== 'object') continue;
    const r = row as Record<string, unknown>;
    const id = asNonEmptyString(r.id);
    const name = asNonEmptyString(r.name);
    if (!id || !name) continue;

    const rawMotif = asNonEmptyString(r.motif, 'cantoya') as GiftItem['motif'];
    const motif: GiftItem['motif'] = VALID_GIFT_MOTIFS.has(rawMotif)
      ? rawMotif
      : 'cantoya';
    const imageUrl = resolveSafeMediaUrl(r.image_url, projectUrl);

    mapped.push({
      id,
      orderLabel: asNonEmptyString(
        r.order_label,
        `${String(mapped.length + 1).padStart(2, '0')} de ${rows.length}`
      ),
      name,
      shortCopy: asNonEmptyString(r.short_copy),
      categoryHint: asNonEmptyString(r.category_hint, 'Sorpresa'),
      personalReason: asNonEmptyString(r.personal_reason),
      motif,
      ...(imageUrl ? { imageUrl } : {}),
    });
  }

  return mapped.length > 0 ? mapped : fallback;
}

export function mergeSiteSectionsFromRows(
  rows: unknown,
  projectUrl: string,
  base: Pick<AppContentData, 'intro' | 'dayInvitation' | 'giftsIntro' | 'closing'>
): Pick<AppContentData, 'intro' | 'dayInvitation' | 'giftsIntro' | 'closing'> {
  if (!Array.isArray(rows) || rows.length === 0) return base;

  let intro = { ...base.intro };
  let dayInvitation = { ...base.dayInvitation };
  let giftsIntro = { ...base.giftsIntro };
  let closing = { ...base.closing };

  for (const row of rows) {
    if (!row || typeof row !== 'object') continue;
    const r = row as Record<string, unknown>;
    const sectionKey = asNonEmptyString(r.section_key);

    if (sectionKey === 'intro') {
      const heroImageUrl = resolveSafeMediaUrl(r.image_url, projectUrl);
      const rawSubcopy = asNonEmptyString(r.body, intro.subcopy);
      const resolvedSubcopy = LEGACY_INTRO_SUBCOPY_SET.has(rawSubcopy)
        ? base.intro.subcopy
        : rawSubcopy;
      intro = {
        kicker: asNonEmptyString(r.kicker, intro.kicker),
        recipient: asNonEmptyString(r.subtitle, intro.recipient),
        headline: asNonEmptyString(r.title, intro.headline),
        subcopy: resolvedSubcopy,
        ctaLabel: asNonEmptyString(r.primary_label, intro.ctaLabel),
        signatureLine: asNonEmptyString(r.caption, intro.signatureLine),
        heroImageUrl: heroImageUrl || intro.heroImageUrl,
      };
    } else if (sectionKey === 'day_invitation') {
      dayInvitation = {
        kicker: asNonEmptyString(r.kicker, dayInvitation.kicker),
        title: asNonEmptyString(r.title, dayInvitation.title),
        datePlaceholder: asNonEmptyString(
          r.primary_label,
          dayInvitation.datePlaceholder
        ),
        placePlaceholder: asNonEmptyString(
          r.secondary_label,
          dayInvitation.placePlaceholder
        ),
        introText: asNonEmptyString(r.body, dayInvitation.introText),
      };
    } else if (sectionKey === 'gifts_intro') {
      giftsIntro = {
        kicker: asNonEmptyString(r.kicker, giftsIntro.kicker),
        title: asNonEmptyString(r.title, giftsIntro.title),
        introText: asNonEmptyString(r.body, giftsIntro.introText),
      };
    } else if (sectionKey === 'closing') {
      const paragraphs = asStringArray(r.paragraphs);
      const photoUrl = resolveSafeMediaUrl(r.image_url, projectUrl);
      const backgroundImageUrl = resolveSafeMediaUrl(
        r.background_image_url,
        projectUrl
      );
      closing = {
        kicker: asNonEmptyString(r.kicker, closing.kicker),
        headline: asNonEmptyString(r.title, closing.headline),
        paragraphs: paragraphs.length > 0 ? paragraphs : closing.paragraphs,
        photoUrl: photoUrl || closing.photoUrl,
        photoTitle: asNonEmptyString(r.subtitle, closing.photoTitle),
        photoCaption: asNonEmptyString(r.caption, closing.photoCaption),
        signature: asNonEmptyString(r.body, closing.signature),
        ritualButton: asNonEmptyString(r.primary_label, closing.ritualButton),
        ritualSuccessNote: asNonEmptyString(
          r.secondary_label,
          closing.ritualSuccessNote
        ),
        backgroundImageUrl: backgroundImageUrl || closing.backgroundImageUrl,
      };
    }
  }

  return { intro, dayInvitation, giftsIntro, closing };
}

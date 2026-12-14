import type {
  DedicatedSongPreset,
  FavoriteArtistItem,
  GiftItem,
  LetterStanza,
  MemoryItem,
} from '../data/jaquiContent';
import {
  DEFAULT_STORAGE_BUCKET,
  buildSafeStorageObjectPath,
  getSupabaseConfig,
  resolveSafeMediaUrl,
  validateAudioUploadFile,
  validateImageUploadFile,
  type ClosingContentData,
  type DayInvitationData,
  type GiftsIntroData,
  type IntroContentData,
} from './supabaseContent';

function extractErrorMessage(payload: unknown, fallback: string): string {
  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    const msg =
      (typeof obj.msg === 'string' && obj.msg) ||
      (typeof obj.error_description === 'string' && obj.error_description) ||
      (typeof obj.message === 'string' && obj.message) ||
      (typeof obj.error === 'string' && obj.error);
    if (msg) return msg;
  }
  return fallback;
}

function getRequiredConfig(): { projectUrl: string; anonKey: string } {
  const config = getSupabaseConfig();
  if (!config) {
    throw new Error('Supabase no está configurado en las variables de entorno.');
  }
  return config;
}

/**
 * Sube una imagen validada al bucket público `jaqui-media` de Supabase Storage.
 */
export async function uploadImageToSupabaseStorage(
  file: File,
  folder: string
): Promise<{ objectPath: string; publicUrl: string }> {
  const config = getRequiredConfig();
  const validation = validateImageUploadFile(file);
  if (validation.ok === false) {
    throw new Error(validation.error);
  }

  const objectPath = buildSafeStorageObjectPath(folder, file.name, file.type);
  const encodedPath = objectPath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');

  const endpoint = `${config.projectUrl}/storage/v1/object/${encodeURIComponent(DEFAULT_STORAGE_BUCKET)}/${encodedPath}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      apikey: config.anonKey,
      Authorization: `Bearer ${config.anonKey}`,
      'Content-Type': file.type,
      'x-upsert': 'true',
    },
    body: file,
  });

  if (!response.ok) {
    const payload: unknown = await response.json().catch(() => null);
    throw new Error(
      extractErrorMessage(
        payload,
        'No se pudo subir la imagen. Ejecuta el SQL de permisos en Supabase.'
      )
    );
  }

  const publicUrl = resolveSafeMediaUrl(objectPath, config.projectUrl);
  return { objectPath, publicUrl };
}

/**
 * Sube un archivo MP3 validado al bucket público `jaqui-media` de Supabase Storage.
 */
export async function uploadAudioToSupabaseStorage(
  file: File,
  folder = 'audio'
): Promise<{ objectPath: string; publicUrl: string }> {
  const config = getRequiredConfig();
  const validation = validateAudioUploadFile(file);
  if (validation.ok === false) {
    throw new Error(validation.error);
  }

  const objectPath = buildSafeStorageObjectPath(
    folder,
    file.name,
    validation.mimeType
  );
  const encodedPath = objectPath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');

  const endpoint = `${config.projectUrl}/storage/v1/object/${encodeURIComponent(DEFAULT_STORAGE_BUCKET)}/${encodedPath}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      apikey: config.anonKey,
      Authorization: `Bearer ${config.anonKey}`,
      'Content-Type': validation.mimeType,
      'x-upsert': 'true',
    },
    body: file,
  });

  if (!response.ok) {
    const payload: unknown = await response.json().catch(() => null);
    const rawMsg = extractErrorMessage(
      payload,
      'No se pudo subir el audio MP3. Verifica las políticas y tipos permitidos en Supabase Storage.'
    );
    if (/mime|size|exceeded|payload/i.test(rawMsg)) {
      throw new Error(
        `Supabase rechazó el MP3 (${rawMsg}). Ejecuta el SQL actualizado en Supabase para permitir audio/mpeg hasta 20 MB en jaqui-media.`
      );
    }
    throw new Error(rawMsg);
  }

  const publicUrl = resolveSafeMediaUrl(objectPath, config.projectUrl);
  return { objectPath, publicUrl };
}

async function upsertRow(
  table: string,
  onConflictColumn: string,
  row: Record<string, unknown>
): Promise<void> {
  const config = getRequiredConfig();
  const endpoint = `${config.projectUrl}/rest/v1/${encodeURIComponent(table)}?on_conflict=${encodeURIComponent(onConflictColumn)}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      apikey: config.anonKey,
      Authorization: `Bearer ${config.anonKey}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Prefer: 'resolution=merge-duplicates,return=minimal',
    },
    body: JSON.stringify(row),
  });

  if (!response.ok) {
    const payload: unknown = await response.json().catch(() => null);
    throw new Error(
      extractErrorMessage(
        payload,
        'No se pudo guardar en Supabase. Verifica que hayas ejecutado el SQL de permisos.'
      )
    );
  }
}

export async function saveIntroToSupabase(
  intro: IntroContentData,
  rawImageUrl: string
): Promise<void> {
  await upsertRow('site_sections', 'section_key', {
    section_key: 'intro',
    kicker: intro.kicker.trim(),
    title: intro.headline.trim(),
    subtitle: intro.recipient.trim() || 'Jaqui',
    body: intro.subcopy.trim(),
    primary_label: intro.ctaLabel.trim(),
    caption: intro.signatureLine.trim(),
    image_url: rawImageUrl.trim(),
    updated_at: new Date().toISOString(),
  });
}

export async function saveDayInvitationToSupabase(
  invitation: DayInvitationData
): Promise<void> {
  await upsertRow('site_sections', 'section_key', {
    section_key: 'day_invitation',
    kicker: invitation.kicker.trim(),
    title: invitation.title.trim(),
    body: invitation.introText.trim(),
    primary_label: invitation.datePlaceholder.trim(),
    secondary_label: invitation.placePlaceholder.trim(),
    updated_at: new Date().toISOString(),
  });
}

export async function saveGiftsIntroToSupabase(
  giftsIntro: GiftsIntroData
): Promise<void> {
  await upsertRow('site_sections', 'section_key', {
    section_key: 'gifts_intro',
    kicker: giftsIntro.kicker.trim(),
    title: giftsIntro.title.trim(),
    body: giftsIntro.introText.trim(),
    updated_at: new Date().toISOString(),
  });
}

export async function saveClosingToSupabase(
  closing: ClosingContentData,
  rawPhotoUrl: string
): Promise<void> {
  await upsertRow('site_sections', 'section_key', {
    section_key: 'closing',
    kicker: closing.kicker.trim(),
    title: closing.headline.trim(),
    subtitle: closing.photoTitle.trim(),
    body: closing.signature.trim(),
    paragraphs: closing.paragraphs,
    primary_label: closing.ritualButton.trim(),
    secondary_label: closing.ritualSuccessNote.trim(),
    caption: closing.photoCaption.trim(),
    image_url: rawPhotoUrl.trim(),
    updated_at: new Date().toISOString(),
  });
}

export async function saveLetterStanzaToSupabase(
  stanza: LetterStanza,
  sortOrder: number
): Promise<void> {
  await upsertRow('letter_stanzas', 'id', {
    id: stanza.id,
    sort_order: sortOrder,
    chapter: stanza.chapter.trim(),
    title: stanza.title.trim(),
    paragraphs: stanza.paragraphs,
    marginalia: (stanza.marginalia ?? '').trim(),
    updated_at: new Date().toISOString(),
  });
}

export async function saveMemoryToSupabase(
  memory: MemoryItem,
  rawImageUrl: string,
  sortOrder: number
): Promise<void> {
  await upsertRow('memories', 'id', {
    id: memory.id,
    sort_order: sortOrder,
    date_label: memory.dateLabel.trim(),
    title: memory.title.trim(),
    image_url: rawImageUrl.trim(),
    caption: memory.caption.trim(),
    full_story: memory.fullStory.trim(),
    location_label: memory.locationLabel.trim() || 'Contigo',
    updated_at: new Date().toISOString(),
  });
}

export async function deleteMemoryFromSupabase(memoryId: string): Promise<void> {
  const config = getRequiredConfig();
  const endpoint = `${config.projectUrl}/rest/v1/memories?id=eq.${encodeURIComponent(memoryId)}`;

  const response = await fetch(endpoint, {
    method: 'DELETE',
    headers: {
      apikey: config.anonKey,
      Authorization: `Bearer ${config.anonKey}`,
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    const payload: unknown = await response.json().catch(() => null);
    throw new Error(
      extractErrorMessage(
        payload,
        'No se pudo eliminar este recuerdo en Supabase.'
      )
    );
  }
}

export async function saveDedicatedSongToSupabase(
  song: DedicatedSongPreset,
  sortOrder: number,
  rawAudioUrl = ''
): Promise<void> {
  const cleanedAudio = rawAudioUrl.trim();
  const baseRow = {
    id: song.id,
    sort_order: sortOrder,
    title: song.title.trim(),
    artist: song.artist.trim(),
    dedicated_by: song.dedicatedBy,
    moment_note: song.momentNote.trim(),
    lyric_hint: song.lyricHint.trim(),
    updated_at: new Date().toISOString(),
  };

  try {
    await upsertRow('dedicated_songs', 'id', {
      ...baseRow,
      audio_url: cleanedAudio,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (!cleanedAudio && /audio_url/i.test(msg)) {
      await upsertRow('dedicated_songs', 'id', baseRow);
      return;
    }
    if (/audio_url/i.test(msg)) {
      throw new Error(
        'Falta la columna audio_url en dedicated_songs. Ejecuta el SQL de actualización en Supabase para guardar MP3.'
      );
    }
    throw err;
  }
}

export async function deleteDedicatedSongFromSupabase(
  songId: string
): Promise<void> {
  const config = getRequiredConfig();
  const endpoint = `${config.projectUrl}/rest/v1/dedicated_songs?id=eq.${encodeURIComponent(songId)}`;

  const response = await fetch(endpoint, {
    method: 'DELETE',
    headers: {
      apikey: config.anonKey,
      Authorization: `Bearer ${config.anonKey}`,
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    const payload: unknown = await response.json().catch(() => null);
    throw new Error(
      extractErrorMessage(
        payload,
        'No se pudo eliminar esta canción en Supabase.'
      )
    );
  }
}

export async function saveFavoriteArtistToSupabase(
  artist: FavoriteArtistItem,
  rawAudioUrl: string,
  sortOrder: number
): Promise<void> {
  try {
    await upsertRow('favorite_artists', 'id', {
      id: artist.id,
      sort_order: sortOrder,
      artist: artist.artist.trim(),
      vibe_label: artist.vibeLabel.trim(),
      why_it_fits_jaqui: artist.whyItFitsJaqui.trim(),
      editable_song_hint: artist.editableSongHint.trim(),
      song_title: (artist.songTitle ?? '').trim(),
      audio_url: rawAudioUrl.trim(),
      updated_at: new Date().toISOString(),
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (/favorite_artists|does not exist|schema cache/i.test(msg)) {
      throw new Error(
        'Falta crear la tabla favorite_artists en Supabase. Ejecuta el SQL de actualización en tu SQL Editor.'
      );
    }
    throw err;
  }
}

export async function saveGiftToSupabase(
  gift: GiftItem,
  rawImageUrl: string,
  sortOrder: number
): Promise<void> {
  await upsertRow('gifts', 'id', {
    id: gift.id,
    sort_order: sortOrder,
    order_label: gift.orderLabel.trim(),
    name: gift.name.trim(),
    short_copy: gift.shortCopy.trim(),
    category_hint: gift.categoryHint.trim(),
    personal_reason: gift.personalReason.trim(),
    motif: gift.motif,
    image_url: rawImageUrl.trim(),
    updated_at: new Date().toISOString(),
  });
}

export async function deleteGiftFromSupabase(giftId: string): Promise<void> {
  const config = getRequiredConfig();
  const endpoint = `${config.projectUrl}/rest/v1/gifts?id=eq.${encodeURIComponent(giftId)}`;

  const response = await fetch(endpoint, {
    method: 'DELETE',
    headers: {
      apikey: config.anonKey,
      Authorization: `Bearer ${config.anonKey}`,
      Accept: 'application/json',
      Prefer: 'return=representation',
    },
  });

  if (!response.ok) {
    const payload: unknown = await response.json().catch(() => null);
    throw new Error(
      extractErrorMessage(
        payload,
        'No se pudo eliminar esta sorpresa en Supabase.'
      )
    );
  }

  const deletedRows: unknown = await response.json().catch(() => null);
  if (Array.isArray(deletedRows) && deletedRows.length === 0) {
    const checkRes = await fetch(`${endpoint}&select=id`, {
      method: 'GET',
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${config.anonKey}`,
        Accept: 'application/json',
      },
    });
    if (checkRes.ok) {
      const remaining: unknown = await checkRes.json().catch(() => null);
      if (Array.isArray(remaining) && remaining.length > 0) {
        throw new Error(
          'Falta permiso DELETE para la tabla gifts en Supabase. Ejecuta el SQL de supabase/gifts_delete_migration.sql en tu SQL Editor.'
        );
      }
    }
  }
}

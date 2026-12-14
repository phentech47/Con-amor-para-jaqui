import test from 'node:test';
import assert from 'node:assert/strict';
import {
  mapDedicatedSongsFromRows,
  mapGiftsFromRows,
  mapLetterStanzasFromRows,
  mapMemoriesFromRows,
  mergeSiteSectionsFromRows,
  normalizeSupabaseProjectUrl,
  resolveSafeMediaUrl,
} from './supabaseMappers';

const SAMPLE_PROJECT = 'https://example-project.supabase.co';

const BASE_SECTIONS = {
  intro: {
    kicker: 'Kicker base',
    recipient: 'Jaqui',
    headline: 'Título base',
    subcopy: 'Texto base',
    ctaLabel: 'Abrir',
    signatureLine: 'Firma base',
    heroImageUrl: './hero.jpg',
  },
  dayInvitation: {
    kicker: 'Invitación',
    title: 'Nuestro día',
    datePlaceholder: 'Fecha',
    placePlaceholder: 'Lugar',
    introText: 'Intro',
  },
  giftsIntro: {
    kicker: 'Tus sorpresas',
    title: 'Cada detalle pensado para ti',
    introText: 'Texto inicial base',
  },
  closing: {
    kicker: 'Cierre',
    headline: 'Cierre base',
    paragraphs: ['Párrafo base'],
    photoUrl: '',
    photoTitle: 'Foto',
    photoCaption: 'Pie',
    signature: 'Darien',
    ritualButton: 'Soltar',
    ritualSuccessNote: 'Listo',
    backgroundImageUrl: './bg.jpg',
  },
};

test('normalizeSupabaseProjectUrl accepts root and /rest/v1/ URLs and rejects insecure schemes', () => {
  assert.equal(
    normalizeSupabaseProjectUrl(`${SAMPLE_PROJECT}/rest/v1/`),
    SAMPLE_PROJECT
  );
  assert.equal(normalizeSupabaseProjectUrl(`${SAMPLE_PROJECT}/`), SAMPLE_PROJECT);
  assert.equal(normalizeSupabaseProjectUrl('http://insecure.example.com'), '');
  assert.equal(normalizeSupabaseProjectUrl('javascript:alert(1)'), '');
});

test('resolveSafeMediaUrl resolves Storage filenames, allows https/relative paths, and blocks unsafe schemes', () => {
  assert.equal(
    resolveSafeMediaUrl('recuerdo-1.jpg', SAMPLE_PROJECT),
    `${SAMPLE_PROJECT}/storage/v1/object/public/jaqui-media/recuerdo-1.jpg`
  );
  assert.equal(
    resolveSafeMediaUrl('fotos/cumple jaqui.jpg', SAMPLE_PROJECT),
    `${SAMPLE_PROJECT}/storage/v1/object/public/jaqui-media/fotos/cumple%20jaqui.jpg`
  );
  assert.equal(
    resolveSafeMediaUrl('https://cdn.example.com/photo.jpg', SAMPLE_PROJECT),
    'https://cdn.example.com/photo.jpg'
  );
  assert.equal(resolveSafeMediaUrl('./fotos/local.jpg', SAMPLE_PROJECT), './fotos/local.jpg');
  assert.equal(resolveSafeMediaUrl('javascript:alert(1)', SAMPLE_PROJECT), '');
  assert.equal(resolveSafeMediaUrl('data:text/html,<script>', SAMPLE_PROJECT), '');
  assert.equal(resolveSafeMediaUrl('../secret.txt', SAMPLE_PROJECT), '');
  assert.equal(
    resolveSafeMediaUrl(
      `portada/foto-1${SAMPLE_PROJECT}/storage/v1/object/public/jaqui-media/portada/foto-1.jpg`,
      SAMPLE_PROJECT
    ),
    ''
  );
});

test('validateMediaReference rejects malformed concatenated URLs instead of silently ignoring them', async () => {
  const { validateMediaReference } = await import('./supabaseMappers');
  const malformed = validateMediaReference(
    `portada/whatsapp-image-2026-1${SAMPLE_PROJECT}/storage/v1/object/public/jaqui-media/portada/foto.jpg`,
    SAMPLE_PROJECT
  );
  assert.equal(malformed.ok, false);

  const emptyAllowed = validateMediaReference('   ', SAMPLE_PROJECT);
  assert.deepEqual(emptyAllowed, { ok: true, storedValue: '', resolvedUrl: '' });

  const validPath = validateMediaReference('portada/foto.jpg', SAMPLE_PROJECT);
  assert.deepEqual(validPath, {
    ok: true,
    storedValue: 'portada/foto.jpg',
    resolvedUrl: `${SAMPLE_PROJECT}/storage/v1/object/public/jaqui-media/portada/foto.jpg`,
  });
});

test('mapLetterStanzasFromRows maps valid rows and falls back when empty', () => {
  const fallback = [
    {
      id: 'stanza-base',
      chapter: 'Parte 01',
      title: 'Base',
      paragraphs: ['Fallback'],
    },
  ];
  assert.equal(mapLetterStanzasFromRows([], fallback), fallback);

  const mapped = mapLetterStanzasFromRows(
    [
      {
        id: 'stanza-1',
        chapter: 'Parte 01',
        title: 'Desde Supabase',
        paragraphs: ['Primer párrafo real', 'Segundo párrafo real'],
        marginalia: 'Nota al pie',
      },
    ],
    fallback
  );

  assert.equal(mapped.length, 1);
  assert.equal(mapped[0].title, 'Desde Supabase');
  assert.deepEqual(mapped[0].paragraphs, ['Primer párrafo real', 'Segundo párrafo real']);
  assert.equal(mapped[0].marginalia, 'Nota al pie');
});

test('mapMemoriesFromRows resolves Supabase Storage paths cleanly', () => {
  const mapped = mapMemoriesFromRows(
    [
      {
        id: 'recuerdo-1',
        date_label: 'Octubre 2025',
        title: 'Nuestra tarde',
        image_url: 'recuerdo-1.jpg',
        caption: 'Foto favorita',
        full_story: 'Historia completa',
        location_label: 'Café',
      },
    ],
    SAMPLE_PROJECT,
    []
  );

  assert.equal(mapped.length, 1);
  assert.equal(
    mapped[0].imageUrl,
    `${SAMPLE_PROJECT}/storage/v1/object/public/jaqui-media/recuerdo-1.jpg`
  );
});

test('mapDedicatedSongsFromRows and mapGiftsFromRows sanitize enum fields and media URLs', () => {
  const songs = mapDedicatedSongsFromRows(
    [
      {
        id: 's1',
        title: 'Aprender a Quererte',
        artist: 'Morat',
        dedicated_by: 'Darien → Jaqui',
        moment_note: 'Nuestra canción',
        lyric_hint: 'Frase bonita',
      },
    ],
    []
  );
  assert.equal(songs[0].dedicatedBy, 'Darien → Jaqui');

  const gifts = mapGiftsFromRows(
    [
      {
        id: 'gift-1',
        order_label: '01 de 11',
        name: 'Globo de cantoya',
        short_copy: 'Con el sol',
        category_hint: 'Enredados',
        personal_reason: 'Porque te encanta',
        motif: 'invalid-motif',
        image_url: 'globo.jpg',
      },
    ],
    SAMPLE_PROJECT,
    []
  );
  assert.equal(gifts[0].motif, 'cantoya');
  assert.equal(
    gifts[0].imageUrl,
    `${SAMPLE_PROJECT}/storage/v1/object/public/jaqui-media/globo.jpg`
  );
});

test('mergeSiteSectionsFromRows updates intro, dayInvitation, and closing with Storage URLs', () => {
  const merged = mergeSiteSectionsFromRows(
    [
      {
        section_key: 'intro',
        title: 'Portada desde Supabase',
        image_url: 'portada.jpg',
      },
      {
        section_key: 'closing',
        title: 'Cierre personalizado',
        paragraphs: ['Texto final desde BD'],
        image_url: 'nosotros.jpg',
      },
    ],
    SAMPLE_PROJECT,
    BASE_SECTIONS
  );

  assert.equal(merged.intro.headline, 'Portada desde Supabase');
  assert.equal(
    merged.intro.heroImageUrl,
    `${SAMPLE_PROJECT}/storage/v1/object/public/jaqui-media/portada.jpg`
  );
  assert.equal(merged.closing.headline, 'Cierre personalizado');
  assert.equal(
    merged.closing.photoUrl,
    `${SAMPLE_PROJECT}/storage/v1/object/public/jaqui-media/nosotros.jpg`
  );
});

test('validateImageUploadFile enforces safe image MIME types and 8 MB max size', async () => {
  const { validateImageUploadFile, MAX_IMAGE_UPLOAD_BYTES } = await import('./supabaseMappers');
  assert.equal(
    validateImageUploadFile({ type: 'image/jpeg', size: 1024, name: 'foto.jpg' }).ok,
    true
  );
  assert.equal(
    validateImageUploadFile({ type: 'image/webp', size: MAX_IMAGE_UPLOAD_BYTES, name: 'ok.webp' }).ok,
    true
  );
  assert.equal(
    validateImageUploadFile({ type: 'image/svg+xml', size: 200, name: 'xss.svg' }).ok,
    false
  );
  assert.equal(
    validateImageUploadFile({ type: 'image/png', size: MAX_IMAGE_UPLOAD_BYTES + 1, name: 'big.png' }).ok,
    false
  );
});

test('buildSafeStorageObjectPath sanitizes folder and filename cleanly', async () => {
  const { buildSafeStorageObjectPath } = await import('./supabaseMappers');
  const path = buildSafeStorageObjectPath('../Recuerdos!', 'Foto Cumpleaños Jaqui!!.PNG', 'image/png', 123456);
  assert.equal(path, 'recuerdos/foto-cumpleanos-jaqui-123456.png');
  assert.equal(path.includes('..'), false);
});

test('parseParagraphsText and formatParagraphsText round-trip multi-paragraph letters', async () => {
  const { parseParagraphsText, formatParagraphsText } = await import('./supabaseMappers');
  const paragraphs = ['Primer párrafo con cariño.', 'Segundo párrafo para ti.'];
  const formatted = formatParagraphsText(paragraphs);
  assert.deepEqual(parseParagraphsText(formatted), paragraphs);
});

test('2-tap secret edit mode threshold triggers every 2 taps cleanly', async () => {
  const { advanceSecretResetTaps } = await import('./experienceState');
  const tap1 = advanceSecretResetTaps(0, 2);
  assert.deepEqual(tap1, { nextCount: 1, triggered: false });
  const tap2 = advanceSecretResetTaps(tap1.nextCount, 2);
  assert.deepEqual(tap2, { nextCount: 0, triggered: true });
  const tap3 = advanceSecretResetTaps(tap2.nextCount, 2);
  assert.deepEqual(tap3, { nextCount: 1, triggered: false });
  const tap4 = advanceSecretResetTaps(tap3.nextCount, 2);
  assert.deepEqual(tap4, { nextCount: 0, triggered: true });
});

test('validateAudioUploadFile enforces MP3 format and 20 MB max size', async () => {
  const {
    validateAudioUploadFile,
    buildSafeStorageObjectPath,
    MAX_AUDIO_UPLOAD_BYTES,
  } = await import('./supabaseMappers');

  assert.equal(
    validateAudioUploadFile({
      type: 'audio/mpeg',
      size: 4 * 1024 * 1024,
      name: 'Soñar Contigo.mp3',
    }).ok,
    true
  );
  assert.equal(
    validateAudioUploadFile({
      type: '',
      size: 1024,
      name: 'pista-favorita.mp3',
    }).ok,
    true
  );
  assert.equal(
    validateAudioUploadFile({
      type: 'audio/wav',
      size: 1024,
      name: 'clip.wav',
    }).ok,
    false
  );
  assert.equal(
    validateAudioUploadFile({
      type: 'audio/mpeg',
      size: MAX_AUDIO_UPLOAD_BYTES + 1,
      name: 'pesada.mp3',
    }).ok,
    false
  );

  const audioPath = buildSafeStorageObjectPath(
    'audio',
    'Soñar Contigo!!.mp3',
    'audio/mpeg',
    987654
  );
  assert.equal(audioPath, 'audio/sonar-contigo-987654.mp3');
});

test('mapDedicatedSongsFromRows and mapFavoriteArtistsFromRows resolve safe audio URLs', async () => {
  const { mapFavoriteArtistsFromRows } = await import('./supabaseMappers');
  const songs = mapDedicatedSongsFromRows(
    [
      {
        id: 'dedicada-1',
        title: 'Soñar contigo',
        artist: 'Zenet',
        dedicated_by: 'Darien → Jaqui',
        moment_note: 'Nota',
        lyric_hint: 'Frase',
        audio_url: 'audio/sonar-contigo.mp3',
      },
    ],
    [],
    SAMPLE_PROJECT
  );
  assert.equal(
    songs[0].audioUrl,
    `${SAMPLE_PROJECT}/storage/v1/object/public/jaqui-media/audio/sonar-contigo.mp3`
  );

  const baseArtists = [
    {
      id: 'artist-billie',
      artist: 'Billie Eilish',
      vibeLabel: 'Para bajar el ritmo',
      whyItFitsJaqui: 'Base note',
      editableSongHint: 'Hint',
    },
    {
      id: 'artist-morat',
      artist: 'Morat',
      vibeLabel: 'Para cantar contigo',
      whyItFitsJaqui: 'Morat base',
      editableSongHint: 'Hint',
    },
  ];

  const merged = mapFavoriteArtistsFromRows(
    [
      {
        id: 'artist-billie',
        song_title: 'Birds of a Feather',
        audio_url: 'audio/birds.mp3',
      },
    ],
    baseArtists,
    SAMPLE_PROJECT
  );

  assert.equal(merged.length, 2);
  assert.equal(merged[0].songTitle, 'Birds of a Feather');
  assert.equal(
    merged[0].audioUrl,
    `${SAMPLE_PROJECT}/storage/v1/object/public/jaqui-media/audio/birds.mp3`
  );
  assert.equal(merged[1].artist, 'Morat');
  assert.equal(merged[1].audioUrl, undefined);
});

test('mergeSiteSectionsFromRows supports gifts_intro and normalizes untouched legacy intro text', async () => {
  const { formatGiftOrderLabel } = await import('./supabaseMappers');

  const mergedLegacy = mergeSiteSectionsFromRows(
    [
      {
        section_key: 'intro',
        body: 'Quise reunir en un solo lugar un poquito de todo lo que me recuerda a ti, de las cosas que disfrutas y de algunos momentos que todavía nos esperan. No tienes que descubrirlo todo de una vez. Este pequeño espacio es tuyo; disfrútalo a tu ritmo.',
      },
      {
        section_key: 'gifts_intro',
        kicker: 'Sorpresas reales',
        title: 'Detalles para ti',
        body: 'Texto inicial editado por Darien.',
      },
    ],
    SAMPLE_PROJECT,
    {
      ...BASE_SECTIONS,
      intro: {
        ...BASE_SECTIONS.intro,
        subcopy:
          'Quise reunir en un solo lugar un poquito de todo lo que me recuerda a ti, de las cosas que disfrutas y de algunos momentos que hemos pasado juntos. No tienes que descubrirlo todo de una vez. Este pequeño espacio es tuyo; disfrútalo a tu ritmo.',
      },
    }
  );

  assert.equal(
    mergedLegacy.intro.subcopy.includes('algunos momentos que hemos pasado juntos'),
    true
  );
  assert.equal(mergedLegacy.giftsIntro.kicker, 'Sorpresas reales');
  assert.equal(mergedLegacy.giftsIntro.title, 'Detalles para ti');
  assert.equal(mergedLegacy.giftsIntro.introText, 'Texto inicial editado por Darien.');

  const mergedCustom = mergeSiteSectionsFromRows(
    [
      {
        section_key: 'intro',
        body: 'Un mensaje completamente nuevo de portada.',
      },
    ],
    SAMPLE_PROJECT,
    BASE_SECTIONS
  );
  assert.equal(mergedCustom.intro.subcopy, 'Un mensaje completamente nuevo de portada.');

  assert.equal(formatGiftOrderLabel(0, 12), '01 de 12');
  assert.equal(formatGiftOrderLabel(10, 10), '10 de 10');
});



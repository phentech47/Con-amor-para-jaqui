import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  ImagePlus,
  Music,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  DedicatedSongPreset,
  FavoriteArtistItem,
  GiftItem,
  LetterStanza,
  MemoryItem,
} from '../data/jaquiContent';
import { isDefaultMemorySlot } from '../utils/experienceState';
import {
  findMatchingDedicatedSongs,
  isDefaultDedicatedSongSlot,
  isDuplicateDedicatedSongTitle,
} from '../utils/turntableHelpers';
import {
  DEFAULT_APP_CONTENT,
  GIFT_MOTIF_OPTIONS,
  formatGiftOrderLabel,
  formatParagraphsText,
  getSupabaseConfig,
  parseParagraphsText,
  validateMediaReference,
  type AppContentData,
  type ClosingContentData,
  type DayInvitationData,
  type GiftsIntroData,
  type IntroContentData,
} from '../utils/supabaseContent';
import {
  deleteDedicatedSongFromSupabase,
  deleteGiftFromSupabase,
  deleteMemoryFromSupabase,
  saveClosingToSupabase,
  saveDayInvitationToSupabase,
  saveDedicatedSongToSupabase,
  saveFavoriteArtistToSupabase,
  saveGiftToSupabase,
  saveGiftsIntroToSupabase,
  saveIntroToSupabase,
  saveLetterStanzaToSupabase,
  saveMemoryToSupabase,
  uploadAudioToSupabaseStorage,
  uploadImageToSupabaseStorage,
} from '../utils/supabaseAdmin';
import { BottomSheet } from './BottomSheet';

export type ContentEditTarget =
  | { kind: 'intro'; data: IntroContentData }
  | { kind: 'stanza'; data: LetterStanza; sortOrder: number }
  | { kind: 'memory'; data: MemoryItem; sortOrder: number }
  | { kind: 'memory_create'; nextSortOrder: number }
  | { kind: 'artist'; data: FavoriteArtistItem; sortOrder: number }
  | { kind: 'song'; data: DedicatedSongPreset; sortOrder: number }
  | {
      kind: 'song_create';
      nextSortOrder: number;
      defaultArtist?: string;
      defaultTitle?: string;
    }
  | { kind: 'day_invitation'; data: DayInvitationData }
  | { kind: 'gifts_intro'; data: GiftsIntroData }
  | { kind: 'gift'; data: GiftItem; sortOrder: number }
  | { kind: 'gift_create'; nextSortOrder: number }
  | { kind: 'closing'; data: ClosingContentData };

interface ContentEditorModalProps {
  target: ContentEditTarget | null;
  onClose: () => void;
  onApplyUpdate: (updater: (prev: AppContentData) => AppContentData) => void;
  onNotify: (message: string) => void;
  existingDedicatedSongs?: DedicatedSongPreset[];
  onSwitchToExistingSong?: (song: DedicatedSongPreset) => void;
  onGiftDeleted?: (giftId: string) => void;
}

const INPUT_CLASS =
  'w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F5EFE6] border border-[#141312]/15 text-sm text-[#141312] placeholder:text-[#524B44]/60 focus:outline-2 focus:outline-[#1E324A]';
const TEXTAREA_CLASS =
  'w-full px-3.5 py-2.5 rounded-xl bg-[#F5EFE6] border border-[#141312]/15 text-sm text-[#141312] placeholder:text-[#524B44]/60 focus:outline-2 focus:outline-[#1E324A] leading-relaxed';
const LABEL_CLASS = 'block text-xs font-medium text-[#1E324A] mb-1';

function getModalHeader(target: ContentEditTarget | null): {
  title: string;
  subtitle: string;
} {
  if (!target) return { title: '', subtitle: '' };
  switch (target.kind) {
    case 'intro':
      return {
        title: 'Editar portada y foto',
        subtitle: 'Se guarda directo en Supabase (site_sections · intro)',
      };
    case 'stanza':
      return {
        title: `Editar parte 0${target.sortOrder} de la carta`,
        subtitle: 'Se guarda directo en Supabase (letter_stanzas)',
      };
    case 'memory':
      return {
        title: `Editar recuerdo ${String(target.sortOrder).padStart(2, '0')}`,
        subtitle: 'Sube una foto o edita el título y descripción (memories)',
      };
    case 'memory_create':
      return {
        title: 'Agregar nuevo recuerdo',
        subtitle: 'Sube una fotografía y guárdala en Nuestros momentos',
      };
    case 'artist':
      return {
        title: `Editar álbum · ${target.data.artist}`,
        subtitle: 'Sube una canción en MP3 y personaliza el disco (favorite_artists)',
      };
    case 'song':
      return {
        title: 'Editar canción dedicada',
        subtitle: 'Sube el MP3 y actualiza la dedicatoria (dedicated_songs)',
      };
    case 'song_create':
      return {
        title: 'Agregar canción dedicada',
        subtitle: 'Guarda la canción y su MP3 directo en Supabase',
      };
    case 'day_invitation':
      return {
        title: 'Editar invitación de Nuestro día',
        subtitle: 'Se guarda directo en Supabase (site_sections · day_invitation)',
      };
    case 'gifts_intro':
      return {
        title: 'Editar texto inicial de Tus sorpresas',
        subtitle: 'Se guarda directo en Supabase (site_sections · gifts_intro)',
      };
    case 'gift':
      return {
        title: `Editar sorpresa ${target.data.orderLabel}`,
        subtitle: 'Edita el texto, agrega una foto o elimínala (gifts)',
      };
    case 'gift_create':
      return {
        title: 'Agregar nueva sorpresa',
        subtitle: 'Guarda un regalo o detalle nuevo directo en Supabase (gifts)',
      };
    case 'closing':
      return {
        title: 'Editar carta final y foto juntos',
        subtitle: 'Se guarda directo en Supabase (site_sections · closing)',
      };
  }
}

export function ContentEditorModal({
  target,
  onClose,
  onApplyUpdate,
  onNotify,
  existingDedicatedSongs = [],
  onSwitchToExistingSong,
  onGiftDeleted,
}: ContentEditorModalProps) {
  const [fieldA, setFieldA] = useState('');
  const [fieldB, setFieldB] = useState('');
  const [fieldC, setFieldC] = useState('');
  const [fieldD, setFieldD] = useState('');
  const [fieldE, setFieldE] = useState('');
  const [fieldF, setFieldF] = useState('');
  const [fieldG, setFieldG] = useState('');
  const [fieldH, setFieldH] = useState('');
  const [imageValue, setImageValue] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [previewError, setPreviewError] = useState(false);
  const [manualUrlError, setManualUrlError] = useState<string | null>(null);
  const [uploadedStatus, setUploadedStatus] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [audioValue, setAudioValue] = useState('');
  const [audioPreviewUrl, setAudioPreviewUrl] = useState('');
  const [audioManualError, setAudioManualError] = useState<string | null>(null);
  const [uploadedAudioStatus, setUploadedAudioStatus] = useState<string | null>(null);
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!target) return;
    setErrorMsg(null);
    setManualUrlError(null);
    setUploadedStatus(null);
    setPreviewError(false);
    setAudioManualError(null);
    setUploadedAudioStatus(null);
    setSaving(false);
    setUploadingPhoto(false);
    setUploadingAudio(false);
    setConfirmDelete(false);
    setDeleting(false);

    switch (target.kind) {
      case 'intro':
        setFieldA(target.data.kicker);
        setFieldB(target.data.headline);
        setFieldC(target.data.subcopy);
        setFieldD(target.data.ctaLabel);
        setFieldE(target.data.signatureLine);
        setFieldF(target.data.recipient);
        setImageValue(
          target.data.heroImageUrl.startsWith('https://')
            ? target.data.heroImageUrl
            : ''
        );
        setPreviewUrl(target.data.heroImageUrl);
        setAudioValue('');
        setAudioPreviewUrl('');
        break;
      case 'stanza':
        setFieldA(target.data.chapter);
        setFieldB(target.data.title);
        setFieldC(formatParagraphsText(target.data.paragraphs));
        setFieldD(target.data.marginalia ?? '');
        setImageValue('');
        setPreviewUrl('');
        setAudioValue('');
        setAudioPreviewUrl('');
        break;
      case 'memory':
        setFieldA('');
        setFieldB('');
        setFieldC(target.data.title);
        setFieldD(target.data.caption || target.data.fullStory);
        setFieldE('');
        setImageValue(target.data.imageUrl);
        setPreviewUrl(target.data.imageUrl);
        setAudioValue('');
        setAudioPreviewUrl('');
        break;
      case 'memory_create': {
        setFieldA('');
        setFieldB('');
        setFieldC('');
        setFieldD('');
        setFieldE('');
        setImageValue('');
        setPreviewUrl('');
        setAudioValue('');
        setAudioPreviewUrl('');
        break;
      }
      case 'artist':
        setFieldA(target.data.artist);
        setFieldB(target.data.songTitle ?? '');
        setFieldC(target.data.vibeLabel);
        setFieldD(target.data.whyItFitsJaqui);
        setFieldE(target.data.editableSongHint);
        setImageValue('');
        setPreviewUrl('');
        setAudioValue(target.data.audioUrl ?? '');
        setAudioPreviewUrl(target.data.audioUrl ?? '');
        break;
      case 'song':
        setFieldA(target.data.title);
        setFieldB(target.data.artist);
        setFieldC(target.data.dedicatedBy);
        setFieldD(target.data.momentNote);
        setFieldE(target.data.lyricHint);
        setImageValue('');
        setPreviewUrl('');
        setAudioValue(target.data.audioUrl ?? '');
        setAudioPreviewUrl(target.data.audioUrl ?? '');
        break;
      case 'song_create':
        setFieldA(target.defaultTitle ?? '');
        setFieldB(target.defaultArtist ?? '');
        setFieldC('De los dos');
        setFieldD('');
        setFieldE('');
        setImageValue('');
        setPreviewUrl('');
        setAudioValue('');
        setAudioPreviewUrl('');
        break;
      case 'day_invitation':
        setFieldA(target.data.kicker);
        setFieldB(target.data.title);
        setFieldC(target.data.introText);
        setFieldD(target.data.datePlaceholder);
        setFieldE(target.data.placePlaceholder);
        setImageValue('');
        setPreviewUrl('');
        setAudioValue('');
        setAudioPreviewUrl('');
        break;
      case 'gifts_intro':
        setFieldA(target.data.kicker);
        setFieldB(target.data.title);
        setFieldC(target.data.introText);
        setImageValue('');
        setPreviewUrl('');
        setAudioValue('');
        setAudioPreviewUrl('');
        break;
      case 'gift':
        setFieldA(target.data.name);
        setFieldB(target.data.categoryHint);
        setFieldC(target.data.shortCopy);
        setFieldD(target.data.personalReason);
        setFieldE(target.data.motif);
        setImageValue(target.data.imageUrl ?? '');
        setPreviewUrl(target.data.imageUrl ?? '');
        setAudioValue('');
        setAudioPreviewUrl('');
        break;
      case 'gift_create':
        setFieldA('');
        setFieldB('');
        setFieldC('');
        setFieldD('');
        setFieldE('cantoya');
        setImageValue('');
        setPreviewUrl('');
        setAudioValue('');
        setAudioPreviewUrl('');
        break;
      case 'closing':
        setFieldA(target.data.kicker);
        setFieldB(target.data.headline);
        setFieldC(formatParagraphsText(target.data.paragraphs));
        setFieldD(target.data.photoTitle);
        setFieldE(target.data.photoCaption);
        setFieldF(target.data.signature);
        setFieldG(target.data.ritualButton);
        setFieldH(target.data.ritualSuccessNote);
        setImageValue(target.data.photoUrl);
        setPreviewUrl(target.data.photoUrl);
        setAudioValue('');
        setAudioPreviewUrl('');
        break;
    }
  }, [target]);

  const handlePhotoFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
    folder: string
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !target) return;

    setErrorMsg(null);
    setManualUrlError(null);
    setUploadedStatus(null);
    setPreviewError(false);
    setUploadingPhoto(true);
    try {
      const uploaded = await uploadImageToSupabaseStorage(file, folder);
      setImageValue(uploaded.objectPath);
      setPreviewUrl(uploaded.publicUrl);

      if (target.kind === 'intro') {
        const updatedIntro: IntroContentData = {
          kicker: fieldA.trim() || target.data.kicker,
          headline: fieldB.trim() || target.data.headline,
          subcopy: fieldC.trim() || target.data.subcopy,
          ctaLabel: fieldD.trim() || target.data.ctaLabel,
          signatureLine: fieldE.trim() || target.data.signatureLine,
          recipient: fieldF.trim() || target.data.recipient,
          heroImageUrl: uploaded.publicUrl,
        };
        await saveIntroToSupabase(updatedIntro, uploaded.objectPath);
        onApplyUpdate((prev) => ({
          ...prev,
          intro: { ...prev.intro, heroImageUrl: uploaded.publicUrl },
        }));
      } else if (target.kind === 'memory') {
        const updatedMemory: MemoryItem = {
          id: target.data.id,
          dateLabel: '',
          locationLabel: '',
          title: fieldC.trim() || target.data.title,
          caption: fieldD.trim(),
          fullStory: '',
          imageUrl: uploaded.publicUrl,
        };
        await saveMemoryToSupabase(
          updatedMemory,
          uploaded.objectPath,
          target.sortOrder
        );
        onApplyUpdate((prev) => ({
          ...prev,
          memories: prev.memories.map((item) =>
            item.id === updatedMemory.id
              ? { ...item, imageUrl: uploaded.publicUrl }
              : item
          ),
        }));
      } else if (target.kind === 'memory_create') {
        setUploadedStatus(
          'Foto lista · Completa el título si gustas y pulsa "Guardar recuerdo".'
        );
        onNotify('Foto subida · Pulsa "Guardar recuerdo" para agregarla');
        return;
      } else if (target.kind === 'gift') {
        const updatedGift: GiftItem = {
          ...target.data,
          name: fieldA.trim() || target.data.name,
          categoryHint: fieldB.trim() || target.data.categoryHint,
          shortCopy: fieldC.trim(),
          personalReason: fieldD.trim(),
          imageUrl: uploaded.publicUrl,
        };
        await saveGiftToSupabase(
          updatedGift,
          uploaded.objectPath,
          target.sortOrder
        );
        onApplyUpdate((prev) => ({
          ...prev,
          gifts: prev.gifts.map((item) =>
            item.id === updatedGift.id
              ? { ...item, imageUrl: uploaded.publicUrl }
              : item
          ),
        }));
      } else if (target.kind === 'gift_create') {
        setUploadedStatus(
          'Foto lista · Completa el nombre de la sorpresa y pulsa "Guardar sorpresa".'
        );
        onNotify('Foto subida · Pulsa "Guardar sorpresa" para agregarla');
        return;
      } else if (target.kind === 'closing') {
        const parsedParagraphs = parseParagraphsText(fieldC);
        const updatedClosing: ClosingContentData = {
          ...target.data,
          kicker: fieldA.trim() || target.data.kicker,
          headline: fieldB.trim() || target.data.headline,
          paragraphs:
            parsedParagraphs.length > 0 ? parsedParagraphs : target.data.paragraphs,
          photoTitle: fieldD.trim() || target.data.photoTitle,
          photoCaption: fieldE.trim() || target.data.photoCaption,
          signature: fieldF.trim() || target.data.signature,
          ritualButton: fieldG.trim() || target.data.ritualButton,
          ritualSuccessNote: fieldH.trim() || target.data.ritualSuccessNote,
          photoUrl: uploaded.publicUrl,
        };
        await saveClosingToSupabase(updatedClosing, uploaded.objectPath);
        onApplyUpdate((prev) => ({
          ...prev,
          closing: { ...prev.closing, photoUrl: uploaded.publicUrl },
        }));
      }

      setUploadedStatus('Foto subida y aplicada correctamente en Supabase.');
      onNotify('Foto subida y aplicada en tu portada');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'No se pudo subir la fotografía.'
      );
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleImageTextChange = (rawVal: string) => {
    setImageValue(rawVal);
    setPreviewError(false);
    setUploadedStatus(null);
    const config = getSupabaseConfig();
    const result = validateMediaReference(rawVal, config?.projectUrl ?? '');
    if (result.ok === false) {
      setManualUrlError(result.error);
      setPreviewUrl('');
      return;
    }
    setManualUrlError(null);
    setPreviewUrl(result.resolvedUrl);
  };

  const handleClearImage = () => {
    setImageValue('');
    setPreviewUrl('');
    setPreviewError(false);
    setManualUrlError(null);
    setUploadedStatus(null);
  };

  const handleAudioFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !target) return;

    setErrorMsg(null);
    setAudioManualError(null);
    setUploadedAudioStatus(null);
    setUploadingAudio(true);
    try {
      const uploaded = await uploadAudioToSupabaseStorage(file, 'audio');
      setAudioValue(uploaded.objectPath);
      setAudioPreviewUrl(uploaded.publicUrl);

      if (target.kind === 'artist') {
        const updatedArtist: FavoriteArtistItem = {
          id: target.data.id,
          artist: fieldA.trim() || target.data.artist,
          vibeLabel: fieldC.trim() || target.data.vibeLabel,
          whyItFitsJaqui: fieldD.trim() || target.data.whyItFitsJaqui,
          editableSongHint: fieldE.trim() || target.data.editableSongHint,
          songTitle: fieldB.trim() || target.data.songTitle,
          audioUrl: uploaded.publicUrl,
        };
        await saveFavoriteArtistToSupabase(
          updatedArtist,
          uploaded.objectPath,
          target.sortOrder
        );
        onApplyUpdate((prev) => ({
          ...prev,
          favoriteArtists: prev.favoriteArtists.map((item) =>
            item.id === updatedArtist.id ? updatedArtist : item
          ),
        }));
        setUploadedAudioStatus('Audio MP3 subido y guardado en Supabase.');
        onNotify(`MP3 listo para ${updatedArtist.artist}`);
      } else if (target.kind === 'song') {
        const dedicatedBy = (
          fieldC === 'Darien → Jaqui' ||
          fieldC === 'Jaqui → Darien' ||
          fieldC === 'De los dos'
            ? fieldC
            : 'De los dos'
        ) as DedicatedSongPreset['dedicatedBy'];
        const updatedSong: DedicatedSongPreset = {
          id: target.data.id,
          title: fieldA.trim() || target.data.title,
          artist: fieldB.trim() || target.data.artist,
          dedicatedBy,
          momentNote: fieldD.trim(),
          lyricHint: fieldE.trim(),
          audioUrl: uploaded.publicUrl,
        };
        await saveDedicatedSongToSupabase(
          updatedSong,
          target.sortOrder,
          uploaded.objectPath
        );
        onApplyUpdate((prev) => ({
          ...prev,
          dedicatedSongs: prev.dedicatedSongs.map((item) =>
            item.id === updatedSong.id ? updatedSong : item
          ),
        }));
        setUploadedAudioStatus('Audio MP3 subido y guardado en Supabase.');
        onNotify(`MP3 listo para ${updatedSong.title}`);
      } else if (target.kind === 'song_create') {
        setUploadedAudioStatus(
          'MP3 subido · Completa el título y pulsa "Guardar canción".'
        );
        onNotify('MP3 listo · Pulsa "Guardar canción"');
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'No se pudo subir el archivo MP3.'
      );
    } finally {
      setUploadingAudio(false);
    }
  };

  const handleAudioTextChange = (rawVal: string) => {
    setAudioValue(rawVal);
    setUploadedAudioStatus(null);
    const config = getSupabaseConfig();
    const result = validateMediaReference(rawVal, config?.projectUrl ?? '');
    if (result.ok === false) {
      setAudioManualError(result.error);
      setAudioPreviewUrl('');
      return;
    }
    setAudioManualError(null);
    setAudioPreviewUrl(result.resolvedUrl);
  };

  const handleClearAudio = () => {
    setAudioValue('');
    setAudioPreviewUrl('');
    setAudioManualError(null);
    setUploadedAudioStatus(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!target) return;

    setErrorMsg(null);
    setSaving(true);
    const config = getSupabaseConfig();
    const projectUrl = config?.projectUrl ?? '';

    try {
      if (target.kind === 'intro') {
        const mediaCheck = validateMediaReference(imageValue, projectUrl);
        if (mediaCheck.ok === false) {
          setManualUrlError(mediaCheck.error);
          throw new Error(mediaCheck.error);
        }
        const resolvedImg =
          mediaCheck.resolvedUrl || DEFAULT_APP_CONTENT.intro.heroImageUrl;
        const updated: IntroContentData = {
          kicker: fieldA.trim() || target.data.kicker,
          headline: fieldB.trim() || target.data.headline,
          subcopy: fieldC.trim() || target.data.subcopy,
          ctaLabel: fieldD.trim() || target.data.ctaLabel,
          signatureLine: fieldE.trim() || target.data.signatureLine,
          recipient: fieldF.trim() || target.data.recipient,
          heroImageUrl: resolvedImg,
        };
        await saveIntroToSupabase(updated, mediaCheck.storedValue);
        onApplyUpdate((prev) => ({ ...prev, intro: updated }));
      } else if (target.kind === 'stanza') {
        const parsedParagraphs = parseParagraphsText(fieldC);
        if (parsedParagraphs.length === 0) {
          throw new Error('Escribe al menos un párrafo para esta parte de la carta.');
        }
        const updated: LetterStanza = {
          id: target.data.id,
          chapter: fieldA.trim() || target.data.chapter,
          title: fieldB.trim() || target.data.title,
          paragraphs: parsedParagraphs,
          ...(fieldD.trim() ? { marginalia: fieldD.trim() } : {}),
        };
        await saveLetterStanzaToSupabase(updated, target.sortOrder);
        onApplyUpdate((prev) => ({
          ...prev,
          letterStanzas: prev.letterStanzas.map((item) =>
            item.id === updated.id ? updated : item
          ),
        }));
      } else if (target.kind === 'memory') {
        const mediaCheck = validateMediaReference(imageValue, projectUrl);
        if (mediaCheck.ok === false) {
          setManualUrlError(mediaCheck.error);
          throw new Error(mediaCheck.error);
        }
        const updated: MemoryItem = {
          id: target.data.id,
          dateLabel: '',
          locationLabel: '',
          title: fieldC.trim() || target.data.title,
          caption: fieldD.trim(),
          fullStory: '',
          imageUrl: mediaCheck.resolvedUrl,
        };
        await saveMemoryToSupabase(
          updated,
          mediaCheck.storedValue,
          target.sortOrder
        );
        onApplyUpdate((prev) => ({
          ...prev,
          memories: prev.memories.map((item) =>
            item.id === updated.id ? updated : item
          ),
        }));
      } else if (target.kind === 'memory_create') {
        const mediaCheck = validateMediaReference(imageValue, projectUrl);
        if (mediaCheck.ok === false) {
          setManualUrlError(mediaCheck.error);
          throw new Error(mediaCheck.error);
        }
        const rawTitle = fieldC.trim();
        if (!mediaCheck.resolvedUrl && !rawTitle) {
          throw new Error('Sube una fotografía o escribe un título para el recuerdo.');
        }
        const orderLabel = String(target.nextSortOrder).padStart(2, '0');
        const created: MemoryItem = {
          id: `recuerdo-${Date.now()}`,
          dateLabel: '',
          locationLabel: '',
          title: rawTitle || `Momento ${orderLabel} contigo`,
          caption: fieldD.trim(),
          fullStory: '',
          imageUrl: mediaCheck.resolvedUrl,
        };
        await saveMemoryToSupabase(
          created,
          mediaCheck.storedValue,
          target.nextSortOrder
        );
        onApplyUpdate((prev) => ({
          ...prev,
          memories: [...prev.memories, created],
        }));
        onNotify('Nuevo recuerdo guardado en Supabase');
        onClose();
        return;
      } else if (target.kind === 'artist') {
        const audioCheck = validateMediaReference(audioValue, projectUrl);
        if (audioCheck.ok === false) {
          setAudioManualError(audioCheck.error);
          throw new Error(audioCheck.error);
        }
        const songTitle = fieldB.trim();
        const updated: FavoriteArtistItem = {
          id: target.data.id,
          artist: fieldA.trim() || target.data.artist,
          vibeLabel: fieldC.trim() || target.data.vibeLabel,
          whyItFitsJaqui: fieldD.trim() || target.data.whyItFitsJaqui,
          editableSongHint: fieldE.trim() || target.data.editableSongHint,
          ...(songTitle ? { songTitle } : {}),
          ...(audioCheck.resolvedUrl ? { audioUrl: audioCheck.resolvedUrl } : {}),
        };
        await saveFavoriteArtistToSupabase(
          updated,
          audioCheck.storedValue,
          target.sortOrder
        );
        onApplyUpdate((prev) => ({
          ...prev,
          favoriteArtists: prev.favoriteArtists.map((item) =>
            item.id === updated.id ? updated : item
          ),
        }));
      } else if (target.kind === 'song') {
        const nextTitle = fieldA.trim() || target.data.title;
        const songMatch = findMatchingDedicatedSongs(
          nextTitle,
          existingDedicatedSongs,
          target.data.id
        );
        if (songMatch.exactMatch) {
          throw new Error(
            `Ya existe otra canción subida con el título «${songMatch.exactMatch.title}».`
          );
        }
        const audioCheck = validateMediaReference(audioValue, projectUrl);
        if (audioCheck.ok === false) {
          setAudioManualError(audioCheck.error);
          throw new Error(audioCheck.error);
        }
        const dedicatedBy = (
          fieldC === 'Darien → Jaqui' ||
          fieldC === 'Jaqui → Darien' ||
          fieldC === 'De los dos'
            ? fieldC
            : 'De los dos'
        ) as DedicatedSongPreset['dedicatedBy'];
        const updated: DedicatedSongPreset = {
          id: target.data.id,
          title: nextTitle,
          artist: fieldB.trim() || target.data.artist,
          dedicatedBy,
          momentNote: fieldD.trim(),
          lyricHint: fieldE.trim(),
          ...(audioCheck.resolvedUrl ? { audioUrl: audioCheck.resolvedUrl } : {}),
        };
        await saveDedicatedSongToSupabase(
          updated,
          target.sortOrder,
          audioCheck.storedValue
        );
        onApplyUpdate((prev) => ({
          ...prev,
          dedicatedSongs: prev.dedicatedSongs.map((item) =>
            item.id === updated.id ? updated : item
          ),
        }));
      } else if (target.kind === 'song_create') {
        const rawTitle = fieldA.trim();
        if (!rawTitle) {
          throw new Error('Escribe el nombre de la canción para guardarla.');
        }
        if (isDuplicateDedicatedSongTitle(rawTitle, existingDedicatedSongs)) {
          const match = findMatchingDedicatedSongs(
            rawTitle,
            existingDedicatedSongs
          ).exactMatch;
          throw new Error(
            `«${match?.title ?? rawTitle}» ya está subida en Canciones que nos hemos dedicado. Ábrela desde la lista para no volver a subirla.`
          );
        }
        const audioCheck = validateMediaReference(audioValue, projectUrl);
        if (audioCheck.ok === false) {
          setAudioManualError(audioCheck.error);
          throw new Error(audioCheck.error);
        }
        const dedicatedBy = (
          fieldC === 'Darien → Jaqui' ||
          fieldC === 'Jaqui → Darien' ||
          fieldC === 'De los dos'
            ? fieldC
            : 'De los dos'
        ) as DedicatedSongPreset['dedicatedBy'];
        const created: DedicatedSongPreset = {
          id: `dedicada-${Date.now()}`,
          title: rawTitle,
          artist: fieldB.trim() || 'Nuestra lista',
          dedicatedBy,
          momentNote:
            fieldD.trim() ||
            'Una canción especial guardada para escuchar juntos.',
          lyricHint:
            fieldE.trim() || 'Guardada en nuestra banda sonora.',
          ...(audioCheck.resolvedUrl ? { audioUrl: audioCheck.resolvedUrl } : {}),
        };
        await saveDedicatedSongToSupabase(
          created,
          target.nextSortOrder,
          audioCheck.storedValue
        );
        onApplyUpdate((prev) => ({
          ...prev,
          dedicatedSongs: [...prev.dedicatedSongs, created],
        }));
        onNotify('Canción guardada en Supabase');
        onClose();
        return;
      } else if (target.kind === 'day_invitation') {
        const updated: DayInvitationData = {
          kicker: fieldA.trim() || target.data.kicker,
          title: fieldB.trim() || target.data.title,
          introText: fieldC.trim() || target.data.introText,
          datePlaceholder: fieldD.trim() || target.data.datePlaceholder,
          placePlaceholder: fieldE.trim() || target.data.placePlaceholder,
        };
        await saveDayInvitationToSupabase(updated);
        onApplyUpdate((prev) => ({ ...prev, dayInvitation: updated }));
      } else if (target.kind === 'gifts_intro') {
        const nextTitle = fieldB.trim();
        const nextIntro = fieldC.trim();
        if (!nextTitle || !nextIntro) {
          throw new Error('Escribe el título y el texto inicial para Tus sorpresas.');
        }
        const updated: GiftsIntroData = {
          kicker: fieldA.trim() || target.data.kicker,
          title: nextTitle,
          introText: nextIntro,
        };
        await saveGiftsIntroToSupabase(updated);
        onApplyUpdate((prev) => ({ ...prev, giftsIntro: updated }));
      } else if (target.kind === 'gift') {
        const mediaCheck = validateMediaReference(imageValue, projectUrl);
        if (mediaCheck.ok === false) {
          setManualUrlError(mediaCheck.error);
          throw new Error(mediaCheck.error);
        }
        const selectedMotif = (
          GIFT_MOTIF_OPTIONS.some((m) => m.value === fieldE)
            ? fieldE
            : target.data.motif
        ) as GiftItem['motif'];
        const updated: GiftItem = {
          ...target.data,
          name: fieldA.trim() || target.data.name,
          categoryHint: fieldB.trim() || target.data.categoryHint,
          shortCopy: fieldC.trim(),
          personalReason: fieldD.trim(),
          motif: selectedMotif,
          ...(mediaCheck.resolvedUrl
            ? { imageUrl: mediaCheck.resolvedUrl }
            : { imageUrl: undefined }),
        };
        await saveGiftToSupabase(updated, mediaCheck.storedValue, target.sortOrder);
        onApplyUpdate((prev) => ({
          ...prev,
          gifts: prev.gifts.map((item) =>
            item.id === updated.id ? updated : item
          ),
        }));
      } else if (target.kind === 'gift_create') {
        const rawName = fieldA.trim();
        if (!rawName) {
          throw new Error('Escribe el nombre de la sorpresa para guardarla.');
        }
        const mediaCheck = validateMediaReference(imageValue, projectUrl);
        if (mediaCheck.ok === false) {
          setManualUrlError(mediaCheck.error);
          throw new Error(mediaCheck.error);
        }
        const selectedMotif = (
          GIFT_MOTIF_OPTIONS.some((m) => m.value === fieldE) ? fieldE : 'cantoya'
        ) as GiftItem['motif'];
        const created: GiftItem = {
          id: `gift-${Date.now()}`,
          orderLabel: formatGiftOrderLabel(
            Math.max(0, target.nextSortOrder - 1),
            Math.max(1, target.nextSortOrder)
          ),
          name: rawName,
          categoryHint: fieldB.trim() || 'Sorpresa especial',
          shortCopy:
            fieldC.trim() || 'Un detalle preparado especialmente para ti.',
          personalReason:
            fieldD.trim() ||
            'Elegí esta sorpresa pensando en ti y en hacerte sonreír hoy.',
          motif: selectedMotif,
          ...(mediaCheck.resolvedUrl ? { imageUrl: mediaCheck.resolvedUrl } : {}),
        };
        await saveGiftToSupabase(
          created,
          mediaCheck.storedValue,
          target.nextSortOrder
        );
        onApplyUpdate((prev) => ({
          ...prev,
          gifts: [...prev.gifts, created],
        }));
        onNotify('Nueva sorpresa guardada en Supabase');
        onClose();
        return;
      } else if (target.kind === 'closing') {
        const parsedParagraphs = parseParagraphsText(fieldC);
        const mediaCheck = validateMediaReference(imageValue, projectUrl);
        if (mediaCheck.ok === false) {
          setManualUrlError(mediaCheck.error);
          throw new Error(mediaCheck.error);
        }
        const updated: ClosingContentData = {
          ...target.data,
          kicker: fieldA.trim() || target.data.kicker,
          headline: fieldB.trim() || target.data.headline,
          paragraphs:
            parsedParagraphs.length > 0 ? parsedParagraphs : target.data.paragraphs,
          photoTitle: fieldD.trim() || target.data.photoTitle,
          photoCaption: fieldE.trim() || target.data.photoCaption,
          signature: fieldF.trim() || target.data.signature,
          ritualButton: fieldG.trim() || target.data.ritualButton,
          ritualSuccessNote: fieldH.trim() || target.data.ritualSuccessNote,
          photoUrl: mediaCheck.resolvedUrl,
        };
        await saveClosingToSupabase(updated, mediaCheck.storedValue);
        onApplyUpdate((prev) => ({ ...prev, closing: updated }));
      }

      onNotify('Cambios guardados en Supabase');
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'No se pudieron guardar los cambios.'
      );
    } finally {
      setSaving(false);
    }
  };

  const { title, subtitle } = getModalHeader(target);

  const isSongTarget = target?.kind === 'song' || target?.kind === 'song_create';
  const songMatchAnalysis = isSongTarget
    ? findMatchingDedicatedSongs(
        fieldA,
        existingDedicatedSongs,
        target.kind === 'song' ? target.data.id : undefined
      )
    : { exactMatch: null, partialMatches: [] };
  const duplicateSongConflict = songMatchAnalysis.exactMatch;

  const renderPhotoUploadControl = (folder: string, label: string) => (
    <div className="space-y-3 rounded-2xl bg-[#EFE6D8]/70 border border-[#141312]/10 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#1E324A] inline-flex items-center gap-1.5">
          <ImagePlus className="w-4 h-4 text-[#C95232]" />
          <span>{label}</span>
        </span>
        <div className="flex items-center gap-2">
          {imageValue && (
            <button
              type="button"
              onClick={handleClearImage}
              className="text-xs font-medium text-[#524B44] hover:text-[#B91C1C] px-2 py-1 rounded-lg transition-colors"
            >
              Quitar foto
            </button>
          )}
          <label className="btn-tactile btn-twilight cursor-pointer min-h-[38px] px-4 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5">
            <Upload className="w-3.5 h-3.5" />
            <span>
              {uploadingPhoto ? 'Subiendo...' : previewUrl ? 'Cambiar foto' : 'Subir foto'}
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              disabled={uploadingPhoto}
              data-testid="editor-photo-file-input"
              onChange={(e) => handlePhotoFileChange(e, folder)}
              className="sr-only"
            />
          </label>
        </div>
      </div>

      {uploadedStatus && (
        <p
          role="status"
          className="rounded-xl bg-[#1E324A]/8 border border-[#1E324A]/15 px-3 py-2 text-xs font-medium text-[#1E324A]"
        >
          {uploadedStatus}
        </p>
      )}

      {previewUrl && !previewError && (
        <div className="relative h-48 w-full max-w-xs rounded-xl overflow-hidden border border-[#141312]/12 bg-[#16263A] flex items-center justify-center">
          <img
            src={previewUrl}
            alt="Vista previa de fotografía"
            referrerPolicy="no-referrer"
            onError={() => setPreviewError(true)}
            className="w-full h-full object-contain"
          />
        </div>
      )}

      {previewUrl && previewError && (
        <p
          role="alert"
          className="rounded-xl bg-[#B91C1C]/10 border border-[#B91C1C]/25 px-3 py-2 text-xs text-[#991B1B]"
        >
          No se pudo mostrar esta imagen desde el enlace actual. Sube una foto nueva con el botón de arriba.
        </p>
      )}

      <details
        open={Boolean(manualUrlError) || undefined}
        className="pt-1 text-xs text-[#524B44]"
      >
        <summary className="cursor-pointer select-none font-medium text-[#1E324A]/80 hover:text-[#1E324A]">
          ¿Prefieres pegar una URL https:// o ruta manual?
        </summary>
        <div className="mt-2.5 space-y-1.5">
          <label htmlFor="editor-image-url" className={LABEL_CLASS}>
            Nombre en Supabase Storage (`jaqui-media`) o URL https://
          </label>
          <input
            id="editor-image-url"
            type="text"
            value={imageValue}
            onChange={(e) => handleImageTextChange(e.target.value)}
            placeholder="Ej. portada/mi-foto.jpg o https://..."
            className={INPUT_CLASS}
          />
          {manualUrlError && (
            <p className="text-xs font-medium text-[#B91C1C]" role="alert">
              {manualUrlError}
            </p>
          )}
        </div>
      </details>
    </div>
  );

  const renderAudioUploadControl = (
    label: string,
    blockedReason?: string | null
  ) => {
    const isBlocked = Boolean(blockedReason);
    return (
      <div className="space-y-3 rounded-2xl bg-[#EFE6D8]/70 border border-[#141312]/10 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#1E324A] inline-flex items-center gap-1.5">
            <Music className="w-4 h-4 text-[#C95232]" />
            <span>{label}</span>
          </span>
          <div className="flex items-center gap-2">
            {audioValue && !isBlocked && (
              <button
                type="button"
                onClick={handleClearAudio}
                className="text-xs font-medium text-[#524B44] hover:text-[#B91C1C] px-2 py-1 rounded-lg transition-colors"
              >
                Quitar MP3
              </button>
            )}
            <label
              aria-disabled={isBlocked}
              className={`btn-tactile btn-twilight min-h-[38px] px-4 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 ${
                isBlocked
                  ? 'opacity-45 cursor-not-allowed pointer-events-none'
                  : 'cursor-pointer'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>
                {uploadingAudio
                  ? 'Subiendo...'
                  : audioPreviewUrl
                    ? 'Cambiar MP3'
                    : 'Subir MP3'}
              </span>
              <input
                type="file"
                accept=".mp3,audio/mpeg,audio/mp3"
                disabled={uploadingAudio || isBlocked}
                data-testid="editor-audio-file-input"
                onChange={handleAudioFileChange}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        {blockedReason && (
          <p
            role="status"
            className="rounded-xl bg-[#B91C1C]/8 border border-[#B91C1C]/20 px-3 py-2 text-xs font-medium text-[#991B1B]"
          >
            {blockedReason}
          </p>
        )}

        {uploadedAudioStatus && (
          <p
            role="status"
            className="rounded-xl bg-[#1E324A]/8 border border-[#1E324A]/15 px-3 py-2 text-xs font-medium text-[#1E324A]"
          >
            {uploadedAudioStatus}
          </p>
        )}

        {audioPreviewUrl && (
          <div className="rounded-xl bg-[#16263A] p-3">
            <audio
              controls
              preload="metadata"
              src={audioPreviewUrl}
              className="w-full h-9"
            />
          </div>
        )}

        <details
          open={Boolean(audioManualError) || undefined}
          className="pt-1 text-xs text-[#524B44]"
        >
          <summary className="cursor-pointer select-none font-medium text-[#1E324A]/80 hover:text-[#1E324A]">
            ¿Prefieres pegar una URL https:// o ruta de MP3?
          </summary>
          <div className="mt-2.5 space-y-1.5">
            <label htmlFor="editor-audio-url" className={LABEL_CLASS}>
              Nombre en Supabase Storage (`audio/...`) o URL https://
            </label>
            <input
              id="editor-audio-url"
              type="text"
              disabled={isBlocked}
              value={audioValue}
              onChange={(e) => handleAudioTextChange(e.target.value)}
              placeholder="Ej. audio/mi-cancion.mp3 o https://..."
              className={`${INPUT_CLASS} disabled:opacity-50`}
            />
            {audioManualError && (
              <p className="text-xs font-medium text-[#B91C1C]" role="alert">
                {audioManualError}
              </p>
            )}
          </div>
        </details>
      </div>
    );
  };

  return (
    <BottomSheet
      open={Boolean(target)}
      onClose={onClose}
      title={title}
      subtitle={subtitle}
    >
      <form onSubmit={handleSave} className="space-y-4">
        {errorMsg && (
          <p
            role="alert"
            className="rounded-xl bg-[#B91C1C]/10 border border-[#B91C1C]/25 px-3.5 py-2.5 text-xs font-medium text-[#991B1B]"
          >
            {errorMsg}
          </p>
        )}

        {target?.kind === 'intro' && (
          <>
            {renderPhotoUploadControl('portada', 'Fotografía de portada')}
            <div>
              <label htmlFor="ed-intro-kicker" className={LABEL_CLASS}>
                Encabezado superior
              </label>
              <input
                id="ed-intro-kicker"
                type="text"
                value={fieldA}
                onChange={(e) => setFieldA(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="ed-intro-headline" className={LABEL_CLASS}>
                Título principal de portada
              </label>
              <input
                id="ed-intro-headline"
                type="text"
                required
                value={fieldB}
                onChange={(e) => setFieldB(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="ed-intro-subcopy" className={LABEL_CLASS}>
                Mensaje de bienvenida
              </label>
              <textarea
                id="ed-intro-subcopy"
                rows={4}
                value={fieldC}
                onChange={(e) => setFieldC(e.target.value)}
                className={TEXTAREA_CLASS}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="ed-intro-cta" className={LABEL_CLASS}>
                  Texto del botón
                </label>
                <input
                  id="ed-intro-cta"
                  type="text"
                  value={fieldD}
                  onChange={(e) => setFieldD(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label htmlFor="ed-intro-caption" className={LABEL_CLASS}>
                  Pie de la foto de portada
                </label>
                <input
                  id="ed-intro-caption"
                  type="text"
                  value={fieldE}
                  onChange={(e) => setFieldE(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          </>
        )}

        {target?.kind === 'stanza' && (
          <>
            <div>
              <label htmlFor="ed-stanza-chapter" className={LABEL_CLASS}>
                Subtítulo de parte
              </label>
              <input
                id="ed-stanza-chapter"
                type="text"
                value={fieldA}
                onChange={(e) => setFieldA(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="ed-stanza-title" className={LABEL_CLASS}>
                Título de esta parte
              </label>
              <input
                id="ed-stanza-title"
                type="text"
                required
                value={fieldB}
                onChange={(e) => setFieldB(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="ed-stanza-paragraphs" className={LABEL_CLASS}>
                Párrafos de la carta (deja una línea en blanco para separar párrafos)
              </label>
              <textarea
                id="ed-stanza-paragraphs"
                rows={7}
                required
                value={fieldC}
                onChange={(e) => setFieldC(e.target.value)}
                className={TEXTAREA_CLASS}
              />
            </div>
            <div>
              <label htmlFor="ed-stanza-marginalia" className={LABEL_CLASS}>
                Nota al pie / firma (opcional)
              </label>
              <textarea
                id="ed-stanza-marginalia"
                rows={2}
                value={fieldD}
                onChange={(e) => setFieldD(e.target.value)}
                className={TEXTAREA_CLASS}
              />
            </div>
          </>
        )}

        {(target?.kind === 'memory' || target?.kind === 'memory_create') && (
          <>
            {renderPhotoUploadControl('recuerdos', 'Fotografía del recuerdo')}
            <div>
              <label htmlFor="ed-mem-title" className={LABEL_CLASS}>
                {target.kind === 'memory_create'
                  ? 'Título del recuerdo (opcional si subes foto)'
                  : 'Título del recuerdo'}
              </label>
              <input
                id="ed-mem-title"
                type="text"
                required={target.kind === 'memory'}
                value={fieldC}
                onChange={(e) => setFieldC(e.target.value)}
                placeholder="Ej. Nuestra tarde favorita juntos"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="ed-mem-caption" className={LABEL_CLASS}>
                Descripción
              </label>
              <textarea
                id="ed-mem-caption"
                rows={3}
                value={fieldD}
                onChange={(e) => setFieldD(e.target.value)}
                placeholder="Escribe una breve descripción de este recuerdo..."
                className={TEXTAREA_CLASS}
              />
            </div>

            {target.kind === 'memory' && !isDefaultMemorySlot(target.data.id) && (
              <div className="pt-1 border-t border-[#141312]/10">
                {!confirmDelete ? (
                  <button
                    type="button"
                    data-testid="delete-memory-prompt"
                    onClick={() => setConfirmDelete(true)}
                    className="btn-tactile btn-rose-outline min-h-[40px] px-4 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Eliminar este recuerdo</span>
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2 rounded-xl bg-[#B91C1C]/8 border border-[#B91C1C]/20 p-3">
                    <span className="text-xs font-medium text-[#991B1B] mr-auto">
                      ¿Seguro que quieres quitar este recuerdo?
                    </span>
                    <button
                      type="button"
                      disabled={deleting}
                      data-testid="delete-memory-confirm"
                      onClick={async () => {
                        setErrorMsg(null);
                        setDeleting(true);
                        try {
                          await deleteMemoryFromSupabase(target.data.id);
                          onApplyUpdate((prev) => ({
                            ...prev,
                            memories: prev.memories.filter(
                              (item) => item.id !== target.data.id
                            ),
                          }));
                          onNotify('Recuerdo eliminado de Nuestros momentos');
                          onClose();
                        } catch (err) {
                          setErrorMsg(
                            err instanceof Error
                              ? err.message
                              : 'No se pudo eliminar el recuerdo.'
                          );
                        } finally {
                          setDeleting(false);
                        }
                      }}
                      className="btn-tactile btn-wax min-h-[36px] px-3.5 py-1 text-xs font-semibold"
                    >
                      {deleting ? 'Eliminando...' : 'Sí, eliminar'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="btn-tactile btn-linen min-h-[36px] px-3.5 py-1 text-xs font-medium"
                    >
                      Cancelar
                    </button>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {target?.kind === 'artist' && (
          <>
            {renderAudioUploadControl('Canción en MP3 para el tocadiscos')}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="ed-artist-name" className={LABEL_CLASS}>
                  Artista
                </label>
                <input
                  id="ed-artist-name"
                  type="text"
                  required
                  value={fieldA}
                  onChange={(e) => setFieldA(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label htmlFor="ed-artist-song-title" className={LABEL_CLASS}>
                  Título de la canción que suena
                </label>
                <input
                  id="ed-artist-song-title"
                  type="text"
                  value={fieldB}
                  onChange={(e) => setFieldB(e.target.value)}
                  placeholder="Ej. Birds of a Feather"
                  className={INPUT_CLASS}
                />
              </div>
            </div>
            <div>
              <label htmlFor="ed-artist-vibe" className={LABEL_CLASS}>
                Etiqueta corta de portada
              </label>
              <input
                id="ed-artist-vibe"
                type="text"
                value={fieldC}
                onChange={(e) => setFieldC(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="ed-artist-why" className={LABEL_CLASS}>
                Nota personal al abrir el disco
              </label>
              <textarea
                id="ed-artist-why"
                rows={3}
                value={fieldD}
                onChange={(e) => setFieldD(e.target.value)}
                className={TEXTAREA_CLASS}
              />
            </div>
          </>
        )}

        {(target?.kind === 'song' || target?.kind === 'song_create') && (
          <>
            <div className="space-y-2.5">
              <div>
                <label htmlFor="ed-song-title" className={LABEL_CLASS}>
                  Nombre de la canción
                </label>
                <input
                  id="ed-song-title"
                  type="text"
                  required
                  value={fieldA}
                  onChange={(e) => setFieldA(e.target.value)}
                  placeholder="Ej. Soñar contigo"
                  className={INPUT_CLASS}
                />
              </div>

              {duplicateSongConflict && (
                <div
                  role="alert"
                  data-testid="duplicate-song-warning"
                  className="rounded-2xl bg-[#B91C1C]/10 border border-[#B91C1C]/30 p-3.5 space-y-2"
                >
                  <div className="flex items-start gap-2 text-xs text-[#991B1B]">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <p className="font-semibold">
                        «{duplicateSongConflict.title}» ya está subida
                      </p>
                      <p className="text-[#7F1D1D]">
                        {duplicateSongConflict.artist} ·{' '}
                        {duplicateSongConflict.audioUrl
                          ? 'Ya tiene MP3 cargado'
                          : 'Todavía no tiene MP3'}
                        . No hace falta volver a subirla.
                      </p>
                    </div>
                  </div>
                  {onSwitchToExistingSong && (
                    <button
                      type="button"
                      data-testid="switch-to-existing-song-btn"
                      onClick={() => onSwitchToExistingSong(duplicateSongConflict)}
                      className="btn-tactile btn-linen min-h-[36px] px-3.5 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <span>Abrir canción existente</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}

              {!duplicateSongConflict &&
                fieldA.trim().length > 0 &&
                songMatchAnalysis.partialMatches.length > 0 && (
                  <div
                    data-testid="similar-songs-hint"
                    className="rounded-2xl bg-[#1E324A]/6 border border-[#1E324A]/15 p-3 space-y-2"
                  >
                    <p className="text-xs font-medium text-[#1E324A]">
                      Ya hay canciones con un título parecido en tu lista:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {songMatchAnalysis.partialMatches.map((match) => (
                        <button
                          key={match.id}
                          type="button"
                          onClick={() => onSwitchToExistingSong?.(match)}
                          className="rounded-lg bg-[#FAF7F2] border border-[#141312]/15 px-2.5 py-1 text-xs font-medium text-[#141312] hover:border-[#1E324A]/40 transition-colors"
                        >
                          {match.title} · {match.artist}
                        </button>
                      ))}
                    </div>
                    <p className="text-[11px] text-[#524B44]">
                      Si la que quieres agregar es distinta, puedes subir su MP3 abajo.
                    </p>
                  </div>
                )}

              {!duplicateSongConflict &&
                target.kind === 'song_create' &&
                fieldA.trim().length > 0 && (
                  <p
                    role="status"
                    data-testid="new-song-available-badge"
                    className="rounded-xl bg-[#15803D]/10 border border-[#15803D]/25 px-3 py-2 text-xs font-medium text-[#166534] inline-flex items-center gap-1.5 w-full"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>
                      Título disponible · Es nueva, ya puedes subir su MP3 y guardarla.
                    </span>
                  </p>
                )}
            </div>

            {renderAudioUploadControl(
              'Canción en MP3 para el tocadiscos (opcional)',
              duplicateSongConflict
                ? 'Cambia el título o abre la canción existente para no subirla dos veces.'
                : null
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="ed-song-artist" className={LABEL_CLASS}>
                  Artista
                </label>
                <input
                  id="ed-song-artist"
                  type="text"
                  value={fieldB}
                  onChange={(e) => setFieldB(e.target.value)}
                  placeholder="Ej. Morat, Zenet..."
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label htmlFor="ed-song-who" className={LABEL_CLASS}>
                  Quién la dedicó
                </label>
                <select
                  id="ed-song-who"
                  value={fieldC}
                  onChange={(e) => setFieldC(e.target.value)}
                  className={INPUT_CLASS}
                >
                  <option value="Darien → Jaqui">Darien → Jaqui</option>
                  <option value="Jaqui → Darien">Jaqui → Darien</option>
                  <option value="De los dos">De los dos</option>
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="ed-song-note" className={LABEL_CLASS}>
                Dedicatoria
              </label>
              <textarea
                id="ed-song-note"
                rows={3}
                value={fieldD}
                onChange={(e) => setFieldD(e.target.value)}
                placeholder="Escribe por qué es especial para ustedes..."
                className={TEXTAREA_CLASS}
              />
            </div>
            <div>
              <label htmlFor="ed-song-lyric" className={LABEL_CLASS}>
                Frase corta al pie
              </label>
              <input
                id="ed-song-lyric"
                type="text"
                value={fieldE}
                onChange={(e) => setFieldE(e.target.value)}
                placeholder="Opcional"
                className={INPUT_CLASS}
              />
            </div>

            {target.kind === 'song' && !isDefaultDedicatedSongSlot(target.data.id) && (
              <div className="pt-1 border-t border-[#141312]/10">
                {!confirmDelete ? (
                  <button
                    type="button"
                    data-testid="delete-song-prompt"
                    onClick={() => setConfirmDelete(true)}
                    className="btn-tactile btn-rose-outline min-h-[40px] px-4 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Eliminar esta canción</span>
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2 rounded-xl bg-[#B91C1C]/8 border border-[#B91C1C]/20 p-3">
                    <span className="text-xs font-medium text-[#991B1B] mr-auto">
                      ¿Seguro que quieres quitar esta canción?
                    </span>
                    <button
                      type="button"
                      disabled={deleting}
                      data-testid="delete-song-confirm"
                      onClick={async () => {
                        setErrorMsg(null);
                        setDeleting(true);
                        try {
                          await deleteDedicatedSongFromSupabase(target.data.id);
                          onApplyUpdate((prev) => ({
                            ...prev,
                            dedicatedSongs: prev.dedicatedSongs.filter(
                              (item) => item.id !== target.data.id
                            ),
                          }));
                          onNotify('Canción eliminada de nuestra lista');
                          onClose();
                        } catch (err) {
                          setErrorMsg(
                            err instanceof Error
                              ? err.message
                              : 'No se pudo eliminar la canción.'
                          );
                        } finally {
                          setDeleting(false);
                        }
                      }}
                      className="btn-tactile btn-wax min-h-[36px] px-3.5 py-1 text-xs font-semibold"
                    >
                      {deleting ? 'Eliminando...' : 'Sí, eliminar'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="btn-tactile btn-linen min-h-[36px] px-3.5 py-1 text-xs font-medium"
                    >
                      Cancelar
                    </button>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {target?.kind === 'day_invitation' && (
          <>
            <div>
              <label htmlFor="ed-day-kicker" className={LABEL_CLASS}>
                Subtítulo superior
              </label>
              <input
                id="ed-day-kicker"
                type="text"
                value={fieldA}
                onChange={(e) => setFieldA(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="ed-day-title" className={LABEL_CLASS}>
                Título de la invitación
              </label>
              <input
                id="ed-day-title"
                type="text"
                required
                value={fieldB}
                onChange={(e) => setFieldB(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="ed-day-intro" className={LABEL_CLASS}>
                Texto de invitación
              </label>
              <textarea
                id="ed-day-intro"
                rows={4}
                value={fieldC}
                onChange={(e) => setFieldC(e.target.value)}
                className={TEXTAREA_CLASS}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="ed-day-date" className={LABEL_CLASS}>
                  Nuestro momento
                </label>
                <input
                  id="ed-day-date"
                  type="text"
                  value={fieldD}
                  onChange={(e) => setFieldD(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label htmlFor="ed-day-place" className={LABEL_CLASS}>
                  El plan
                </label>
                <input
                  id="ed-day-place"
                  type="text"
                  value={fieldE}
                  onChange={(e) => setFieldE(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          </>
        )}

        {target?.kind === 'gifts_intro' && (
          <>
            <div>
              <label htmlFor="ed-gifts-kicker" className={LABEL_CLASS}>
                Subtítulo superior
              </label>
              <input
                id="ed-gifts-kicker"
                type="text"
                value={fieldA}
                onChange={(e) => setFieldA(e.target.value)}
                placeholder="Ej. Tus sorpresas"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="ed-gifts-title" className={LABEL_CLASS}>
                Título principal de la sección
              </label>
              <input
                id="ed-gifts-title"
                type="text"
                required
                value={fieldB}
                onChange={(e) => setFieldB(e.target.value)}
                placeholder="Ej. Cada detalle pensado para ti"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="ed-gifts-intro-text" className={LABEL_CLASS}>
                Texto inicial de Tus sorpresas
              </label>
              <textarea
                id="ed-gifts-intro-text"
                rows={4}
                required
                value={fieldC}
                onChange={(e) => setFieldC(e.target.value)}
                placeholder="Explica cómo se van abriendo las sorpresas..."
                className={TEXTAREA_CLASS}
              />
            </div>
          </>
        )}

        {(target?.kind === 'gift' || target?.kind === 'gift_create') && (
          <>
            {renderPhotoUploadControl('regalos', 'Foto de esta sorpresa (opcional)')}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="ed-gift-name" className={LABEL_CLASS}>
                  Nombre de la sorpresa
                </label>
                <input
                  id="ed-gift-name"
                  type="text"
                  required
                  value={fieldA}
                  onChange={(e) => setFieldA(e.target.value)}
                  placeholder="Ej. Flores amarillas"
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label htmlFor="ed-gift-hint" className={LABEL_CLASS}>
                  Etiqueta breve
                </label>
                <input
                  id="ed-gift-hint"
                  type="text"
                  value={fieldB}
                  onChange={(e) => setFieldB(e.target.value)}
                  placeholder="Ej. Detalle hecho para ti"
                  className={INPUT_CLASS}
                />
              </div>
            </div>
            <div>
              <label htmlFor="ed-gift-motif" className={LABEL_CLASS}>
                Ícono de la tarjeta
              </label>
              <select
                id="ed-gift-motif"
                value={fieldE}
                onChange={(e) => setFieldE(e.target.value)}
                className={INPUT_CLASS}
              >
                {GIFT_MOTIF_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ed-gift-short" className={LABEL_CLASS}>
                Resumen corto
              </label>
              <textarea
                id="ed-gift-short"
                rows={2}
                value={fieldC}
                onChange={(e) => setFieldC(e.target.value)}
                placeholder="Texto corto que se muestra al abrir la tarjeta..."
                className={TEXTAREA_CLASS}
              />
            </div>
            <div>
              <label htmlFor="ed-gift-reason" className={LABEL_CLASS}>
                Por qué elegí este regalo para ti
              </label>
              <textarea
                id="ed-gift-reason"
                rows={4}
                value={fieldD}
                onChange={(e) => setFieldD(e.target.value)}
                placeholder="Tu nota personal al abrir esta sorpresa..."
                className={TEXTAREA_CLASS}
              />
            </div>

            {target.kind === 'gift' && (
              <div className="pt-1 border-t border-[#141312]/10">
                {!confirmDelete ? (
                  <button
                    type="button"
                    data-testid="delete-gift-prompt"
                    onClick={() => setConfirmDelete(true)}
                    className="btn-tactile btn-rose-outline min-h-[40px] px-4 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Eliminar esta sorpresa</span>
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2 rounded-xl bg-[#B91C1C]/8 border border-[#B91C1C]/20 p-3">
                    <span className="text-xs font-medium text-[#991B1B] mr-auto">
                      ¿Seguro que quieres quitar esta sorpresa?
                    </span>
                    <button
                      type="button"
                      disabled={deleting}
                      data-testid="delete-gift-confirm"
                      onClick={async () => {
                        setErrorMsg(null);
                        setDeleting(true);
                        try {
                          await deleteGiftFromSupabase(target.data.id);
                          onApplyUpdate((prev) => ({
                            ...prev,
                            gifts: prev.gifts.filter(
                              (item) => item.id !== target.data.id
                            ),
                          }));
                          onGiftDeleted?.(target.data.id);
                          onNotify('Sorpresa eliminada de Tus sorpresas');
                          onClose();
                        } catch (err) {
                          setErrorMsg(
                            err instanceof Error
                              ? err.message
                              : 'No se pudo eliminar esta sorpresa.'
                          );
                        } finally {
                          setDeleting(false);
                        }
                      }}
                      className="btn-tactile btn-wax min-h-[36px] px-3.5 py-1 text-xs font-semibold"
                    >
                      {deleting ? 'Eliminando...' : 'Sí, eliminar'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="btn-tactile btn-linen min-h-[36px] px-3.5 py-1 text-xs font-medium"
                    >
                      Cancelar
                    </button>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {target?.kind === 'closing' && (
          <>
            {renderPhotoUploadControl('cierre', 'Fotografía final de ustedes dos')}
            <div>
              <label htmlFor="ed-close-kicker" className={LABEL_CLASS}>
                Subtítulo superior
              </label>
              <input
                id="ed-close-kicker"
                type="text"
                value={fieldA}
                onChange={(e) => setFieldA(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="ed-close-title" className={LABEL_CLASS}>
                Frase principal del cierre
              </label>
              <input
                id="ed-close-title"
                type="text"
                required
                value={fieldB}
                onChange={(e) => setFieldB(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="ed-close-paragraphs" className={LABEL_CLASS}>
                Párrafos de la carta final (línea en blanco para separar)
              </label>
              <textarea
                id="ed-close-paragraphs"
                rows={5}
                value={fieldC}
                onChange={(e) => setFieldC(e.target.value)}
                className={TEXTAREA_CLASS}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="ed-close-sig" className={LABEL_CLASS}>
                  Firma final
                </label>
                <input
                  id="ed-close-sig"
                  type="text"
                  value={fieldF}
                  onChange={(e) => setFieldF(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label htmlFor="ed-close-photocap" className={LABEL_CLASS}>
                  Pie de la fotografía
                </label>
                <input
                  id="ed-close-photocap"
                  type="text"
                  value={fieldE}
                  onChange={(e) => setFieldE(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          </>
        )}

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="submit"
            disabled={
              saving ||
              uploadingPhoto ||
              uploadingAudio ||
              deleting ||
              Boolean(duplicateSongConflict)
            }
            data-testid="editor-save-submit"
            className="btn-tactile btn-wax flex-1 min-h-[48px] px-6 py-2.5 text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-55 disabled:cursor-not-allowed"
          >
            <Save className="w-4 h-4" />
            <span>
              {saving
                ? 'Guardando...'
                : target?.kind === 'memory_create'
                  ? 'Guardar recuerdo'
                  : target?.kind === 'song_create'
                    ? 'Guardar canción'
                    : target?.kind === 'gift_create'
                      ? 'Guardar sorpresa'
                      : 'Guardar cambios'}
            </span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="btn-tactile btn-linen min-h-[48px] px-6 py-2.5 text-sm font-medium"
          >
            Cancelar
          </button>
        </div>
      </form>
    </BottomSheet>
  );
}

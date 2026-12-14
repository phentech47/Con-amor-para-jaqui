export interface ShareCardDraft {
  appUrl: string;
  cardTitle: string;
  cardSubtitle: string;
  cardNote: string;
}

export const DEFAULT_SHARE_CARD_DRAFT: ShareCardDraft = {
  appUrl: '',
  cardTitle: 'Un regalo preparado para ti, Jaqui',
  cardSubtitle: 'Edición de cumpleaños',
  cardNote:
    'Escanea este código QR o abre el enlace para descubrir tu carta, nuestros recuerdos, música y sorpresas.',
};

const SHARE_DRAFT_STORAGE_KEY = 'jaqui_share_card_draft_v1';

export type ShareUrlValidation =
  | { ok: true; url: string; displayText: string; isGithubPages: boolean }
  | { ok: false; error: string };

/**
 * Normaliza y valida el enlace pegado para la tarjeta de regalo (idealmente GitHub Pages).
 */
export function normalizeShareAppUrl(raw: string): ShareUrlValidation {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      ok: false,
      error: 'Pega aquí el enlace de tu app (por ejemplo, de GitHub Pages).',
    };
  }

  if (/^(javascript|data|vbscript|file):/i.test(trimmed)) {
    return {
      ok: false,
      error: 'Usa un enlace web válido que empiece con https://.',
    };
  }

  const withScheme = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const parsed = new URL(withScheme);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return {
        ok: false,
        error: 'El enlace debe empezar con https:// o http://.',
      };
    }

    const host = parsed.hostname.toLowerCase();
    const isLocalhost = host === 'localhost' || host === '127.0.0.1';
    if (!isLocalhost && !host.includes('.')) {
      return {
        ok: false,
        error: 'Escribe un dominio completo, como tu-usuario.github.io/tu-app.',
      };
    }

    const cleanPathname =
      parsed.pathname === '/' ? '' : parsed.pathname.replace(/\/+$/, '');
    const displayText = `${parsed.host}${cleanPathname}${parsed.search}${parsed.hash}`;

    return {
      ok: true,
      url: parsed.toString(),
      displayText,
      isGithubPages: host.endsWith('.github.io'),
    };
  } catch {
    return {
      ok: false,
      error: 'No parece un enlace válido. Revísalo e inténtalo de nuevo.',
    };
  }
}

export function buildShareCardMessage(
  cardTitle: string,
  cardNote: string,
  url: string
): string {
  const safeTitle = cardTitle.trim() || DEFAULT_SHARE_CARD_DRAFT.cardTitle;
  const safeNote = cardNote.trim() || DEFAULT_SHARE_CARD_DRAFT.cardNote;
  return `${safeTitle}\n\n${safeNote}\n\nÁbrelo aquí: ${url}`;
}

export function loadShareCardDraft(): ShareCardDraft {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { ...DEFAULT_SHARE_CARD_DRAFT };
    }
    const raw = window.localStorage.getItem(SHARE_DRAFT_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SHARE_CARD_DRAFT };
    const parsed = JSON.parse(raw) as Partial<ShareCardDraft>;
    return {
      appUrl: typeof parsed.appUrl === 'string' ? parsed.appUrl : '',
      cardTitle:
        typeof parsed.cardTitle === 'string' && parsed.cardTitle.trim()
          ? parsed.cardTitle
          : DEFAULT_SHARE_CARD_DRAFT.cardTitle,
      cardSubtitle:
        typeof parsed.cardSubtitle === 'string' && parsed.cardSubtitle.trim()
          ? parsed.cardSubtitle
          : DEFAULT_SHARE_CARD_DRAFT.cardSubtitle,
      cardNote:
        typeof parsed.cardNote === 'string' && parsed.cardNote.trim()
          ? parsed.cardNote
          : DEFAULT_SHARE_CARD_DRAFT.cardNote,
    };
  } catch {
    return { ...DEFAULT_SHARE_CARD_DRAFT };
  }
}

export function saveShareCardDraft(draft: ShareCardDraft): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(SHARE_DRAFT_STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // Ignorar errores de cuota o modo privado
  }
}

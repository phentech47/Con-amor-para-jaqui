import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Link2,
  QrCode,
  Share2,
} from 'lucide-react';
import {
  DEFAULT_SHARE_CARD_DRAFT,
  buildShareCardMessage,
  loadShareCardDraft,
  normalizeShareAppUrl,
  saveShareCardDraft,
  type ShareCardDraft,
} from '../utils/shareCard';
import { BottomSheet } from './BottomSheet';
import { TangerineMark } from './TangerineMotifs';

interface ShareCardModalProps {
  open: boolean;
  recipientName?: string;
  onClose: () => void;
  onNotify: (message: string) => void;
}

const INPUT_CLASS =
  'w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F5EFE6] border border-[#141312]/15 text-sm text-[#141312] placeholder:text-[#524B44]/60 focus:outline-2 focus:outline-[#1E324A]';
const TEXTAREA_CLASS =
  'w-full px-3.5 py-2.5 rounded-xl bg-[#F5EFE6] border border-[#141312]/15 text-sm text-[#141312] placeholder:text-[#524B44]/60 focus:outline-2 focus:outline-[#1E324A] leading-relaxed';
const LABEL_CLASS = 'block text-xs font-medium text-[#1E324A] mb-1';

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i += 1) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

async function renderShareCardPngDataUrl(params: {
  title: string;
  subtitle: string;
  note: string;
  displayUrl: string;
  qrDataUrl: string;
}): Promise<string> {
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No se pudo preparar la imagen de la tarjeta.');

  // Fondo nocturno editorial igual que la portada
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#1E324A');
  bgGrad.addColorStop(0.65, '#17273A');
  bgGrad.addColorStop(1, '#141312');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Halo cálido mandarina
  const glow = ctx.createRadialGradient(width * 0.72, height * 0.28, 30, width * 0.72, height * 0.28, 520);
  glow.addColorStop(0, 'rgba(217, 107, 39, 0.24)');
  glow.addColorStop(0.55, 'rgba(185, 28, 28, 0.10)');
  glow.addColorStop(1, 'rgba(20, 19, 18, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Marco interior fino dorado suave
  ctx.strokeStyle = 'rgba(243, 213, 181, 0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(48, 48, width - 96, height - 96, 36);
  ctx.stroke();

  // Subtítulo superior
  ctx.fillStyle = '#F3D5B5';
  ctx.font = '600 24px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(params.subtitle.toUpperCase(), width / 2, 138);

  // Título principal
  ctx.fillStyle = '#FAF7F2';
  ctx.font = '600 54px Georgia, "Times New Roman", serif';
  const titleLines = wrapCanvasText(ctx, params.title, 860).slice(0, 3);
  let cursorY = 220;
  for (const line of titleLines) {
    ctx.fillText(line, width / 2, cursorY);
    cursorY += 68;
  }

  // Nota personal
  ctx.fillStyle = 'rgba(250, 247, 242, 0.86)';
  ctx.font = '400 28px system-ui, -apple-system, sans-serif';
  const noteLines = wrapCanvasText(ctx, params.note, 820).slice(0, 4);
  cursorY += 20;
  for (const line of noteLines) {
    ctx.fillText(line, width / 2, cursorY);
    cursorY += 42;
  }

  // Tarjeta crema central con el código QR
  const qrBoxSize = 460;
  const qrBoxX = (width - qrBoxSize) / 2;
  const qrBoxY = Math.max(cursorY + 34, 490);
  ctx.fillStyle = '#FAF7F2';
  ctx.beginPath();
  ctx.roundRect(qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 32);
  ctx.fill();

  const qrImg = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('No se pudo dibujar el código QR.'));
    img.src = params.qrDataUrl;
  });

  const qrPadding = 34;
  ctx.drawImage(
    qrImg,
    qrBoxX + qrPadding,
    qrBoxY + qrPadding,
    qrBoxSize - qrPadding * 2,
    qrBoxSize - qrPadding * 2
  );

  // Pie con hipervínculo legible y frase de cierre
  const linkY = qrBoxY + qrBoxSize + 68;
  ctx.fillStyle = '#F3D5B5';
  ctx.font = '500 24px system-ui, -apple-system, sans-serif';
  ctx.fillText('Escanea el QR o entra desde este enlace:', width / 2, linkY);

  ctx.fillStyle = '#FAF7F2';
  ctx.font = '600 26px ui-monospace, SFMono-Regular, Menlo, monospace';
  const urlLines = wrapCanvasText(ctx, params.displayUrl, 880).slice(0, 2);
  let urlY = linkY + 46;
  for (const line of urlLines) {
    ctx.fillText(line, width / 2, urlY);
    urlY += 36;
  }

  ctx.fillStyle = 'rgba(243, 213, 181, 0.72)';
  ctx.font = 'italic 22px Georgia, "Times New Roman", serif';
  ctx.fillText('Si la vida te da mandarinas · Hecho con calma para ti', width / 2, height - 92);

  return canvas.toDataURL('image/png');
}

export function ShareCardModal({
  open,
  recipientName = 'Jaqui',
  onClose,
  onNotify,
}: ShareCardModalProps) {
  const [draft, setDraft] = useState<ShareCardDraft>(() => {
    const loaded = loadShareCardDraft();
    if (!loaded.appUrl && typeof window !== 'undefined') {
      return {
        ...loaded,
        cardTitle:
          loaded.cardTitle ||
          `Un regalo preparado para ti, ${recipientName}`,
      };
    }
    return loaded;
  });
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [qrError, setQrError] = useState<string | null>(null);
  const [copiedMode, setCopiedMode] = useState<'url' | 'message' | null>(null);
  const [downloading, setDownloading] = useState(false);

  const validation = normalizeShareAppUrl(draft.appUrl);
  const validUrl = validation.ok ? validation.url : '';
  const validDisplayUrl = validation.ok ? validation.displayText : '';

  useEffect(() => {
    saveShareCardDraft(draft);
  }, [draft]);

  useEffect(() => {
    if (!copiedMode) return;
    const timer = window.setTimeout(() => setCopiedMode(null), 2200);
    return () => window.clearTimeout(timer);
  }, [copiedMode]);

  useEffect(() => {
    let cancelled = false;
    if (!validUrl) {
      setQrDataUrl('');
      setQrError(null);
      return;
    }

    QRCode.toDataURL(validUrl, {
      width: 440,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#1E324A',
        light: '#FAF7F2',
      },
    })
      .then((dataUrl) => {
        if (cancelled) return;
        setQrDataUrl(dataUrl);
        setQrError(null);
      })
      .catch(() => {
        if (cancelled) return;
        setQrDataUrl('');
        setQrError('No se pudo generar el código QR para este enlace.');
      });

    return () => {
      cancelled = true;
    };
  }, [validUrl]);

  const handleUseCurrentUrl = () => {
    if (typeof window === 'undefined') return;
    setDraft((prev) => ({
      ...prev,
      appUrl: window.location.href,
    }));
  };

  const handleCopyText = async (mode: 'url' | 'message') => {
    if (!validation.ok) return;
    const text =
      mode === 'url'
        ? validation.url
        : buildShareCardMessage(draft.cardTitle, draft.cardNote, validation.url);

    try {
      await navigator.clipboard.writeText(text);
      setCopiedMode(mode);
      onNotify(
        mode === 'url'
          ? 'Hipervínculo copiado al portapapeles'
          : 'Tarjeta de texto y enlace copiados'
      );
    } catch {
      onNotify('No se pudo copiar automáticamente; copia el enlace manualmente.');
    }
  };

  const handleNativeShare = async () => {
    if (!validation.ok || typeof navigator === 'undefined' || !navigator.share) return;
    try {
      await navigator.share({
        title: draft.cardTitle.trim() || DEFAULT_SHARE_CARD_DRAFT.cardTitle,
        text: draft.cardNote.trim() || DEFAULT_SHARE_CARD_DRAFT.cardNote,
        url: validation.url,
      });
    } catch {
      // Usuario canceló la hoja de compartir nativa
    }
  };

  const handleDownloadCard = async () => {
    if (!validation.ok || !qrDataUrl) return;
    setDownloading(true);
    try {
      const pngUrl = await renderShareCardPngDataUrl({
        title: draft.cardTitle.trim() || DEFAULT_SHARE_CARD_DRAFT.cardTitle,
        subtitle:
          draft.cardSubtitle.trim() || DEFAULT_SHARE_CARD_DRAFT.cardSubtitle,
        note: draft.cardNote.trim() || DEFAULT_SHARE_CARD_DRAFT.cardNote,
        displayUrl: validation.displayText,
        qrDataUrl,
      });
      const anchor = document.createElement('a');
      anchor.href = pngUrl;
      anchor.download = 'tarjeta-para-jaqui.png';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      onNotify('Tarjeta con QR descargada en PNG');
    } catch (err) {
      onNotify(
        err instanceof Error
          ? err.message
          : 'No se pudo descargar la imagen de la tarjeta.'
      );
    } finally {
      setDownloading(false);
    }
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Tarjeta para compartir con Jaqui"
      subtitle="Coloca el enlace de GitHub Pages para generar su QR e hipervínculo"
      footer={
        <div className="flex flex-wrap items-center justify-end gap-2.5">
          {validation.ok && typeof navigator !== 'undefined' && 'share' in navigator && (
            <button
              type="button"
              onClick={handleNativeShare}
              className="btn-tactile btn-linen min-h-[44px] px-4 py-2 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5"
            >
              <Share2 className="w-4 h-4 text-[#C95232]" />
              <span>Compartir</span>
            </button>
          )}
          <button
            type="button"
            data-testid="share-card-download-btn"
            disabled={!validation.ok || !qrDataUrl || downloading}
            onClick={handleDownloadCard}
            className="btn-tactile btn-wax min-h-[44px] px-5 py-2 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>
              {downloading ? 'Generando imagen…' : 'Descargar tarjeta PNG'}
            </span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="btn-tactile btn-linen min-h-[44px] px-4 py-2 text-xs sm:text-sm font-medium"
          >
            Cerrar
          </button>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Campo para el enlace de GitHub Pages */}
        <div className="rounded-2xl bg-[#F5EFE6] border border-[#141312]/10 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="share-card-url" className={LABEL_CLASS + ' mb-0'}>
              Link de la app en GitHub Pages
            </label>
            <button
              type="button"
              data-testid="share-card-use-current-url"
              onClick={handleUseCurrentUrl}
              className="text-[11px] font-semibold text-[#1E324A] hover:text-[#B91C1C] underline underline-offset-2"
            >
              Usar enlace actual
            </button>
          </div>

          <input
            id="share-card-url"
            data-testid="share-card-url-input"
            type="url"
            value={draft.appUrl}
            onChange={(e) =>
              setDraft((prev) => ({ ...prev, appUrl: e.target.value }))
            }
            placeholder="https://tu-usuario.github.io/nombre-del-repo/"
            className={INPUT_CLASS}
          />

          {validation.ok ? (
            <p className="text-xs text-[#166534] font-medium flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 shrink-0" />
              <span>
                {validation.isGithubPages
                  ? 'Enlace de GitHub Pages listo para escanear o abrir.'
                  : 'Enlace válido listo para escanear o abrir.'}
              </span>
            </p>
          ) : (
            <p className="text-xs text-[#524B44] leading-relaxed">
              {validation.error}
            </p>
          )}
        </div>

        {/* Textos opcionales de la tarjeta */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="share-card-title" className={LABEL_CLASS}>
              Título de la tarjeta
            </label>
            <input
              id="share-card-title"
              type="text"
              value={draft.cardTitle}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, cardTitle: e.target.value }))
              }
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="share-card-subtitle" className={LABEL_CLASS}>
              Etiqueta superior
            </label>
            <input
              id="share-card-subtitle"
              type="text"
              value={draft.cardSubtitle}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, cardSubtitle: e.target.value }))
              }
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <label htmlFor="share-card-note" className={LABEL_CLASS}>
            Mensaje corto en la tarjeta
          </label>
          <textarea
            id="share-card-note"
            rows={2}
            value={draft.cardNote}
            onChange={(e) =>
              setDraft((prev) => ({ ...prev, cardNote: e.target.value }))
            }
            className={TEXTAREA_CLASS}
          />
        </div>

        {/* Vista previa de la tarjeta con QR e hipervínculo */}
        <div
          data-testid="share-card-preview"
          className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#1E324A] via-[#18293D] to-[#141312] text-[#FAF7F2] border border-[#F3D5B5]/25 p-6 sm:p-7 shadow-xl text-center space-y-5"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 76% 20%, rgba(217,107,39,0.22) 0%, rgba(20,19,18,0) 60%)',
            }}
          />

          <div className="relative z-10 space-y-2">
            <div className="inline-flex items-center justify-center gap-1.5 text-[11px] font-semibold tracking-wider uppercase text-[#F3D5B5]">
              <TangerineMark className="w-3.5 h-3.5 text-[#D96B27]" filled />
              <span>
                {draft.cardSubtitle.trim() ||
                  DEFAULT_SHARE_CARD_DRAFT.cardSubtitle}
              </span>
            </div>

            <h3 className="font-display text-2xl sm:text-3xl font-medium leading-tight">
              {draft.cardTitle.trim() || DEFAULT_SHARE_CARD_DRAFT.cardTitle}
            </h3>

            <p className="text-xs sm:text-sm text-[#FAF7F2]/80 max-w-md mx-auto leading-relaxed">
              {draft.cardNote.trim() || DEFAULT_SHARE_CARD_DRAFT.cardNote}
            </p>
          </div>

          {/* Código QR real escaneable */}
          <div className="relative z-10 flex justify-center">
            {validation.ok && qrDataUrl ? (
              <div className="p-3.5 rounded-2xl bg-[#FAF7F2] shadow-2xl border border-[#F3D5B5]/35 inline-flex flex-col items-center gap-2">
                <img
                  data-testid="share-card-qr-img"
                  src={qrDataUrl}
                  alt={`Código QR para abrir ${validDisplayUrl}`}
                  className="w-44 h-44 sm:w-48 sm:h-48 rounded-lg block"
                />
                <span className="text-[10px] font-semibold tracking-wider uppercase text-[#1E324A]/75">
                  Escanea con la cámara
                </span>
              </div>
            ) : (
              <div className="w-48 h-48 rounded-2xl bg-[#FAF7F2]/10 border border-dashed border-[#F3D5B5]/35 flex flex-col items-center justify-center p-4 text-center gap-2">
                <QrCode className="w-10 h-10 text-[#F3D5B5]/70" />
                <p className="text-xs text-[#FAF7F2]/75 leading-snug">
                  {qrError ||
                    'Pega tu link de GitHub Pages arriba para generar el QR'}
                </p>
              </div>
            )}
          </div>

          {/* Hipervínculo directo */}
          {validation.ok && (
            <div className="relative z-10 space-y-3 pt-1">
              <div className="rounded-xl bg-[#FAF7F2]/10 border border-[#FAF7F2]/15 px-3.5 py-2.5 inline-flex flex-wrap items-center justify-center gap-2 max-w-full">
                <Link2 className="w-3.5 h-3.5 text-[#F3D5B5] shrink-0" />
                <a
                  data-testid="share-card-hyperlink"
                  href={validation.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs sm:text-sm font-medium text-[#FAF7F2] underline underline-offset-4 hover:text-[#F3D5B5] break-all inline-flex items-center gap-1"
                >
                  <span>{validation.displayText}</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  data-testid="share-card-copy-link-btn"
                  onClick={() => handleCopyText('url')}
                  className="btn-tactile btn-moonlight min-h-[38px] px-3.5 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  {copiedMode === 'url' ? (
                    <Check className="w-3.5 h-3.5 text-[#86EFAC]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-[#F3D5B5]" />
                  )}
                  <span>
                    {copiedMode === 'url' ? 'Link copiado' : 'Copiar link'}
                  </span>
                </button>

                <button
                  type="button"
                  data-testid="share-card-copy-message-btn"
                  onClick={() => handleCopyText('message')}
                  className="btn-tactile btn-moonlight min-h-[38px] px-3.5 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  {copiedMode === 'message' ? (
                    <Check className="w-3.5 h-3.5 text-[#86EFAC]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-[#F3D5B5]" />
                  )}
                  <span>
                    {copiedMode === 'message'
                      ? 'Mensaje copiado'
                      : 'Copiar invitación + link'}
                  </span>
                </button>

                <a
                  href={validation.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-tactile btn-lantern min-h-[38px] px-3.5 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Abrir app</span>
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </BottomSheet>
  );
}

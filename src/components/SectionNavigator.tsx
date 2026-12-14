import React from 'react';
import { ArrowLeft, ArrowRight, ArrowUp, Heart, RotateCcw } from 'lucide-react';
import { TAB_ORDER, type TabId } from '../utils/experienceState';
import { TangerineMark } from './TangerineMotifs';

export interface ChapterStoryMeta {
  id: TabId;
  shortTitle: string;
  romanticKicker: string;
  headline: string;
  teaser: string;
  actionLabel: string;
  curtainTitle: string;
  curtainSubtitle: string;
}

export const CHAPTER_STORY_META: Record<TabId, ChapterStoryMeta> = {
  carta: {
    id: 'carta',
    shortTitle: 'La carta',
    romanticKicker: 'Donde empiezan las palabras',
    headline: 'Volver a leer la carta desde el principio',
    teaser: 'Cuatro partes escritas despacio, como ir pelando una mandarina.',
    actionLabel: 'Abrir la carta',
    curtainTitle: 'La carta',
    curtainSubtitle: 'Palabras escritas despacio, pensadas solo para ti.',
  },
  recuerdos: {
    id: 'recuerdos',
    shortTitle: 'Recuerdos',
    romanticKicker: 'Lo que merece quedarse',
    headline: 'Pasar a nuestros recuerdos',
    teaser:
      'Cuatro marcos pensados para guardar nuestras fotografías y las historias que vivimos juntos.',
    actionLabel: 'Entrar a recuerdos',
    curtainTitle: 'Nuestros recuerdos',
    curtainSubtitle: 'Instantes guardados con cariño para volver siempre.',
  },
  musica: {
    id: 'musica',
    shortTitle: 'Tu mundo y música',
    romanticKicker: 'Lo que amas y lo que cantamos',
    headline: 'Entrar a tu música y tu universo',
    teaser:
      'Tus artistas favoritos, las canciones que nos dedicamos y todo eso que hace tan tuyo tu mundo.',
    actionLabel: 'Escuchar lo nuestro',
    curtainTitle: 'Tu mundo y música',
    curtainSubtitle: 'Las melodías y pequeños detalles que me recuerdan a ti.',
  },
  dia: {
    id: 'dia',
    shortTitle: 'Nuestro día',
    romanticKicker: 'Un plan hecho a tu antojo',
    headline: 'Imaginar nuestro día juntos',
    teaser:
      'Elige lo que te gustaría comer, la película que quieres ver y quién suena en el camino.',
    actionLabel: 'Elegir nuestro día',
    curtainTitle: 'Nuestro día',
    curtainSubtitle: 'Un día entero para consentirte sin prisas.',
  },
  regalos: {
    id: 'regalos',
    shortTitle: 'Tus sorpresas',
    romanticKicker: 'Para tus manos, una por una',
    headline: 'Descubrir tus sorpresas y el cierre',
    teaser:
      'Cada regalo aguarda en orden para dártelo en persona, seguido de una carta final pensada solo para ti.',
    actionLabel: 'Ir a tus sorpresas',
    curtainTitle: 'Tus sorpresas',
    curtainSubtitle: 'Cada detalle pensado para verte sonreír.',
  },
};

interface SectionNavigatorProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
}

export function SectionNavigator({
  activeTab,
  onSelectTab,
}: SectionNavigatorProps) {
  const currentIdx = TAB_ORDER.indexOf(activeTab);
  const prevId = currentIdx > 0 ? TAB_ORDER[currentIdx - 1] : null;
  const nextId =
    currentIdx >= 0 && currentIdx < TAB_ORDER.length - 1
      ? TAB_ORDER[currentIdx + 1]
      : null;

  const prevChapter = prevId ? CHAPTER_STORY_META[prevId] : null;
  const nextChapter = nextId ? CHAPTER_STORY_META[nextId] : null;

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <nav
      aria-label="Continuar recorrido romántico"
      className="mt-14 pt-2 space-y-6"
    >
      {/* Separador poético en lugar de barra de formulario */}
      <div className="flex items-center gap-4 text-xs text-[#1E324A]/65">
        <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#141312]/15 to-[#141312]/15" />
        <span className="inline-flex items-center gap-2 italic font-display text-sm text-[#1E324A]/80">
          <TangerineMark className="w-4 h-4 text-[#D96B27]" filled />
          <span>
            {nextChapter ? 'Cuando quieras seguir...' : 'Cada rincón es tuyo'}
          </span>
        </span>
        <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#141312]/15 to-[#141312]/15" />
      </div>

      {/* Portal interactivo al siguiente capítulo o cierre íntimo */}
      {nextChapter ? (
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#1E324A] via-[#1B2D42] to-[#141E2C] text-[#FAF7F2] p-6 sm:p-9 shadow-xl border border-[#FAF7F2]/10 space-y-6">
          {/* Luz cálida sutil tipo vela */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full opacity-35"
            style={{
              background:
                'radial-gradient(circle, rgba(217,107,39,0.42) 0%, rgba(185,28,28,0.12) 45%, transparent 72%)',
            }}
          />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2.5 max-w-xl">
              <p className="text-xs italic text-[#F3D5B5]/90">
                {nextChapter.romanticKicker}
              </p>
              <h2 className="font-display text-2xl sm:text-[1.85rem] font-medium leading-snug text-[#FAF7F2]">
                {nextChapter.headline}
              </h2>
              <p className="text-sm text-[#FAF7F2]/80 leading-relaxed">
                {nextChapter.teaser}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onSelectTab(nextChapter.id)}
              className="btn-tactile btn-wax group min-h-[52px] px-7 py-3.5 text-sm font-semibold inline-flex items-center justify-center gap-3 shrink-0 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAF7F2]"
            >
              <span>{nextChapter.actionLabel}</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1.5" />
            </button>
          </div>

          <div className="relative z-10 pt-5 border-t border-[#FAF7F2]/12 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {prevChapter ? (
                <button
                  type="button"
                  onClick={() => onSelectTab(prevChapter.id)}
                  className="btn-tactile btn-ghost-dark min-h-[40px] px-3.5 py-1.5 -ml-2 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Volver a {prevChapter.shortTitle.toLowerCase()}</span>
                </button>
              ) : (
                <span className="text-xs italic text-[#F3D5B5]/75 inline-flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-[#D96B27]" />
                  <span>Escrito para Jaqui</span>
                </span>
              )}

              <button
                type="button"
                onClick={handleBackToTop}
                className="btn-tactile btn-ghost-dark group min-h-[40px] px-3.5 py-1.5 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <ArrowUp className="w-3.5 h-3.5 transition-transform duration-300 group-hover:-translate-y-0.5" />
                <span>Subir</span>
              </button>
            </div>

            <div
              className="flex flex-wrap items-center gap-1.5"
              aria-label="Rincones de la carta"
            >
              {TAB_ORDER.map((tabId) => {
                const chapter = CHAPTER_STORY_META[tabId];
                const isCurrent = tabId === activeTab;
                return (
                  <button
                    key={tabId}
                    type="button"
                    onClick={() => onSelectTab(tabId)}
                    aria-current={isCurrent ? 'page' : undefined}
                    className={`btn-tactile min-h-[38px] px-3.5 py-1.5 text-xs whitespace-nowrap ${
                      isCurrent
                        ? 'btn-linen font-semibold'
                        : 'btn-ghost-dark font-medium'
                    }`}
                  >
                    {chapter.shortTitle}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="relative overflow-hidden rounded-[2rem] bg-[#FAF7F2] border border-[#141312]/10 p-6 sm:p-9 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="space-y-1.5">
              <p className="text-xs italic text-[#1E324A]/75">
                Con todo mi cariño
              </p>
              <p className="font-display text-2xl font-medium text-[#141312]">
                ¿Quieres volver a algún rincón de este regalo?
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {prevChapter && (
                <button
                  type="button"
                  onClick={() => onSelectTab(prevChapter.id)}
                  className="btn-tactile btn-linen min-h-[44px] px-5 py-2 text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Volver a {prevChapter.shortTitle.toLowerCase()}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onSelectTab('carta')}
                className="btn-tactile btn-twilight group min-h-[44px] px-6 py-2 text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4 transition-transform duration-300 group-hover:-rotate-45" />
                <span>Releer la carta</span>
              </button>
              <button
                type="button"
                onClick={handleBackToTop}
                className="btn-tactile btn-linen group min-h-[44px] px-4 py-2 text-sm font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <ArrowUp className="w-4 h-4 transition-transform duration-300 group-hover:-translate-y-0.5" />
                <span>Subir</span>
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-[#141312]/8 flex flex-wrap items-center gap-2">
            {TAB_ORDER.map((tabId) => {
              const chapter = CHAPTER_STORY_META[tabId];
              const isCurrent = tabId === activeTab;
              return (
                <button
                  key={tabId}
                  type="button"
                  onClick={() => onSelectTab(tabId)}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={`btn-tactile min-h-[38px] px-4 py-1.5 text-xs whitespace-nowrap ${
                    isCurrent
                      ? 'btn-wax font-semibold'
                      : 'btn-choice font-medium'
                  }`}
                >
                  {chapter.shortTitle}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </nav>
  );
}

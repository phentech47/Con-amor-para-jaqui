import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Pencil,
  Plus,
} from 'lucide-react';
import { MEMORY_PLACEHOLDERS, type MemoryItem } from '../data/jaquiContent';
import { computeMemoryFrameLayout } from '../utils/experienceState';
import { animateCardsBatch } from '../utils/gsapAnimations';
import {
  canTriggerSecretMiniGame,
  type SecretCouponId,
} from '../utils/secretCoupons';
import { BottomSheet } from './BottomSheet';

interface MemoriesSectionProps {
  memories?: MemoryItem[];
  discoveredCouponIds: string[];
  isEditMode?: boolean;
  onDiscoverCoupon: (couponId: SecretCouponId) => void;
  onEditMemory?: (memory: MemoryItem, sortOrder: number) => void;
  onAddMemory?: () => void;
}

export function MemoriesSection({
  memories = MEMORY_PLACEHOLDERS,
  discoveredCouponIds,
  isEditMode = false,
  onDiscoverCoupon,
  onEditMemory,
  onAddMemory,
}: MemoriesSectionProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const flashTimerRef = useRef<number | null>(null);
  const [selectedMemory, setSelectedMemory] = useState<MemoryItem | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [imageDimensions, setImageDimensions] = useState<
    Record<string, { width: number; height: number }>
  >({});
  const [activeIndex, setActiveIndex] = useState(0);
  const [isFlashing, setIsFlashing] = useState(false);

  useEffect(() => {
    setFailedImages({});
  }, [memories]);

  const canTriggerShutter = canTriggerSecretMiniGame(
    discoveredCouponIds,
    'coupon-recuerdos-flash'
  );

  useLayoutEffect(() => {
    return animateCardsBatch(scrollRef.current, '.gsap-memory-card');
  }, []);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
      }
    };
  }, []);

  const handleShutterClick = () => {
    if (!canTriggerShutter) return;
    setIsFlashing(true);
    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current);
    }
    flashTimerRef.current = window.setTimeout(() => {
      setIsFlashing(false);
      onDiscoverCoupon('coupon-recuerdos-flash');
    }, 340);
  };

  const scrollGallery = (direction: 'prev' | 'next') => {
    const container = scrollRef.current;
    if (!container) return;
    const step = Math.min(container.clientWidth * 0.85, 400);
    container.scrollBy({
      left: direction === 'next' ? step : -step,
      behavior: 'smooth',
    });
  };

  const handleGalleryScroll = () => {
    const container = scrollRef.current;
    if (!container) return;
    const approxCardWidth = Math.max(container.clientWidth * 0.82, 260);
    const idx = Math.min(
      Math.round(container.scrollLeft / approxCardWidth),
      Math.max(0, memories.length - 1)
    );
    setActiveIndex(Math.max(0, idx));
  };

  const sectionHeading =
    memories.length === 4
      ? 'Cuatro marcos guardados para nosotros'
      : `${memories.length} momentos guardados para nosotros`;

  return (
    <section aria-labelledby="memories-heading" className="relative space-y-8">
      {/* Destello cálido momentáneo del disparador de cámara secreta */}
      {isFlashing && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 bg-[#FFFDF7]/85 animate-camera-flash"
        />
      )}

      {/* Cabecera */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
        <div className="space-y-2.5">
          <p className="text-xs font-medium text-[#1E324A]/75 tabular-nums">
            Nuestros momentos · {activeIndex + 1} de {memories.length}
          </p>
          <h1
            id="memories-heading"
            className="font-display text-3xl sm:text-4xl font-medium text-[#141312] leading-tight"
          >
            {sectionHeading}
          </h1>
          <p className="text-sm sm:text-base text-[#524B44] max-w-2xl leading-relaxed">
            No quise inventar recuerdos ni llenar esto con fotos que no fueran
            nuestras. Cada espacio tiene un propósito pensado para guardar
            nuestras fotografías reales y volver a ellas cuando queramos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {isEditMode && onAddMemory && (
            <button
              type="button"
              data-testid="memories-add-btn"
              onClick={onAddMemory}
              className="btn-tactile btn-twilight min-h-[44px] px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#1E324A]"
            >
              <Plus className="w-4 h-4 text-[#F3D5B5]" />
              <span>Agregar foto</span>
            </button>
          )}

          {/* Pequeño disparador de cámara vintage (solo mientras no se haya abierto el cupón) */}
          {canTriggerShutter && (
            <button
              type="button"
              data-testid="memories-shutter-secret"
              onClick={handleShutterClick}
              className="btn-tactile btn-linen group min-h-[44px] px-4 py-2 text-xs font-medium inline-flex items-center gap-2 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#B91C1C]"
            >
              <Camera className="w-4 h-4 text-[#C95232] transition-transform duration-300 group-hover:scale-110" />
              <span>Tomar instantánea</span>
            </button>
          )}

          {/* Botones de navegación horizontal (visibles en móvil/tablet donde es carrusel) */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => scrollGallery('prev')}
              aria-label="Deslizar recuerdos a la izquierda"
              className="btn-tactile btn-linen min-w-[44px] min-h-[44px] flex items-center justify-center focus-visible:outline-2 focus-visible:outline-[#B91C1C]"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => scrollGallery('next')}
              aria-label="Deslizar recuerdos a la derecha"
              className="btn-tactile btn-linen min-w-[44px] min-h-[44px] flex items-center justify-center focus-visible:outline-2 focus-visible:outline-[#B91C1C]"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Carrusel horizontal en móvil y cuadrícula adaptativa a orientación real en escritorio */}
      <div
        ref={scrollRef}
        onScroll={handleGalleryScroll}
        className="flex gap-5 overflow-x-auto snap-x snap-mandatory items-start pb-2 no-scrollbar lg:grid lg:grid-cols-2 lg:gap-7 lg:items-start lg:overflow-visible"
      >
        {memories.map((memory, index) => {
          const hasValidImage = Boolean(memory.imageUrl) && !failedImages[memory.id];
          const frameLayout = computeMemoryFrameLayout(
            hasValidImage ? imageDimensions[memory.id] : undefined
          );
          const orderNum = String(index + 1).padStart(2, '0');

          return (
            <div
              key={memory.id}
              className="gsap-memory-card relative snap-start shrink-0 w-[85vw] sm:w-[390px] lg:w-auto flex flex-col"
            >
              {isEditMode && onEditMemory && (
                <button
                  type="button"
                  data-testid={`edit-memory-${memory.id}`}
                  onClick={() => onEditMemory(memory, index + 1)}
                  className="btn-tactile btn-wax absolute top-3 right-3 z-20 min-h-[38px] px-3.5 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shadow-md"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Editar foto y texto</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setSelectedMemory(memory)}
                className="card-interactive group w-full text-left bg-[#FAF7F2] rounded-3xl border border-[#141312]/10 overflow-hidden shadow-sm hover:shadow-md focus-visible:outline-2 focus-visible:outline-[#B91C1C] flex flex-col"
              >
                {/* Marco adaptativo según orientación real de la foto */}
                <div
                  style={{ aspectRatio: frameLayout.aspectRatio }}
                  className="relative w-full bg-[#16263A] overflow-hidden"
                >
                  {hasValidImage ? (
                    <>
                      {frameLayout.fitMode === 'contain' && (
                        <img
                          src={memory.imageUrl}
                          alt=""
                          aria-hidden="true"
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-45 pointer-events-none"
                        />
                      )}
                      <img
                        src={memory.imageUrl}
                        alt={memory.title}
                        referrerPolicy="no-referrer"
                        onLoad={(e) => {
                          const img = e.currentTarget;
                          if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                            setImageDimensions((prev) => {
                              const existing = prev[memory.id];
                              if (
                                existing &&
                                existing.width === img.naturalWidth &&
                                existing.height === img.naturalHeight
                              ) {
                                return prev;
                              }
                              return {
                                ...prev,
                                [memory.id]: {
                                  width: img.naturalWidth,
                                  height: img.naturalHeight,
                                },
                              };
                            });
                          }
                        }}
                        onError={() =>
                          setFailedImages((prev) => ({
                            ...prev,
                            [memory.id]: true,
                          }))
                        }
                        style={
                          frameLayout.fitMode === 'cover'
                            ? { objectPosition: frameLayout.objectPosition }
                            : undefined
                        }
                        className={
                          frameLayout.fitMode === 'contain'
                            ? 'relative z-10 w-full h-full object-contain'
                            : 'w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]'
                        }
                      />
                      {isEditMode && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#141312]/40 to-transparent z-10"
                        />
                      )}
                    </>
                  ) : (
                    <div className="w-full h-full p-6 flex flex-col items-center justify-center text-center bg-gradient-to-br from-[#1E324A] via-[#27405D] to-[#16263A] text-[#FAF7F2]">
                      <div className="w-12 h-12 rounded-2xl border border-[#FAF7F2]/25 flex items-center justify-center mb-3">
                        <Camera className="w-5 h-5 text-[#F3D5B5]" />
                      </div>
                      <p className="font-display text-base font-medium">
                        Espacio para nuestra foto {orderNum}
                      </p>
                      <p className="text-xs text-[#FAF7F2]/72 mt-1.5 max-w-[28ch]">
                        Marco reservado para guardar este momento real juntos
                      </p>
                    </div>
                  )}
                </div>

                {/* Título y descripción sin etiqueta, lugar ni texto extra */}
                <div className="p-6 sm:p-7 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <h2 className="font-display text-xl font-medium text-[#141312] leading-snug">
                      {memory.title}
                    </h2>
                    {(memory.caption || memory.fullStory) && (
                      <p className="text-sm text-[#524B44] leading-relaxed">
                        {memory.caption || memory.fullStory}
                      </p>
                    )}
                  </div>

                  <span className="pt-2 text-xs font-semibold text-[#B91C1C] inline-flex items-center gap-1">
                    <span>Ver recuerdo</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            </div>
          );
        })}

        {isEditMode && onAddMemory && (
          <div className="gsap-memory-card snap-start shrink-0 w-[85vw] sm:w-[390px] lg:w-auto">
            <button
              type="button"
              data-testid="memories-add-card-btn"
              onClick={onAddMemory}
              className="card-interactive w-full min-h-[300px] rounded-3xl border-2 border-dashed border-[#1E324A]/25 bg-[#FAF7F2]/70 hover:bg-[#FAF7F2] hover:border-[#C95232]/45 p-8 flex flex-col items-center justify-center text-center gap-3 focus-visible:outline-2 focus-visible:outline-[#1E324A]"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#1E324A]/10 text-[#1E324A] flex items-center justify-center">
                <ImagePlus className="w-5 h-5 text-[#C95232]" />
              </div>
              <div className="space-y-1">
                <p className="font-display text-lg font-medium text-[#141312]">
                  Agregar otra foto o momento
                </p>
                <p className="text-xs text-[#524B44] max-w-[28ch] leading-relaxed">
                  Sube una nueva fotografía y guarda otro recuerdo real en nuestra
                  galería.
                </p>
              </div>
            </button>
          </div>
        )}
      </div>

      {/* Bottom Sheet de detalle del recuerdo con foto completa, título y descripción */}
      <BottomSheet
        open={Boolean(selectedMemory)}
        onClose={() => setSelectedMemory(null)}
        title={selectedMemory?.title ?? ''}
        footer={
          <button
            type="button"
            onClick={() => setSelectedMemory(null)}
            className="btn-tactile btn-twilight w-full min-h-[46px] px-6 py-2.5 text-sm font-semibold"
          >
            Volver a recuerdos
          </button>
        }
      >
        {selectedMemory && (
          <div className="space-y-4">
            <div className="relative w-full rounded-2xl overflow-hidden bg-[#16263A] flex items-center justify-center min-h-[220px] max-h-[60dvh] text-[#FAF7F2]">
              {selectedMemory.imageUrl && !failedImages[selectedMemory.id] ? (
                <>
                  <img
                    src={selectedMemory.imageUrl}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-40 pointer-events-none"
                  />
                  <img
                    src={selectedMemory.imageUrl}
                    alt={selectedMemory.title}
                    referrerPolicy="no-referrer"
                    className="relative z-10 w-full max-h-[60dvh] object-contain"
                  />
                </>
              ) : (
                <div className="p-6 text-center space-y-2">
                  <Camera className="w-6 h-6 text-[#F3D5B5] mx-auto" />
                  <p className="text-sm text-[#FAF7F2]/85 max-w-xs mx-auto">
                    Aquí vivirá nuestra fotografía real de este momento.
                  </p>
                </div>
              )}
            </div>

            {(selectedMemory.caption || selectedMemory.fullStory) && (
              <p className="text-[15px] text-[#141312]/90 leading-[1.75]">
                {selectedMemory.caption || selectedMemory.fullStory}
              </p>
            )}
          </div>
        )}
      </BottomSheet>
    </section>
  );
}

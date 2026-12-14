/*
 * ============================================================================
 * MÓDULO CENTRAL DE ANIMACIONES CON GSAP (GreenSock)
 * ============================================================================
 * Orquesta todas las secuencias y micro-interacciones de la experiencia de Jaqui
 * usando `window.gsap` y `window.ScrollTrigger` cargados desde CDN.
 *
 * Estrategia de timelines:
 * 1. Transición entre secciones (Tab Bar): Timeline coordinada salida -> cambio
 *    de contenido -> entrada (power3.out / expo.out) para mantener continuidad espacial.
 * 2. Revelado de la Carta: Timeline por cada estrofa (card + stagger interno de
 *    título, párrafos y marginalia) para acompañar el ritmo de lectura.
 * 3. Bottom Sheets: Timelines dedicadas de apertura y cierre coordinando el
 *    backdrop y la lámina con `expo.out` / `power2.in`, compatible con drag-to-dismiss.
 * 4. Desbloqueo de Sorpresas: Timeline emocional en 3 tiempos (compresión táctil
 *    -> disolución del candado y pop del motivo -> revelado nítido con ligero glow).
 * 5. Globos de Cantoya: Timeline con stagger orgánico + balanceo lateral continuo.
 * 6. FAB, Snackbars y Tarjetas: Tweens/staggers dedicados con ScrollTrigger/IO.
 *
 * Respeta `prefers-reduced-motion: reduce` y cuenta con fallback seguro si la
 * red no permitiera cargar el CDN.
 * ============================================================================
 */

import { computeLanternFlightPlan } from './lanternFlight';

export interface GsapTimeline {
  to: (targets: unknown, vars: Record<string, unknown>, position?: string | number) => GsapTimeline;
  fromTo: (
    targets: unknown,
    fromVars: Record<string, unknown>,
    toVars: Record<string, unknown>,
    position?: string | number
  ) => GsapTimeline;
  call: (callback: () => void, params?: unknown[], position?: string | number) => GsapTimeline;
  kill: () => void;
}

export interface GsapApi {
  registerPlugin: (...plugins: unknown[]) => void;
  timeline: (vars?: Record<string, unknown>) => GsapTimeline;
  to: (targets: unknown, vars: Record<string, unknown>) => GsapTimeline;
  fromTo: (
    targets: unknown,
    fromVars: Record<string, unknown>,
    toVars: Record<string, unknown>
  ) => GsapTimeline;
  set: (targets: unknown, vars: Record<string, unknown>) => void;
  killTweensOf: (targets: unknown) => void;
  context: (func: () => void, scope?: unknown) => { revert: () => void };
}

export interface ScrollTriggerApi {
  batch: (targets: unknown, vars: Record<string, unknown>) => Array<{ kill: () => void }>;
  refresh: () => void;
}

declare global {
  interface Window {
    gsap?: GsapApi;
    ScrollTrigger?: ScrollTriggerApi;
  }
}

let scrollTriggerRegistered = false;

export function getGsap(): GsapApi | null {
  if (typeof window === 'undefined' || !window.gsap) return null;
  if (window.ScrollTrigger && !scrollTriggerRegistered) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    scrollTriggerRegistered = true;
  }
  return window.gsap;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/* ----------------------------------------------------------------------------
 * 0. PORTADA CINEMATOGRÁFICA: ENTRADA TIPO PELÍCULA + KEN BURNS
 * Orquesta apertura de escena, títulos escalonados, brillo del sello y respiración de cámara.
 * ---------------------------------------------------------------------------- */
export interface IntroAnimationRefs {
  headerEl: HTMLElement | null;
  kickerEl: HTMLElement | null;
  headlineEl: HTMLElement | null;
  subcopyEl: HTMLElement | null;
  ctaEl: HTMLElement | null;
  frameEl: HTMLElement | null;
  mediaEl: HTMLElement | null;
  captionEl: HTMLElement | null;
  footerEl: HTMLElement | null;
  glowEl: HTMLElement | null;
}

export function animateIntroEntrance(refs: IntroAnimationRefs): () => void {
  const gsap = getGsap();
  const textTargets = [
    refs.headerEl,
    refs.kickerEl,
    refs.headlineEl,
    refs.subcopyEl,
    refs.ctaEl,
    refs.footerEl,
    refs.captionEl,
  ].filter((el): el is HTMLElement => Boolean(el));

  if (!gsap || prefersReducedMotion()) {
    textTargets.forEach((el) => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    if (refs.frameEl) {
      refs.frameEl.style.opacity = '1';
      refs.frameEl.style.transform = 'none';
    }
    return () => {};
  }

  gsap.killTweensOf([...textTargets, refs.frameEl, refs.mediaEl, refs.glowEl].filter(Boolean));

  const tl = gsap.timeline();

  if (refs.glowEl) {
    tl.fromTo(
      refs.glowEl,
      { opacity: 0, scale: 0.85 },
      { opacity: 1, scale: 1, duration: 1.35, ease: 'power2.out' },
      0
    );
  }

  if (refs.frameEl) {
    tl.fromTo(
      refs.frameEl,
      { opacity: 0, scale: 0.94, y: 26, willChange: 'transform, opacity' },
      {
        opacity: 1,
        scale: 1,
        y: 0,
        duration: 1.05,
        ease: 'expo.out',
        clearProps: 'willChange',
      },
      0.08
    );
  }

  if (refs.mediaEl) {
    tl.fromTo(
      refs.mediaEl,
      { scale: 1.12 },
      {
        scale: 1.01,
        duration: 3.4,
        ease: 'power1.out',
        clearProps: 'willChange',
      },
      0.08
    );
  }

  if (refs.headerEl) {
    tl.fromTo(
      refs.headerEl,
      { opacity: 0, y: -10 },
      { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out', clearProps: 'transform,opacity' },
      0.06
    );
  }

  if (refs.kickerEl) {
    tl.fromTo(
      refs.kickerEl,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.62, ease: 'power3.out', clearProps: 'transform,opacity' },
      0.2
    );
  }

  if (refs.headlineEl) {
    tl.fromTo(
      refs.headlineEl,
      { opacity: 0, y: 26 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'expo.out',
        clearProps: 'transform,opacity',
      },
      0.3
    );
  }

  if (refs.subcopyEl) {
    tl.fromTo(
      refs.subcopyEl,
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.72, ease: 'power3.out', clearProps: 'transform,opacity' },
      0.48
    );
  }

  if (refs.ctaEl) {
    tl.fromTo(
      refs.ctaEl,
      { opacity: 0, y: 16, scale: 0.94 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.68,
        ease: 'back.out(1.35)',
        clearProps: 'transform,opacity',
      },
      0.62
    );
  }

  if (refs.captionEl) {
    tl.fromTo(
      refs.captionEl,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.65, ease: 'power2.out', clearProps: 'transform,opacity' },
      0.68
    );
  }

  if (refs.footerEl) {
    tl.fromTo(
      refs.footerEl,
      { opacity: 0, y: 8 },
      { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out', clearProps: 'transform,opacity' },
      0.76
    );
  }

  return () => {
    tl.kill();
    textTargets.forEach((el) => {
      gsap.set(el, { opacity: 1, clearProps: 'transform,opacity,willChange' });
    });
    if (refs.frameEl) {
      gsap.set(refs.frameEl, { opacity: 1, clearProps: 'transform,opacity,willChange' });
    }
  };
}

export function animateIntroExitBeforeCurtain(rootEl: HTMLElement | null): () => void {
  const gsap = getGsap();
  if (!gsap || !rootEl || prefersReducedMotion()) {
    return () => {};
  }

  const tween = gsap.to(rootEl, {
    scale: 1.02,
    opacity: 0.45,
    duration: 0.68,
    ease: 'power2.inOut',
    clearProps: 'willChange',
  });

  return () => {
    tween.kill();
    gsap.set(rootEl, { opacity: 1, scale: 1, clearProps: 'transform,opacity' });
  };
}

/* ----------------------------------------------------------------------------
 * 1. TIMELINE: TRANSICIÓN ROMÁNTICA / CINEMATOGRÁFICA ENTRE ESCENAS
 * - 'intro': Telón teatral de dos hojas que cierra suavemente sobre la portada,
 *   cambia al capítulo de la carta y se abre despacio hacia ambos lados.
 * - 'chapter': Velo suave y lento entre capítulos sin cortes bruscos.
 * ---------------------------------------------------------------------------- */
export interface CurtainOverlayRefs {
  backdropEl: HTMLElement | null;
  leftCurtainEl?: HTMLElement | null;
  rightCurtainEl?: HTMLElement | null;
  contentEl: HTMLElement | null;
  lineEl: HTMLElement | null;
  kickerEl: HTMLElement | null;
  titleEl: HTMLElement | null;
}

export function animateRomanticCurtainTransition(
  refs: CurtainOverlayRefs,
  variant: 'intro' | 'chapter',
  onMidpointSwap: () => void,
  onComplete: () => void
): () => void {
  const gsap = getGsap();
  if (!gsap || !refs.backdropEl || prefersReducedMotion()) {
    onMidpointSwap();
    onComplete();
    return () => {};
  }

  const allTargets = [
    refs.backdropEl,
    refs.leftCurtainEl,
    refs.rightCurtainEl,
    refs.contentEl,
    refs.lineEl,
    refs.kickerEl,
    refs.titleEl,
  ].filter(Boolean);
  gsap.killTweensOf(allTargets);

  let swapped = false;
  let finished = false;
  const doSwap = () => {
    if (swapped) return;
    swapped = true;
    onMidpointSwap();
  };
  const doFinish = () => {
    if (finished) return;
    finished = true;
    onComplete();
  };

  const tl = gsap.timeline({ onComplete: doFinish });

  if (variant === 'intro' && refs.leftCurtainEl && refs.rightCurtainEl) {
    const closeDur = 0.78;
    const holdDur = 0.65;
    const openDur = 1.65;

    // Fase 1: Las dos hojas del telón se juntan suavemente desde ambos lados
    tl.fromTo(
      refs.leftCurtainEl,
      { xPercent: -102, willChange: 'transform' },
      { xPercent: 0, duration: closeDur, ease: 'power2.inOut' },
      0
    );

    tl.fromTo(
      refs.rightCurtainEl,
      { xPercent: 102, willChange: 'transform' },
      { xPercent: 0, duration: closeDur, ease: 'power2.inOut' },
      0
    );

    if (refs.contentEl) {
      tl.fromTo(
        refs.contentEl,
        { opacity: 0, y: 14, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.65, ease: 'power2.out' },
        0.24
      );
    }

    if (refs.lineEl) {
      tl.fromTo(
        refs.lineEl,
        { scaleX: 0 },
        { scaleX: 1, duration: 0.7, ease: 'power2.out' },
        0.34
      );
    }

    // Punto medio: detrás del telón cerrado se cambia de Portada -> La carta
    tl.call(doSwap, [], closeDur + 0.08);

    // Fase 2: El título se disuelve con calma y el telón se abre hacia los lados
    const openStart = closeDur + holdDur;
    if (refs.contentEl) {
      tl.to(
        refs.contentEl,
        {
          opacity: 0,
          scale: 1.02,
          duration: 0.58,
          ease: 'power2.inOut',
        },
        openStart
      );
    }

    tl.to(
      refs.leftCurtainEl,
      {
        xPercent: -105,
        duration: openDur,
        ease: 'power2.inOut',
        clearProps: 'transform,willChange',
      },
      openStart + 0.14
    );

    tl.to(
      refs.rightCurtainEl,
      {
        xPercent: 105,
        duration: openDur,
        ease: 'power2.inOut',
        clearProps: 'transform,willChange',
      },
      openStart + 0.14
    );

    tl.to(
      refs.backdropEl,
      {
        opacity: 0,
        duration: 0.45,
        ease: 'power2.out',
        clearProps: 'opacity',
      },
      openStart + openDur - 0.25
    );

    return () => {
      tl.kill();
      doSwap();
      doFinish();
    };
  }

  // Transiciones suaves y lentas entre capítulos
  const enterDur = 0.62;
  const holdDur = 0.36;
  const exitDur = 0.88;

  tl.fromTo(
    refs.backdropEl,
    {
      opacity: 0,
      scale: 1.01,
      willChange: 'opacity, transform',
    },
    {
      opacity: 1,
      scale: 1,
      duration: enterDur,
      ease: 'power2.out',
    },
    0
  );

  if (refs.contentEl) {
    tl.fromTo(
      refs.contentEl,
      { opacity: 0, y: 14, scale: 0.98 },
      { opacity: 1, y: 0, scale: 1, duration: enterDur, ease: 'power2.out' },
      0.1
    );
  }

  if (refs.lineEl) {
    tl.fromTo(
      refs.lineEl,
      { scaleX: 0 },
      { scaleX: 1, duration: enterDur + 0.12, ease: 'power2.out' },
      0.18
    );
  }

  const swapAt = enterDur + holdDur * 0.45;
  tl.call(doSwap, [], swapAt);

  const liftStart = enterDur + holdDur;
  if (refs.contentEl) {
    tl.to(
      refs.contentEl,
      {
        opacity: 0,
        y: -10,
        scale: 1.01,
        duration: exitDur * 0.68,
        ease: 'power2.inOut',
      },
      liftStart
    );
  }

  tl.to(
    refs.backdropEl,
    {
      opacity: 0,
      yPercent: -3,
      duration: exitDur,
      ease: 'power2.inOut',
      clearProps: 'transform,opacity,willChange',
    },
    liftStart + 0.08
  );

  return () => {
    tl.kill();
    doSwap();
    doFinish();
  };
}

export function animateSectionExit(
  container: HTMLElement | null,
  direction: 'forward' | 'backward' | 'none',
  onComplete: () => void
): () => void {
  const gsap = getGsap();
  if (!gsap || !container || prefersReducedMotion()) {
    onComplete();
    return () => {};
  }

  gsap.killTweensOf(container);
  const exitX = direction === 'forward' ? -14 : direction === 'backward' ? 14 : 0;
  let completed = false;
  const finish = () => {
    if (completed) return;
    completed = true;
    onComplete();
  };

  const tl = gsap.timeline({ onComplete: finish });
  tl.to(container, {
    opacity: 0,
    y: -8,
    x: exitX,
    scale: 0.99,
    duration: 0.48,
    ease: 'power2.inOut',
    clearProps: 'transform',
  });

  return () => {
    tl.kill();
    if (!completed && container) {
      gsap.set(container, { opacity: 1, clearProps: 'transform,opacity,willChange' });
    }
  };
}

export function animateSectionEnter(
  container: HTMLElement | null,
  direction: 'forward' | 'backward' | 'none'
): () => void {
  const gsap = getGsap();
  if (!gsap || !container || prefersReducedMotion()) {
    if (container) {
      container.style.opacity = '1';
      container.style.transform = 'none';
    }
    return () => {};
  }

  gsap.killTweensOf(container);
  const enterX = direction === 'forward' ? 16 : direction === 'backward' ? -16 : 0;
  const tween = gsap.fromTo(
    container,
    {
      opacity: 0,
      y: 16,
      x: enterX,
      scale: 0.99,
      willChange: 'transform, opacity',
    },
    {
      opacity: 1,
      y: 0,
      x: 0,
      scale: 1,
      duration: 0.95,
      ease: 'power2.out',
      clearProps: 'transform,opacity,willChange',
    }
  );

  return () => {
    tween.kill();
    gsap.set(container, { opacity: 1, clearProps: 'transform,opacity,willChange' });
  };
}

/* ----------------------------------------------------------------------------
 * 2. TIMELINE: REVELADO PROGRESIVO DE LA CARTA (4 PARTES)
 * Ritmo pausado, suave y contemplativo para leer sin prisa.
 * ---------------------------------------------------------------------------- */
export function animateLetterStanza(stanzaEl: HTMLElement | null): () => void {
  const gsap = getGsap();
  if (!gsap || !stanzaEl || prefersReducedMotion()) {
    if (stanzaEl) {
      stanzaEl.style.opacity = '1';
      stanzaEl.style.transform = 'none';
      stanzaEl.querySelectorAll<HTMLElement>('.gsap-stanza-line').forEach((line) => {
        line.style.opacity = '1';
        line.style.transform = 'none';
      });
    }
    return () => {};
  }

  const lines = Array.from(stanzaEl.querySelectorAll<HTMLElement>('.gsap-stanza-line'));
  gsap.killTweensOf([stanzaEl, ...lines]);

  const tl = gsap.timeline();

  tl.fromTo(
    stanzaEl,
    { opacity: 0, y: 14, scale: 0.992, willChange: 'transform, opacity' },
    {
      opacity: 1,
      y: 0,
      scale: 1,
      duration: 0.78,
      ease: 'power2.out',
      clearProps: 'transform,opacity,willChange',
    }
  );

  if (lines.length > 0) {
    tl.fromTo(
      lines,
      { opacity: 0, y: 8 },
      {
        opacity: 1,
        y: 0,
        duration: 0.68,
        stagger: 0.12,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      },
      '-=0.45'
    );
  }

  return () => {
    tl.kill();
    gsap.set(stanzaEl, { opacity: 1, clearProps: 'transform,opacity,willChange' });
    if (lines.length > 0) {
      gsap.set(lines, { opacity: 1, clearProps: 'transform,opacity' });
    }
  };
}

/* ----------------------------------------------------------------------------
 * 3. TIMELINES: BOTTOM SHEETS (ENTRADA, SALIDA Y REBOTE DE ARRASTRE)
 * Deslizamiento suave y pausado tanto al abrir como al cerrar.
 * ---------------------------------------------------------------------------- */
export function animateBottomSheetOpen(
  backdropEl: HTMLElement | null,
  sheetEl: HTMLElement | null
): () => void {
  const gsap = getGsap();
  if (!gsap || !backdropEl || !sheetEl || prefersReducedMotion()) {
    return () => {};
  }

  const isMobile = window.innerWidth < 768;
  const tl = gsap.timeline();

  tl.fromTo(
    backdropEl,
    { opacity: 0 },
    { opacity: 1, duration: 0.48, ease: 'power2.out' },
    0
  );

  tl.fromTo(
    sheetEl,
    isMobile
      ? { yPercent: 100, opacity: 0.88, willChange: 'transform, opacity' }
      : { y: 32, scale: 0.975, opacity: 0, willChange: 'transform, opacity' },
    {
      yPercent: 0,
      y: 0,
      scale: 1,
      opacity: 1,
      duration: 0.72,
      ease: 'power3.out',
      clearProps: 'willChange',
    },
    0.04
  );

  return () => tl.kill();
}

export function animateBottomSheetClose(
  backdropEl: HTMLElement | null,
  sheetEl: HTMLElement | null,
  onComplete: () => void
): () => void {
  const gsap = getGsap();
  if (!gsap || !backdropEl || !sheetEl || prefersReducedMotion()) {
    onComplete();
    return () => {};
  }

  const isMobile = window.innerWidth < 768;
  const tl = gsap.timeline({ onComplete });

  tl.to(
    sheetEl,
    isMobile
      ? {
          yPercent: 100,
          opacity: 0.65,
          duration: 0.44,
          ease: 'power2.inOut',
        }
      : {
          y: 22,
          scale: 0.98,
          opacity: 0,
          duration: 0.42,
          ease: 'power2.inOut',
        },
    0
  );

  tl.to(
    backdropEl,
    { opacity: 0, duration: 0.42, ease: 'power2.inOut' },
    0.04
  );

  return () => tl.kill();
}

export function animateBottomSheetSnapBack(sheetEl: HTMLElement | null): void {
  const gsap = getGsap();
  if (!gsap || !sheetEl || prefersReducedMotion()) {
    if (sheetEl) sheetEl.style.transform = '';
    return;
  }
  gsap.to(sheetEl, {
    y: 0,
    duration: 0.48,
    ease: 'power2.out',
    clearProps: 'transform',
  });
}

/* ----------------------------------------------------------------------------
 * 4. TIMELINE: DESBLOQUEO EMOCIONAL DE SORPRESAS
 * Secuencia suave y delicada al revelar cada sorpresa.
 * ---------------------------------------------------------------------------- */
export function animateGiftUnlock(cardEl: HTMLElement | null): () => void {
  const gsap = getGsap();
  if (!gsap || !cardEl || prefersReducedMotion()) {
    return () => {};
  }

  const iconEl = cardEl.querySelector('.gsap-gift-icon');
  const contentEl = cardEl.querySelector('.gsap-gift-content');
  const haloEl = cardEl.querySelector('.gsap-gift-halo');

  const tl = gsap.timeline();

  tl.fromTo(
    cardEl,
    { scale: 0.97, willChange: 'transform' },
    {
      scale: 1,
      duration: 0.72,
      ease: 'power2.out',
      clearProps: 'transform,willChange',
    },
    0
  );

  if (iconEl) {
    tl.fromTo(
      iconEl,
      { scale: 0.72, rotation: -10, opacity: 0.45 },
      {
        scale: 1,
        rotation: 0,
        opacity: 1,
        duration: 0.68,
        ease: 'power2.out',
        clearProps: 'transform',
      },
      0.06
    );
  }

  if (contentEl) {
    tl.fromTo(
      contentEl,
      { opacity: 0.35, y: 8 },
      {
        opacity: 1,
        y: 0,
        duration: 0.64,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      },
      0.12
    );
  }

  if (haloEl) {
    tl.fromTo(
      haloEl,
      { opacity: 0.52, scale: 0.94 },
      {
        opacity: 0,
        scale: 1.05,
        duration: 0.92,
        ease: 'power2.out',
        clearProps: 'transform',
      },
      0.04
    );
  }

  return () => {
    tl.kill();
    gsap.set(cardEl, { opacity: 1, clearProps: 'transform,willChange' });
    if (contentEl) gsap.set(contentEl, { opacity: 1, clearProps: 'transform,opacity' });
    if (iconEl) gsap.set(iconEl, { opacity: 1, clearProps: 'transform,opacity' });
  };
}

/* ----------------------------------------------------------------------------
 * 5. TIMELINE: GLOBOS DE CANTOYA (CIERRE EMOCIONAL)
 * Subida orgánica lenta con stagger + balanceo lateral hasta lo más alto del cuadro.
 * ---------------------------------------------------------------------------- */
export interface LanternBurstOptions {
  containerHeightPx?: number;
  launchBottomPx?: number;
}

export function animateLanternBurst(
  lanternEls: HTMLElement[],
  options?: LanternBurstOptions
): () => void {
  const gsap = getGsap();
  if (!gsap || lanternEls.length === 0 || prefersReducedMotion()) {
    return () => {};
  }

  const containerHeightPx = options?.containerHeightPx ?? 760;
  const launchBottomPx = options?.launchBottomPx ?? 20;
  const tweens: GsapTimeline[] = [];

  lanternEls.forEach((el, idx) => {
    const plan = computeLanternFlightPlan({
      containerHeightPx,
      launchBottomPx,
      index: idx,
    });
    const delay = idx * 0.24;
    const tl = gsap.timeline({ delay });

    // Encendido cálido inmediato al despegar
    tl.fromTo(
      el,
      { opacity: 0, scale: 0.72, willChange: 'transform, opacity' },
      {
        opacity: 0.96,
        scale: 1,
        duration: 0.68,
        ease: 'power2.out',
      },
      0
    );

    // Ascenso continuo hasta rebasar la parte superior del cuadro de cierre
    tl.fromTo(
      el,
      { y: 24 },
      {
        y: -plan.riseDistancePx,
        scale: 1.04,
        duration: plan.durationSec,
        ease: 'sine.out',
        clearProps: 'willChange',
      },
      0
    );

    // Balanceo orgánico con la brisa de la noche
    tl.to(
      el,
      {
        x: plan.swayX,
        rotation: plan.tiltDeg,
        duration: plan.durationSec * 0.34,
        ease: 'sine.inOut',
        repeat: 2,
        yoyo: true,
      },
      0
    );

    // Desvanecimiento suave únicamente al llegar arriba del cuadro de cierre
    tl.to(
      el,
      {
        opacity: 0,
        duration: plan.fadeOutDurationSec,
        ease: 'power2.inOut',
      },
      plan.fadeOutStartSec
    );

    tweens.push(tl);
  });

  return () => {
    tweens.forEach((t) => t.kill());
  };
}

/* ----------------------------------------------------------------------------
 * 6. FAB Y SNACKBARS
 * ---------------------------------------------------------------------------- */
export function animateFabChange(fabEl: HTMLElement | null): () => void {
  const gsap = getGsap();
  if (!gsap || !fabEl || prefersReducedMotion()) {
    return () => {};
  }

  const iconEl = fabEl.querySelector('.gsap-fab-icon');
  const tl = gsap.timeline();

  tl.fromTo(
    fabEl,
    { scale: 0.92, y: 6, opacity: 0.5, willChange: 'transform, opacity' },
    {
      scale: 1,
      y: 0,
      opacity: 1,
      duration: 0.56,
      ease: 'power2.out',
      clearProps: 'transform,willChange',
    }
  );

  if (iconEl) {
    tl.fromTo(
      iconEl,
      { rotation: -14, scale: 0.9 },
      {
        rotation: 0,
        scale: 1,
        duration: 0.56,
        ease: 'power2.out',
        clearProps: 'transform',
      },
      0
    );
  }

  return () => {
    tl.kill();
    gsap.set(fabEl, { opacity: 1, clearProps: 'transform,opacity,willChange' });
    if (iconEl) gsap.set(iconEl, { clearProps: 'transform' });
  };
}

export function animateSnackbarIn(el: HTMLElement | null): () => void {
  const gsap = getGsap();
  if (!gsap || !el || prefersReducedMotion()) {
    return () => {};
  }

  const tween = gsap.fromTo(
    el,
    { opacity: 0, y: 14, scale: 0.97, willChange: 'transform, opacity' },
    {
      opacity: 1,
      y: 0,
      scale: 1,
      duration: 0.52,
      ease: 'power2.out',
      clearProps: 'transform,opacity,willChange',
    }
  );

  return () => {
    tween.kill();
    gsap.set(el, { opacity: 1, clearProps: 'transform,opacity,willChange' });
  };
}

export function animateSnackbarOut(
  el: HTMLElement | null,
  onComplete: () => void
): () => void {
  const gsap = getGsap();
  if (!gsap || !el || prefersReducedMotion()) {
    onComplete();
    return () => {};
  }

  const tween = gsap.to(el, {
    opacity: 0,
    y: 10,
    scale: 0.97,
    duration: 0.36,
    ease: 'power2.inOut',
    onComplete,
  });

  return () => tween.kill();
}

/* ----------------------------------------------------------------------------
 * 7. TARJETAS EN VIEWPORT (RECUERDOS, MÚSICA Y SORPRESAS)
 * Aparición suave y escalonada sin saltos bruscos.
 * ---------------------------------------------------------------------------- */
export function animateCardsBatch(
  container: HTMLElement | null,
  selector: string
): () => void {
  const gsap = getGsap();
  if (!container) return () => {};

  const cards = Array.from(container.querySelectorAll<HTMLElement>(selector));
  if (cards.length === 0) return () => {};

  if (!gsap || prefersReducedMotion()) {
    cards.forEach((card) => {
      card.style.opacity = '1';
      card.style.transform = 'none';
    });
    return () => {};
  }

  gsap.killTweensOf(cards);
  const tween = gsap.fromTo(
    cards,
    { opacity: 0, y: 14 },
    {
      opacity: 1,
      y: 0,
      duration: 0.76,
      stagger: 0.08,
      ease: 'power2.out',
      clearProps: 'transform,opacity',
    }
  );

  return () => {
    tween.kill();
    gsap.set(cards, { opacity: 1, clearProps: 'transform,opacity' });
  };
}

/* ----------------------------------------------------------------------------
 * 8. BARRAS DE PROGRESO CON GSAP (scaleX GPU-only)
 * ---------------------------------------------------------------------------- */
export function animateProgressBar(barEl: HTMLElement | null, ratio: number): void {
  const gsap = getGsap();
  const clamped = Math.max(0, Math.min(1, ratio));
  if (!barEl) return;
  if (!gsap || prefersReducedMotion()) {
    barEl.style.transform = `scaleX(${clamped})`;
    return;
  }
  gsap.to(barEl, {
    scaleX: clamped,
    duration: 0.68,
    ease: 'power2.out',
  });
}

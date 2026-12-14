export interface LanternFlightPlan {
  startBottomPx: number;
  riseDistancePx: number;
  durationSec: number;
  fadeOutStartSec: number;
  fadeOutDurationSec: number;
  swayX: number;
  tiltDeg: number;
}

export interface ComputeLanternFlightInput {
  containerHeightPx: number;
  launchBottomPx?: number;
  index: number;
  lanternHeightPx?: number;
}

/**
 * Calcula la trayectoria de un globo de cantoya para que despegue cerca del botón
 * de lanzamiento (sin quedar oculto bajo la foto en móvil) y ascienda hasta
 * rebasar el borde superior del cuadro de cierre.
 */
export function computeLanternFlightPlan({
  containerHeightPx,
  launchBottomPx = 20,
  index,
  lanternHeightPx = 76,
}: ComputeLanternFlightInput): LanternFlightPlan {
  const safeHeight =
    Number.isFinite(containerHeightPx) && containerHeightPx > 0
      ? Math.max(420, Math.round(containerHeightPx))
      : 760;

  const clampedLaunch =
    Number.isFinite(launchBottomPx)
      ? Math.max(12, Math.min(Math.round(safeHeight * 0.56), Math.round(launchBottomPx)))
      : 20;

  const staggerBottom = (index % 3) * 14 - 14;
  const startBottomPx = Math.max(12, clampedLaunch + staggerBottom);

  const extraClearancePx = 56 + (index % 3) * 32;
  const riseDistancePx = Math.max(
    480,
    safeHeight - startBottomPx + lanternHeightPx + extraClearancePx
  );

  const baseDuration = Math.min(11.4, Math.max(6.8, riseDistancePx / 108));
  const durationSec = Number((baseDuration + (index % 3) * 0.55).toFixed(2));
  const fadeOutDurationSec = Number(Math.min(1.4, durationSec * 0.16).toFixed(2));
  const fadeOutStartSec = Number(
    Math.max(durationSec * 0.72, durationSec - fadeOutDurationSec).toFixed(2)
  );

  const swayDirection = index % 2 === 0 ? 1 : -1;
  const swayX = swayDirection * (16 + (index % 3) * 6);
  const tiltDeg = swayDirection * 4.2;

  return {
    startBottomPx,
    riseDistancePx,
    durationSec,
    fadeOutStartSec,
    fadeOutDurationSec,
    swayX,
    tiltDeg,
  };
}

export interface CelestialLanternFlightPlan {
  startBottomPx: number;
  riseDistancePx: number;
  leg1Y: number;
  leg2Y: number;
  leg3Y: number;
}

/**
 * Calcula la trayectoria del globo rosado-lavanda atrapable para que recorra
 * todo el cuadro de cierre desde la zona del botón hasta rebasar la parte superior.
 */
export function computeCelestialLanternFlightPlan(
  containerHeightPx: number,
  launchBottomPx = 24
): CelestialLanternFlightPlan {
  const safeHeight =
    Number.isFinite(containerHeightPx) && containerHeightPx > 0
      ? Math.max(420, Math.round(containerHeightPx))
      : 760;

  const startBottomPx = Number.isFinite(launchBottomPx)
    ? Math.max(16, Math.min(Math.round(safeHeight * 0.56), Math.round(launchBottomPx)))
    : 24;

  const riseDistancePx = Math.max(520, safeHeight - startBottomPx + 110);

  return {
    startBottomPx,
    riseDistancePx,
    leg1Y: -Math.round(riseDistancePx * 0.22),
    leg2Y: -Math.round(riseDistancePx * 0.66),
    leg3Y: -riseDistancePx,
  };
}

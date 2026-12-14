import React, { useId } from 'react';
import type { GiftItem } from '../data/jaquiContent';

/**
 * Ilustración lineal minimalista de una mandarina con hoja.
 * Hilo visual sutil de "Si la vida te da mandarinas".
 */
export function TangerineMark({
  className = 'w-6 h-6',
  filled = false,
}: {
  className?: string;
  filled?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle
        cx="15.5"
        cy="18"
        r="9.5"
        fill={filled ? '#D96B27' : 'none'}
        fillOpacity={filled ? 0.16 : 0}
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M15.5 8.5C15.5 6.3 17 4.5 19.2 4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M16.2 7.8C19.5 6.8 23.2 7.8 24.5 10.6C21.4 11.4 18.2 10.6 16.2 7.8Z"
        fill={filled ? '#2F5D46' : 'none'}
        fillOpacity={filled ? 0.25 : 0}
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M12.2 14.5C11.4 16 11.4 18.3 12.2 20"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.55"
      />
    </svg>
  );
}

/**
 * Motivos minimalistas de línea fina para cada regalo.
 * Incluye guiños sutiles a Cinnamoroll, Tony Stark, cantoya, rompecabezas, etc.
 */
export function GiftMotifIcon({
  motif,
  className = 'w-6 h-6',
}: {
  motif: GiftItem['motif'];
  className?: string;
}) {
  switch (motif) {
    case 'cinnamoroll':
      // Silueta clásica de Cinnamoroll: orejas largas suaves, ojos bajos y boquita en ω
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M10.5 13C7.2 10.8 3.2 11.8 2.4 15.2C1.7 18.2 4.2 21 7.2 20.5C9.2 20.1 10.4 18.2 11 16.5"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M21.5 13C24.8 10.8 28.8 11.8 29.6 15.2C30.3 18.2 27.8 21 24.8 20.5C22.8 20.1 21.6 18.2 21 16.5"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M16 10.5C20.4 10.5 23 13 23.2 16.2C23.4 19.4 20.8 22.5 16 22.5C11.2 22.5 8.6 19.4 8.8 16.2C9 13 11.6 10.5 16 10.5Z"
            stroke="currentColor"
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <ellipse cx="12.5" cy="17.2" rx="0.95" ry="1.25" fill="currentColor" />
          <ellipse cx="19.5" cy="17.2" rx="0.95" ry="1.25" fill="currentColor" />
          <path
            d="M14.7 18.8C15.1 19.7 15.8 19.6 16 18.9C16.2 19.6 16.9 19.7 17.3 18.8"
            stroke="currentColor"
            strokeWidth="1.15"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'tonystark':
      // Núcleo geométrico minimalista tipo Reactor Arc
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <circle cx="16" cy="16" r="10" stroke="currentColor" strokeWidth="1.5" />
          <polygon
            points="16,10 21.5,20 10.5,20"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="16" cy="16.5" r="2" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      );
    case 'cantoya':
      // Globo de cantoya con el sol de Enredados al centro
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M9.5 10.5C9.5 6.8 12.4 4.5 16 4.5C19.6 4.5 22.5 6.8 22.5 10.5L20.4 23H11.6L9.5 10.5Z"
            stroke="currentColor"
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <path d="M12.5 26H19.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          {/* Sol real simplificado al centro del globo */}
          <circle cx="16" cy="14.5" r="2.2" stroke="currentColor" strokeWidth="1.2" />
          <path
            d="M16 9.6V11.1M16 17.9V19.4M11.1 14.5H12.6M19.4 14.5H20.9M12.6 11.1L13.7 12.2M18.3 16.8L19.4 17.9M19.4 11.1L18.3 12.2M13.7 16.8L12.6 17.9"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'smartwatch':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M12.5 5H19.5L20.5 9H11.5L12.5 5Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M11.5 23H20.5L19.5 27H12.5L11.5 23Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
          <rect x="9" y="9" width="14" height="14" rx="3.5" stroke="currentColor" strokeWidth="1.5" />
          <path d="M16 13V16L18.5 17.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'coser':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M7 24H25M9 24V13C9 11.3 10.3 10 12 10H23C24.1 10 25 10.9 25 12V24"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M14 14.5V19" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="21" cy="14" r="1.4" fill="currentColor" />
          <path d="M17 10V7.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'rosca':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <ellipse cx="16" cy="16.5" rx="10" ry="7.5" stroke="currentColor" strokeWidth="1.5" />
          <ellipse cx="16" cy="16.5" rx="4" ry="2.6" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="11.5" cy="12" r="1.1" fill="currentColor" />
          <circle cx="20.5" cy="12" r="1.1" fill="currentColor" />
          <circle cx="16" cy="21.5" r="1.1" fill="currentColor" />
        </svg>
      );
    case 'botella':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M13 5H19V8.5L22 12.5V25C22 26.1 21.1 27 20 27H12C10.9 27 10 26.1 10 25V12.5L13 8.5V5Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M13.5 18L18.5 15" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M13.5 22L18.5 19" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case 'colorear':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <rect x="6" y="7" width="20" height="18" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
          <path d="M16 7V25M6 16H26" stroke="currentColor" strokeWidth="1.3" />
          <rect x="9.5" y="10.5" width="3" height="3" fill="currentColor" opacity="0.45" />
          <rect x="19.5" y="19.5" width="3" height="3" fill="currentColor" opacity="0.45" />
        </svg>
      );
    case 'pastel':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M7 18H25V25H7V18Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M10 18V14H22V18" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M16 14V10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="16" cy="7.5" r="1.4" fill="currentColor" />
        </svg>
      );
    case 'maquillaje':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <rect x="9" y="15" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.5" />
          <path d="M13 15V9.5L19 7.5V15" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      );
    case 'ropa':
    default:
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M11 7L16 10L21 7L26 11L23 15L21 13.5V25H11V13.5L9 15L6 11L11 7Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

interface StarSpec {
  top?: string;
  bottom?: string;
  left?: string;
  right?: string;
  sizeClass: string;
  delay: string;
  duration: string;
  hideOnSmall?: boolean;
}

const BEIGE_TWINKLE_STARS: StarSpec[] = [
  { top: '9%', left: '7%', sizeClass: 'w-3 h-3', delay: '0s', duration: '6.2s' },
  { top: '16%', left: '24%', sizeClass: 'w-2 h-2', delay: '-1.8s', duration: '7.4s', hideOnSmall: true },
  { top: '12%', right: '19%', sizeClass: 'w-2.5 h-2.5', delay: '-3.1s', duration: '6.8s' },
  { top: '24%', right: '6%', sizeClass: 'w-3.5 h-3.5', delay: '-0.9s', duration: '7.8s' },
  { top: '36%', left: '4%', sizeClass: 'w-2.5 h-2.5', delay: '-2.6s', duration: '6.5s' },
  { top: '42%', right: '11%', sizeClass: 'w-2 h-2', delay: '-4.2s', duration: '7.1s', hideOnSmall: true },
  { top: '57%', right: '5%', sizeClass: 'w-3 h-3', delay: '-1.4s', duration: '6.6s' },
  { top: '63%', left: '9%', sizeClass: 'w-2 h-2', delay: '-3.8s', duration: '8.2s', hideOnSmall: true },
  { bottom: '29%', left: '4%', sizeClass: 'w-3 h-3', delay: '-2.1s', duration: '7.0s' },
  { bottom: '18%', left: '19%', sizeClass: 'w-2.5 h-2.5', delay: '-4.9s', duration: '6.4s', hideOnSmall: true },
  { bottom: '15%', right: '8%', sizeClass: 'w-3 h-3', delay: '-0.6s', duration: '7.5s' },
  { bottom: '8%', right: '26%', sizeClass: 'w-2 h-2', delay: '-3.4s', duration: '6.9s', hideOnSmall: true },
];

function TwinkleStarSvg({ className = 'w-3 h-3' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z" />
    </svg>
  );
}

/**
 * Partículas ambientales muy sutiles de hojas de mandarina, motas cálidas y
 * pequeñas estrellas que titilan suavemente en el fondo beige.
 * Se ocultan o pausan automáticamente cuando prefers-reduced-motion está activo.
 */
export function TangerineAtmosphere({ darkSurface = false }: { darkSurface?: boolean }) {
  const dotColor = darkSurface ? 'bg-[#F3D5B5]/20' : 'bg-[#D96B27]/15';
  const leafColor = darkSurface ? 'text-[#F3D5B5]/25' : 'text-[#D96B27]/20';

  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden z-0"
      aria-hidden="true"
    >
      <div
        className={`absolute top-[14%] right-[8%] ${leafColor} animate-float-mandarina`}
      >
        <TangerineMark className="w-8 h-8" />
      </div>
      <div
        className={`hidden md:block absolute top-[48%] left-[5%] ${leafColor} animate-float-mandarina`}
        style={{ animationDelay: '-3.5s' }}
      >
        <TangerineMark className="w-6 h-6" />
      </div>
      <span
        className={`absolute top-[28%] left-[12%] w-1.5 h-1.5 rounded-full ${dotColor} animate-float-mandarina`}
        style={{ animationDelay: '-2s' }}
      />
      <span
        className={`absolute bottom-[22%] right-[14%] w-2 h-2 rounded-full ${dotColor} animate-float-mandarina`}
        style={{ animationDelay: '-5s' }}
      />

      {!darkSurface &&
        BEIGE_TWINKLE_STARS.map((star, index) => (
          <span
            key={index}
            className={`${star.hideOnSmall ? 'hidden sm:block' : 'block'} absolute text-[#C9852B] animate-star-twinkle`}
            style={{
              top: star.top,
              bottom: star.bottom,
              left: star.left,
              right: star.right,
              animationDelay: star.delay,
              animationDuration: star.duration,
            }}
          >
            <TwinkleStarSvg className={star.sizeClass} />
          </span>
        ))}
    </div>
  );
}

/**
 * Globo de cantoya luminoso inspirado en Enredados (Rapunzel) con el emblema del sol real.
 * Soporta variante dorada clásica ('golden') y variante especial atrapable rosado-lavanda ('celestial').
 */
export function RapunzelLantern({
  className = 'w-12 h-16',
  variant = 'golden',
}: {
  className?: string;
  variant?: 'golden' | 'celestial';
}) {
  const uid = useId().replace(/:/g, '');
  const bodyGradId = `cantoya-body-${uid}`;
  const glowGradId = `cantoya-glow-${uid}`;
  const flameGradId = `cantoya-flame-${uid}`;
  const isCelestial = variant === 'celestial';

  const shadowFilter = isCelestial
    ? 'drop-shadow(0 0 18px rgba(232, 121, 249, 0.85))'
    : 'drop-shadow(0 0 16px rgba(251, 191, 36, 0.72))';

  return (
    <svg
      viewBox="0 0 64 86"
      fill="none"
      className={className}
      aria-hidden="true"
      style={{ filter: shadowFilter }}
    >
      <defs>
        <radialGradient id={glowGradId} cx="50%" cy="60%" r="52%">
          <stop
            offset="0%"
            stopColor={isCelestial ? '#F5D0FE' : '#FEF08A'}
            stopOpacity="0.7"
          />
          <stop
            offset="55%"
            stopColor={isCelestial ? '#D946EF' : '#F59E0B'}
            stopOpacity="0.26"
          />
          <stop
            offset="100%"
            stopColor={isCelestial ? '#A855F7' : '#F59E0B'}
            stopOpacity="0"
          />
        </radialGradient>

        <radialGradient id={bodyGradId} cx="50%" cy="76%" r="72%">
          <stop offset="0%" stopColor={isCelestial ? '#FFF5FA' : '#FFFBEB'} />
          <stop offset="28%" stopColor={isCelestial ? '#F5C2E7' : '#FDE68A'} />
          <stop offset="68%" stopColor={isCelestial ? '#C084FC' : '#F59E0B'} />
          <stop offset="100%" stopColor={isCelestial ? '#7E22CE' : '#C25914'} />
        </radialGradient>

        <radialGradient id={flameGradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="50%" stopColor={isCelestial ? '#FDE68A' : '#FEF08A'} />
          <stop
            offset="100%"
            stopColor={isCelestial ? '#E879F9' : '#F59E0B'}
            stopOpacity="0"
          />
        </radialGradient>
      </defs>

      {/* Halo cálido suave alrededor del globo */}
      <ellipse cx="32" cy="44" rx="30" ry="36" fill={`url(#${glowGradId})`} />

      {/* Cuerpo de papel translúcido del globo de cantoya */}
      <path
        d="M15 17C15 9.5 22.5 5 32 5C41.5 5 49 9.5 49 17L52.5 46C53.2 55.5 47.5 66 42.5 70.5H21.5C16.5 66 10.8 55.5 11.5 46L15 17Z"
        fill={`url(#${bodyGradId})`}
        stroke={isCelestial ? '#FAE8FF' : '#FDE68A'}
        strokeOpacity={isCelestial ? '0.78' : '0.48'}
        strokeWidth={isCelestial ? '1.2' : '1'}
      />

      {/* Pliegues sutiles verticales del papel */}
      <path
        d="M23.5 7.5C21.5 25 21 48 24.5 70"
        stroke={isCelestial ? '#581C87' : '#9A3412'}
        strokeOpacity="0.22"
        strokeWidth="0.9"
      />
      <path
        d="M40.5 7.5C42.5 25 43 48 39.5 70"
        stroke={isCelestial ? '#581C87' : '#9A3412'}
        strokeOpacity="0.22"
        strokeWidth="0.9"
      />

      {/* Borde superior sutil */}
      <ellipse
        cx="32"
        cy="9"
        rx="11.5"
        ry="2.2"
        fill={isCelestial ? '#581C87' : '#9A3412'}
        fillOpacity="0.18"
      />

      {/* Emblema del sol real de Enredados pintado sobre el globo */}
      <g
        transform="translate(32 39)"
        fill={isCelestial ? '#FEF08A' : '#8A3410'}
        fillOpacity={isCelestial ? '0.96' : '0.8'}
      >
        {/* 8 rayos principales largos */}
        <polygon points="0,-16 2.1,-6.4 -2.1,-6.4" />
        <polygon points="0,16 2.1,6.4 -2.1,6.4" />
        <polygon points="16,0 6.4,2.1 6.4,-2.1" />
        <polygon points="-16,0 -6.4,2.1 -6.4,-2.1" />
        <polygon points="11.3,-11.3 5.7,-3.1 3.1,-5.7" />
        <polygon points="-11.3,-11.3 -3.1,-5.7 -5.7,-3.1" />
        <polygon points="11.3,11.3 3.1,5.7 5.7,3.1" />
        <polygon points="-11.3,11.3 -5.7,3.1 -3.1,5.7" />

        {/* 8 rayos intermedios delicados */}
        <polygon points="5.4,-11.2 3.1,-5.8 1.2,-6.5" opacity="0.82" />
        <polygon points="-5.4,-11.2 -1.2,-6.5 -3.1,-5.8" opacity="0.82" />
        <polygon points="5.4,11.2 1.2,6.5 3.1,5.8" opacity="0.82" />
        <polygon points="-5.4,11.2 -3.1,5.8 -1.2,6.5" opacity="0.82" />
        <polygon points="11.2,-5.4 6.5,-1.2 5.8,-3.1" opacity="0.82" />
        <polygon points="-11.2,-5.4 -5.8,-3.1 -6.5,-1.2" opacity="0.82" />
        <polygon points="11.2,5.4 5.8,3.1 6.5,1.2" opacity="0.82" />
        <polygon points="-11.2,5.4 -6.5,1.2 -5.8,3.1" opacity="0.82" />

        {/* Anillo y centro luminoso del sol */}
        <circle cx="0" cy="0" r="6.3" />
        <circle
          cx="0"
          cy="0"
          r="4.1"
          fill={isCelestial ? '#A855F7' : '#FDE68A'}
          fillOpacity="0.94"
        />
        <circle
          cx="0"
          cy="0"
          r="2.2"
          fill={isCelestial ? '#FFFBEB' : '#8A3410'}
          fillOpacity={isCelestial ? '0.96' : '0.74'}
        />
      </g>

      {/* Aro inferior de bambú y resplandor de la flama */}
      <ellipse
        cx="32"
        cy="70.8"
        rx="10.8"
        ry="2.6"
        fill={isCelestial ? '#FAE8FF' : '#FEF3C7'}
        stroke={isCelestial ? '#7E22CE' : '#92400E'}
        strokeWidth="1.2"
      />
      <circle cx="32" cy="69.5" r="7.5" fill={`url(#${flameGradId})`} />
      <path
        d="M32 64.5C33.6 67 34 69 32 70.6C30 69 30.4 67 32 64.5Z"
        fill="#FFFBEB"
      />
    </svg>
  );
}

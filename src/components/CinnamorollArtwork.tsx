import React from 'react';

interface CinnamorollCharacterProps {
  className?: string;
  isCaught?: boolean;
  animated?: boolean;
}

/**
 * Ilustración fiel al diseño clásico de Cinnamoroll:
 * trazo azul cielo suave, orejitas largas y esponjosas, ojos azules bajos,
 * mejillas rosadas, boquita en "ω" y colita enrollada como rollo de canela.
 */
export function CinnamorollCharacter({
  className = 'w-[96px] h-[78px]',
  isCaught = false,
  animated = true,
}: CinnamorollCharacterProps) {
  return (
    <svg
      viewBox="0 0 132 104"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      {/* Orejita izquierda larga y esponjosa */}
      <g
        className={animated ? 'cinnamoroll-ear-left' : undefined}
        style={{ transformOrigin: '41px 35px' }}
      >
        <path
          d="M42 31C31 24 14 26 8 37C3 46 9 58 21 57C31 56 37 49 41 42Z"
          fill="#FFFFFF"
          stroke="#6BA5E3"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        <path
          d="M10 46C11 53 20 55 29 52C34 50 37 46 39 42C33 48 20 52 10 46Z"
          fill="#E4F2FE"
        />
      </g>

      {/* Orejita derecha larga y esponjosa */}
      <g
        className={animated ? 'cinnamoroll-ear-right' : undefined}
        style={{ transformOrigin: '87px 35px' }}
      >
        <path
          d="M86 31C97 24 114 26 120 37C125 46 119 58 107 57C97 56 91 49 87 42Z"
          fill="#FFFFFF"
          stroke="#6BA5E3"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        <path
          d="M118 46C117 53 108 55 99 52C94 50 91 46 89 42C95 48 108 52 118 46Z"
          fill="#E4F2FE"
        />
      </g>

      {/* Colita esponjosa en espiral de rollo de canela */}
      <circle
        cx="89"
        cy="75"
        r="8.5"
        fill="#FFFFFF"
        stroke="#6BA5E3"
        strokeWidth="2.2"
      />
      <path
        d="M89.2 71.2C92.8 71.2 93.8 76 90.7 78.2C87.6 80 84.4 77.2 85.9 74.2C87 72.3 89.3 72.7 89.6 74.5"
        stroke="#6BA5E3"
        strokeWidth="1.9"
        strokeLinecap="round"
      />

      {/* Patitas inferiores redondeadas */}
      <ellipse
        cx="53"
        cy="86.5"
        rx="6.2"
        ry="4.3"
        fill="#FFFFFF"
        stroke="#6BA5E3"
        strokeWidth="2.2"
      />
      <ellipse
        cx="75"
        cy="86.5"
        rx="6.2"
        ry="4.3"
        fill="#FFFFFF"
        stroke="#6BA5E3"
        strokeWidth="2.2"
      />

      {/* Cuerpecito mullido */}
      <path
        d="M45 57C41 69 43 83 54 86H74C85 83 87 69 83 57Z"
        fill="#FFFFFF"
        stroke="#6BA5E3"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M46 77C51 83 77 83 82 77C78 82.5 50 82.5 46 77Z"
        fill="#E9F4FE"
      />

      {/* Patita izquierda recogida */}
      <path
        d="M46 63C39 65 38 72 44 74C48 75 51 71 50 67"
        fill="#FFFFFF"
        stroke="#6BA5E3"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Patita derecha saludando */}
      <g
        className={animated ? 'cinnamoroll-paw-wave' : undefined}
        style={{ transformOrigin: '80px 65px' }}
      >
        <path
          d="M80 64C86 57 94 51 98 54C102 57 98 66 89 70L82 70"
          fill="#FFFFFF"
          stroke="#6BA5E3"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Cabecita amplia de mejillas suaves */}
      <path
        d="M64 21C79 21 89 29 90 40C91 50 82 60 64 60C46 60 37 50 38 40C39 29 49 21 64 21Z"
        fill="#FFFFFF"
        stroke="#6BA5E3"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      <path
        d="M43 51C50 57.5 78 57.5 85 51C78 55.5 50 55.5 43 51Z"
        fill="#EBF5FF"
      />

      {/* Mejillas rosadas pastel */}
      <ellipse
        cx="45.5"
        cy="49.2"
        rx={isCaught ? '5.6' : '4.6'}
        ry={isCaught ? '3.2' : '2.6'}
        fill={isCaught ? '#F472B6' : '#F9A8C6'}
        opacity={isCaught ? '0.92' : '0.78'}
      />
      <ellipse
        cx="82.5"
        cy="49.2"
        rx={isCaught ? '5.6' : '4.6'}
        ry={isCaught ? '3.2' : '2.6'}
        fill={isCaught ? '#F472B6' : '#F9A8C6'}
        opacity={isCaught ? '0.92' : '0.78'}
      />

      {/* Ojitos azul cielo colocados abajo como en el diseño original */}
      <ellipse cx="50.5" cy="43.5" rx="3.0" ry="4.0" fill="#468BE6" />
      <ellipse cx="49.6" cy="42.1" rx="1.1" ry="1.35" fill="#FFFFFF" />
      <ellipse cx="51.2" cy="45.3" rx="0.7" ry="0.55" fill="#93C5FD" opacity="0.8" />

      <ellipse cx="77.5" cy="43.5" rx="3.0" ry="4.0" fill="#468BE6" />
      <ellipse cx="76.6" cy="42.1" rx="1.1" ry="1.35" fill="#FFFFFF" />
      <ellipse cx="78.2" cy="45.3" rx="0.7" ry="0.55" fill="#93C5FD" opacity="0.8" />

      {/* Boquita delicada en "ω" justo entre los ojos */}
      <path
        d="M59.8 48.2C61.1 50.8 63.3 50.6 64 48.4C64.7 50.6 66.9 50.8 68.2 48.2"
        stroke="#5388CD"
        strokeWidth="2.0"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Destello suave o corazoncito al ser atrapado */}
      {isCaught ? (
        <path
          d="M111 22C109 19.6 105 20.2 105 23.6C105 27 111 31 111 31C111 31 117 27 117 23.6C117 20.2 113 19.6 111 22Z"
          fill="#EC4899"
        />
      ) : (
        <>
          <path
            d="M111 19L112.7 23.1L116.8 24.8L112.7 26.5L111 30.6L109.3 26.5L105.2 24.8L109.3 23.1L111 19Z"
            fill="#7CC0F8"
          />
          <path
            d="M17 20L18.1 22.6L20.7 23.7L18.1 24.8L17 27.4L15.9 24.8L13.3 23.7L15.9 22.6L17 20Z"
            fill="#FBCFE8"
          />
        </>
      )}
    </svg>
  );
}

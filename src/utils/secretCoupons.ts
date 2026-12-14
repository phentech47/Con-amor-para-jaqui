export type SecretCouponId =
  | 'coupon-carta-peel'
  | 'coupon-mandarina-drop'
  | 'coupon-cinnamoroll-catch'
  | 'coupon-cantoya-especial'
  | 'coupon-recuerdos-flash'
  | 'coupon-musica-vinilo';

export type CouponCinematicKind =
  | 'peel'
  | 'tangerine'
  | 'cinnamoroll'
  | 'lantern'
  | 'camera'
  | 'vinyl';

export interface SecretCoupon {
  id: SecretCouponId;
  code: string;
  title: string;
  benefit: string;
  description: string;
  hint: string;
  whereLabel: string;
  cinematic: CouponCinematicKind;
  cinematicCaption: string;
}

export const SECRET_COUPONS: SecretCoupon[] = [
  {
    id: 'coupon-carta-peel',
    code: 'JAQUI-01',
    title: 'Noche de película y masajito',
    benefit: 'Válido por una maratón elegida 100% por ti',
    description:
      'Tú eliges la película (aunque ya la hayamos visto diez veces), yo llevo tus antojos favoritos y te consiento con masajito desde el inicio hasta los créditos.',
    hint: 'En la primera parte de la carta hay una esquina doblada que puedes jalar con calma.',
    whereLabel: 'Escondido en La carta',
    cinematic: 'peel',
    cinematicCaption: 'Despegaste el secreto escondido bajo el papel de la carta…',
  },
  {
    id: 'coupon-mandarina-drop',
    code: 'JAQUI-02',
    title: 'Antojo sorpresa a cualquier hora',
    benefit: 'Válido por un capricho dulce o salado sin preguntas',
    description:
      'Cuando de pronto se te antoje un postre, unas crepas, un café o algo rico, enseñas este cupón y salgo a conseguírtelo solo para verte feliz.',
    hint: 'Toca la pequeña mandarina naranja junto a «Para Jaqui» en la parte de arriba.',
    whereLabel: 'Escondido en la mandarina',
    cinematic: 'tangerine',
    cinematicCaption: 'La mandarina cayó suavemente y traía un vale escondido dentro…',
  },
  {
    id: 'coupon-cinnamoroll-catch',
    code: 'JAQUI-03',
    title: 'Cita sorpresa planeada por mí',
    benefit: 'Válido por una salida pensada de principio a fin',
    description:
      'Tú solo te arreglas a tu gusto y llegas con ganas de disfrutar. El lugar, la comida, el postre y cada detalle corren por mi cuenta.',
    hint: 'Cuando veas asomarse a Cinnamoroll por algún borde, déjalo presionado hasta atraparlo.',
    whereLabel: 'Regalo de Cinnamoroll',
    cinematic: 'cinnamoroll',
    cinematicCaption: '¡Atrapaste a Cinnamoroll y te dejó este regalito escondido!',
  },
  {
    id: 'coupon-cantoya-especial',
    code: 'JAQUI-04',
    title: 'Noche bajo las estrellas',
    benefit: 'Válido por una escapada tranquila con deseo incluido',
    description:
      'Una noche sin reloj para mirar el cielo juntos, platicar de todo y pedir un deseo bonito tomados de la mano, al estilo Enredados.',
    hint: 'Al soltar globos de cantoya en el cierre final, busca y atrapa el globo de color diferente.',
    whereLabel: 'Globo especial de Enredados',
    cinematic: 'lantern',
    cinematicCaption: 'Atrapaste el globo de cantoya rosado-lavanda en pleno vuelo…',
  },
  {
    id: 'coupon-recuerdos-flash',
    code: 'JAQUI-05',
    title: 'Sesión de fotos bonitas sin prisas',
    benefit: 'Válido por fotos ilimitadas y una impresa para nosotros',
    description:
      'Yo cargo tus cosas, busco la mejor luz y te tomo todas las fotos que quieras hasta que salga tu favorita para guardarla en físico.',
    hint: 'En la sección de Recuerdos hay un pequeño disparador de cámara esperando un toque.',
    whereLabel: 'Cámara secreta de Recuerdos',
    cinematic: 'camera',
    cinematicCaption: '¡Click! Se reveló una foto instantánea con un vale para ti…',
  },
  {
    id: 'coupon-musica-vinilo',
    code: 'JAQUI-06',
    title: 'Paseo con tu playlist oficial',
    benefit: 'Válido por control total de la música y cero quejas',
    description:
      'Tú eres la DJ oficial durante todo el camino, sin derecho a saltar ninguna canción, cantando a todo pulmón rumbo a donde tú elijas.',
    hint: 'En Tu mundo y música, gira el disco de vinilo 3 veces seguidas.',
    whereLabel: 'Vinilo secreto en Música',
    cinematic: 'vinyl',
    cinematicCaption: 'El vinilo tomó ritmo y soltó un pase especial de nuestra banda sonora…',
  },
];

export const VALID_COUPON_IDS = new Set<string>(SECRET_COUPONS.map((c) => c.id));

export function getSecretCouponById(id: string): SecretCoupon | null {
  return SECRET_COUPONS.find((c) => c.id === id) ?? null;
}

/**
 * Un mini-juego secreto solo puede activarse si su cupón aún no ha sido descubierto
 * (hasta que se reinicie la app desde el botón oculto de la portada).
 */
export function canTriggerSecretMiniGame(
  discoveredIds: string[],
  couponId: SecretCouponId
): boolean {
  return VALID_COUPON_IDS.has(couponId) && !discoveredIds.includes(couponId);
}

export function unlockSecretCoupon(
  discoveredIds: string[],
  couponId: SecretCouponId
): { nextIds: string[]; isNew: boolean } {
  if (!VALID_COUPON_IDS.has(couponId)) {
    return { nextIds: discoveredIds, isNew: false };
  }
  if (discoveredIds.includes(couponId)) {
    return { nextIds: discoveredIds, isNew: false };
  }
  return {
    nextIds: [...discoveredIds, couponId],
    isNew: true,
  };
}

export function toggleRedeemedCoupon(
  redeemedIds: string[],
  discoveredIds: string[],
  couponId: SecretCouponId
): { nextIds: string[]; redeemed: boolean } {
  if (!discoveredIds.includes(couponId)) {
    return { nextIds: redeemedIds, redeemed: false };
  }
  if (redeemedIds.includes(couponId)) {
    return {
      nextIds: redeemedIds.filter((id) => id !== couponId),
      redeemed: false,
    };
  }
  return {
    nextIds: [...redeemedIds, couponId],
    redeemed: true,
  };
}

export function getCouponCollectionSummary(
  discoveredIds: string[],
  redeemedIds: string[]
): {
  total: number;
  discoveredCount: number;
  redeemedCount: number;
  remainingCount: number;
} {
  const validDiscovered = new Set(
    discoveredIds.filter((id) => VALID_COUPON_IDS.has(id))
  );
  const validRedeemed = new Set(
    redeemedIds.filter((id) => validDiscovered.has(id))
  );
  const total = SECRET_COUPONS.length;
  return {
    total,
    discoveredCount: validDiscovered.size,
    redeemedCount: validRedeemed.size,
    remainingCount: Math.max(0, total - validDiscovered.size),
  };
}

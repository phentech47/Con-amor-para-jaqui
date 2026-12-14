export type CameoPlacementId =
  | 'bottom-left'
  | 'top-right-upside-down'
  | 'right-edge'
  | 'bottom-right'
  | 'top-center-upside-down'
  | 'left-edge'
  | 'top-left-upside-down'
  | 'bottom-center';

export interface CameoPlacement {
  id: CameoPlacementId;
  upsideDown: boolean;
  edge: 'top' | 'bottom' | 'left' | 'right';
}

export const CAMEO_PLACEMENTS: CameoPlacement[] = [
  { id: 'bottom-left', upsideDown: false, edge: 'bottom' },
  { id: 'top-right-upside-down', upsideDown: true, edge: 'top' },
  { id: 'right-edge', upsideDown: false, edge: 'right' },
  { id: 'bottom-right', upsideDown: false, edge: 'bottom' },
  { id: 'top-center-upside-down', upsideDown: true, edge: 'top' },
  { id: 'left-edge', upsideDown: false, edge: 'left' },
  { id: 'top-left-upside-down', upsideDown: true, edge: 'top' },
  { id: 'bottom-center', upsideDown: false, edge: 'bottom' },
];

export const CAMEO_REGULAR_DIALOGUES: string[] = [
  '¡Hola, Jaqui!',
  '¡Feliz cumple, bonita!',
  'Qué bonito verte aquí',
  'Hoy todo es para consentirte',
  'Tómate tu tiempo, sin prisa',
  'Alguien te quiere muchísimo',
  '¿Ya viste tus sorpresas?',
  '¡Un abrazo suavecito para ti!',
  'Pide un deseo bonito',
  'Aquí ando cuidando tu sonrisa',
  'Eres la persona favorita de Darien',
  '¿Y si hoy comemos algo rico?',
  '¡Saluditos desde las nubes!',
  'Todo esto fue pensado para ti',
];

export const CAMEO_UPSIDE_DOWN_DIALOGUES: string[] = [
  '¡Hola desde arriba, Jaqui!',
  '¡Se ve bonito todo de cabeza!',
  '¡Bú! Me colgué un ratito',
  'Vine de cabeza a decirte feliz cumple',
];

export interface CameoAppearance {
  placement: CameoPlacement;
  dialogue: string;
  step: number;
}

/**
 * Genera la siguiente aparición de Cinnamoroll recorriendo todos los bordes,
 * esquinas y poses de cabeza sin repetir ubicación ni frase consecutiva.
 */
export function getNextCameoAppearance(
  currentStep: number,
  seedOffset = 0
): CameoAppearance {
  const safeStep = Math.max(0, Math.floor(currentStep));
  const safeOffset = Math.max(0, Math.floor(seedOffset));

  const placementIdx = (safeStep + safeOffset) % CAMEO_PLACEMENTS.length;
  const placement = CAMEO_PLACEMENTS[placementIdx];

  if (placement.upsideDown) {
    const upsideCount = Math.floor(safeStep / 2) + safeOffset;
    const dialogue =
      CAMEO_UPSIDE_DOWN_DIALOGUES[
        upsideCount % CAMEO_UPSIDE_DOWN_DIALOGUES.length
      ];
    return { placement, dialogue, step: safeStep };
  }

  const dialogue =
    CAMEO_REGULAR_DIALOGUES[
      (safeStep + safeOffset) % CAMEO_REGULAR_DIALOGUES.length
    ];
  return { placement, dialogue, step: safeStep };
}

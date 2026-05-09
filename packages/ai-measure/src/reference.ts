/** Common known-size reference objects used to derive pixel-per-cm scale. */
export const REFERENCE_OBJECTS = [
  { code: 'CREDIT_CARD', label: 'Credit card (85.6 \u00d7 53.98 mm)', widthCm: 8.56, heightCm: 5.4 },
  { code: 'A4', label: 'A4 paper (21.0 \u00d7 29.7 cm)', widthCm: 21.0, heightCm: 29.7 },
  { code: 'BANANA', label: 'Banana (\u224818 cm)', widthCm: 18.0, heightCm: 4.0 },
  { code: 'BOTTLE_500', label: 'Standard 500ml bottle (\u22486.5 \u00d7 22 cm)', widthCm: 6.5, heightCm: 22.0 },
] as const;

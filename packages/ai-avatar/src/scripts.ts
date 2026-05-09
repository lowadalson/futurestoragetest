import type { DialogScript } from './AvatarChat.js';

export const welcomeScript: DialogScript = [
  {
    speaker: 'avatar',
    text:
      'Hi, I am Aria, your AI storage concierge for Singapore and Malaysia. I will measure your item, recommend packaging and explain the price. No measuring tape required.',
  },
  {
    speaker: 'avatar',
    text:
      'Take a clear photo of your item with a credit card or A4 paper next to it as a size reference. I will do the rest.',
  },
];

export const measurementScript = (dims: {
  widthCm: number;
  heightCm: number;
  depthCm: number;
  confidence: number;
}): DialogScript => [
  {
    speaker: 'avatar',
    text:
      `Got it. I measured your item at about ${Math.round(dims.widthCm)} centimetres wide, ` +
      `${Math.round(dims.heightCm)} tall, and ${Math.round(dims.depthCm)} deep. ` +
      `My confidence is ${(dims.confidence * 100).toFixed(0)} percent.`,
  },
  {
    speaker: 'avatar',
    text:
      dims.confidence < 0.7
        ? 'You can fine-tune the dimensions on the next screen if I missed anything.'
        : 'You are all set. Tap continue to see your price.',
  },
];

/**
 * 3D scan reveal: spoken while the bounding box rotates so the user sees the
 * dimensions visualised in real time.
 */
export const scanScript = (dims: {
  widthCm: number;
  heightCm: number;
  depthCm: number;
}): DialogScript => {
  const w = Math.round(dims.widthCm);
  const h = Math.round(dims.heightCm);
  const d = Math.round(dims.depthCm);
  const volumeM3 = ((dims.widthCm * dims.heightCm * dims.depthCm) / 1_000_000).toFixed(3);
  return [
    {
      speaker: 'avatar',
      text: `Lovely. Let me wrap it in a 3D box and spin it so you can see exactly what we are storing.`,
    },
    {
      speaker: 'avatar',
      text: `Width ${w}, height ${h}, depth ${d} centimetres \u2014 about ${volumeM3} cubic metres in total.`,
    },
    {
      speaker: 'avatar',
      text: `That fits comfortably in our standard slot. If anything looks off, just adjust the depth slider before we price it.`,
    },
  ];
};

export const varianceScript = (basePrice: string, varianceLow: string, varianceHigh: string): DialogScript => [
  {
    speaker: 'avatar',
    text:
      `Your guaranteed lowest price is ${basePrice}. We promise this is the cheapest you will pay. ` +
      `In the background, our system tries to find a better fit, which usually saves between ` +
      `${varianceLow} and ${varianceHigh}.`,
  },
  {
    speaker: 'avatar',
    text:
      'If we find a saving, the difference comes back to you as credit you can spend on retrieval or redelivery within six months. You never pay more than the quote.',
  },
];

export const creditsScript = (creditAmount: string): DialogScript => [
  {
    speaker: 'avatar',
    text:
      `Good news — we found a better fit and earned you ${creditAmount} in credit. ` +
      `Use it to bring your item home for free, or save it for your next storage booking.`,
  },
];

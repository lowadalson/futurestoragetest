/**
 * Tutorial step definitions.
 *
 * Each step optionally targets a CSS selector (data-tour="..."), and may
 * specify a route to navigate to before the step renders. Steps without a
 * target render as centred modal cards.
 */
export interface TutorialStep {
  id: string;
  title: string;
  body: string;
  hint?: string;
  target?: string;
  route?: string;
  align?: 'top' | 'bottom' | 'left' | 'right' | 'centre';
}

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'welcome',
    title: 'Welcome to AIStorage',
    body:
      'AIStorage is the future of effortless storage in Singapore and Malaysia. ' +
      'Snap a photo, our AI concierge measures and packs it, and an EV driver collects it. ' +
      'You only ever pay the cheapest price — savings come back as credit.',
    hint: 'This 60-second tour will walk you through the whole flow.',
    route: '/',
    align: 'centre',
  },
  {
    id: 'sg_my_chip',
    title: 'Service area: SG \u00b7 MY',
    body:
      'We operate across Singapore and Peninsular Malaysia. The map shows live storage facilities — ' +
      'pickups outside the geofenced area are automatically rejected.',
    hint: 'The chip in the top bar reminds you what we cover.',
    target: '[data-tour="sg-my-chip"]',
    route: '/',
    align: 'bottom',
  },
  {
    id: 'cta_store',
    title: 'Start a booking',
    body:
      'When you are ready, tap "Store something now". You will meet Aria, our AI concierge, who walks you through everything.',
    hint: 'Click "Store something now" to begin.',
    target: '[data-tour="cta-store"]',
    route: '/',
    align: 'bottom',
  },
  {
    id: 'aria_avatar',
    title: 'Meet Aria — your AI concierge',
    body:
      'Aria explains every step as you go. She measures your item, recommends packaging, and explains the variance pricing model out loud. ' +
      'No measuring tape, no spreadsheets.',
    hint: 'Tap "I\u2019m ready" on the booking flow to greet her.',
    target: '[data-tour="aria-card"]',
    route: '/store/new',
    align: 'right',
  },
  {
    id: 'photo_measure',
    title: 'Snap and measure',
    body:
      'Take a photo of your item with a credit card or A4 paper next to it as a reference. ' +
      'Drag a box around your item, then around the reference object. We compute the dimensions in centimetres.',
    hint: 'Reference objects are optional but improve accuracy. Confidence scores are shown.',
    target: '[data-tour="measure-card"]',
    route: '/store/new',
    align: 'left',
  },
  {
    id: 'quote_variance',
    title: 'Cheapest-price commitment',
    body:
      'Your quote is the lowest you will ever pay. Behind the scenes, our system tries to find a better fit (10\u201320% savings on average). ' +
      'If it does, the saving comes back to you as credit you can spend on retrieval or your next booking. You never pay more than quoted.',
    hint: 'The variance band is shown right below the total.',
    target: '[data-tour="quote-card"]',
    route: '/store/new',
    align: 'left',
  },
  {
    id: 'confirm',
    title: 'Confirm and dispatch',
    body:
      'Set your pickup address, choose a facility, and confirm. An EV driver is dispatched immediately. ' +
      'Today drivers come from our Grab partnership; tomorrow they will be driverless.',
    hint: 'You can simulate the demo even without a real address.',
    route: '/store/new',
    align: 'centre',
  },
  {
    id: 'live_tracking',
    title: 'Watch the EV driver live',
    body:
      'Once dispatched, you see the EV driver moving on the map in real time. ' +
      'A timeline on the right keeps a permanent record of every status change.',
    hint: 'The same pin appears live in the business operations dashboard.',
    route: '/items',
    align: 'centre',
  },
  {
    id: 'items',
    title: 'Your stored items',
    body:
      'Every item you have stored shows up here with its photo, dimensions, and current status. ' +
      'When you need something back, request retrieval and a driver brings it to you.',
    hint: 'Bookings in any state are tracked here.',
    target: '[data-tour="items-link"]',
    route: '/items',
    align: 'bottom',
  },
  {
    id: 'credits',
    title: 'Credits — your savings, returned',
    body:
      'When our system finds a better fit, the saving lands here as credit valid for six months. ' +
      'Credits are auto-applied to your next booking, retrieval, or redelivery. You never lose value.',
    hint: 'Tap "Credits" in the top bar to see your balance and ledger.',
    target: '[data-tour="credits-link"]',
    route: '/credits',
    align: 'bottom',
  },
  {
    id: 'finish',
    title: 'You are ready',
    body:
      'That\u2019s it \u2014 measurement, packaging, dispatch, tracking, and credit-back, all handled. ' +
      'Tap the help icon any time to replay this tour, or download a PDF copy for your team.',
    hint: 'Use "Download PDF" below to keep this guide.',
    align: 'centre',
  },
];

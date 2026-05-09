import {
  Box,
  Button,
  Chip,
  Container,
  Grid,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

/**
 * Illustrated business / value proposition section for the consumer landing.
 *
 * Layout:
 *   1. Thesis hero strip with the system illustration (people vs AI)
 *   2. Five-pillar grid (each pillar is a custom inline-SVG illustration):
 *        - Pervasive availability
 *        - Ultimate reliability
 *        - Tiered service: AI default, humans premium
 *        - Cross-border arbitrage SG <-> MY
 *        - Pricing built for trust (insurance opt-in)
 *   3. Service-tier cards (Self-load / Human mover / White-glove)
 *   4. Comparison grid vs every competitor segment
 *   5. Closing CTA
 *
 * No external icon packs are used; every illustration is hand-built SVG so the
 * art is consistent and on-brand (#7C5CFF primary, #3DD9C9 secondary,
 * #FFB54C warm accent). Zero new dependencies.
 */

const PRIMARY = '#A78BFA';
const SECONDARY = '#34D399';
const WARM = '#FFB54C';
const SLATE = '#E8E6F0';
const MUTED = '#9CA3AF';

export function ValueProp() {
  return (
    <Box sx={{ bgcolor: '#0B0D1A' }} data-tour="value-prop">
      {/* ───────────────────────── 1. Thesis hero ───────────────────────── */}
      <Container maxWidth="lg" sx={{ pt: { xs: 6, md: 10 }, pb: { xs: 4, md: 6 } }}>
        <Grid container spacing={{ xs: 4, md: 6 }} alignItems="center">
          <Grid item xs={12} md={6}>
            <Chip
              label="How It Works"
              sx={{
                bgcolor: `${PRIMARY}1A`,
                color: PRIMARY,
                fontWeight: 700,
                letterSpacing: 0.6,
                mb: 2,
                border: `1px solid ${PRIMARY}33`,
              }}
            />
            <Typography variant="h3" sx={{ fontSize: { xs: 30, md: 44 } }}>
              Storage that is{' '}
              <Box component="span" sx={{ color: PRIMARY }}>
                always on
              </Box>{' '}
              — because no human can forget about you.
            </Typography>
            <Typography variant="body1" sx={{ mt: 2.5, color: MUTED, fontSize: 17, lineHeight: 1.6 }}>
              Today's storage industry is bottlenecked by people. Phones are answered in office hours,
              surveyors visit next Wednesday, dispatchers re-route by gut feel, drivers don't work
              weekends. Every human touchpoint caps availability and erodes reliability.
            </Typography>
            <Typography variant="body1" sx={{ mt: 2, color: SLATE, fontWeight: 600, fontSize: 17 }}>
              AIStorage replaces every human touchpoint with AI orchestration — and only invites a
              human in when you choose to pay a premium for one.
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <HeroIllustration />
          </Grid>
        </Grid>
      </Container>

      {/* ───────────────────────── 2. Five pillars ───────────────────────── */}
      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 8 } }}>
        <Stack spacing={1} sx={{ mb: 4 }}>
          <Typography variant="overline" sx={{ color: PRIMARY, fontWeight: 700, letterSpacing: 1.4 }}>
            Five pillars
          </Typography>
          <Typography variant="h4" sx={{ fontSize: { xs: 26, md: 34 } }}>
            How an AI-native storage layer beats every shop on the corner
          </Typography>
        </Stack>
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <PillarCard
              icon={<IconAlwaysOn />}
              kicker="Pillar 1"
              title="Pervasive availability"
              body="Book, measure, pay and dispatch any time of day, on any device. Aria the AI concierge replaces the call-centre. A 3D camera scan replaces the surveyor visit. Geofence routing replaces the dispatcher."
              chips={['24 / 7', 'No call-back', 'Self-serve drop-off pods']}
              accent={PRIMARY}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <PillarCard
              icon={<IconReliability />}
              kicker="Pillar 2"
              title="Ultimate reliability"
              body="Deterministic pricing, telemetry on every leg, immutable status logs. If an EV is delayed the orchestrator self-corrects. You never wait on a phone call; the system never forgets your booking."
              chips={['Live tracking', 'Self-healing dispatch', 'Audit-grade logs']}
              accent={SECONDARY}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <PillarCard
              icon={<IconTier />}
              kicker="Pillar 3"
              title="AI default, humans on premium"
              body="The cheap default is fully automated: drop your item into the EV pod yourself. If you need someone to lift, pack or carry, hire a human mover for an uplift fee — your choice on every booking."
              chips={['Self-load standard', 'Movers on demand', 'White-glove tier']}
              accent={WARM}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <PillarCard
              icon={<IconCrossBorder />}
              kicker="Pillar 4"
              title="Cross-border arbitrage — SG ↔ MY"
              body="Once your item is somewhere you're not, the cheapest 'somewhere' wins. Aria asks one question — how fast do you need it back? — then auto-picks Singapore (24-72 h) or Malaysia (3-7 days) where storage is significantly cheaper per cubic metre."
              chips={['SG fast-turnaround', 'MY archive rate', 'AI picks per item']}
              accent="#5C8BFF"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <PillarCard
              icon={<IconShield />}
              kicker="Pillar 5"
              title="Pricing built for trust, not tricks"
              body="One transparent variance band, shown up front. If we find a better fit later, the saving comes back as wallet credit — never a refund clawback. Insurance is opt-in, not default; for most items we recommend skipping it because telemetry already de-risks damage."
              chips={['Cheapest-price floor', 'Credit on savings', 'Insurance opt-in']}
              accent="#27B86F"
            />
          </Grid>
        </Grid>
      </Container>

      {/* ───────────────────────── 3. Service tiers ───────────────────────── */}
      <Box sx={{ bgcolor: 'rgba(18,21,42,0.4)', borderTop: '1px solid rgba(167,139,250,0.08)', borderBottom: '1px solid rgba(167,139,250,0.08)' }}>
        <Container maxWidth="lg" sx={{ py: { xs: 6, md: 8 } }}>
          <Stack spacing={1} sx={{ mb: 4 }}>
            <Typography variant="overline" sx={{ color: PRIMARY, fontWeight: 700, letterSpacing: 1.4 }}>
              Choose your service tier
            </Typography>
            <Typography variant="h4" sx={{ fontSize: { xs: 26, md: 34 } }}>
              Pay for what you actually need
            </Typography>
            <Typography variant="body1" sx={{ color: MUTED, maxWidth: 720 }}>
              The default is fully automated — that's how we keep the price floor low. Step up only when
              your item really needs human hands.
            </Typography>
          </Stack>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <TierCard
                tone="default"
                accent={PRIMARY}
                badge="Default · cheapest"
                title="Self-load"
                price="Base rate"
                bullets={[
                  'Drop your item into the EV pod yourself',
                  'AI does measurement, packing recommendation, routing',
                  '24-72 h retrieval SLA',
                  'Best for boxed goods, suitcases, small furniture',
                ]}
                illustration={<TierArtSelf />}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TierCard
                tone="popular"
                accent={WARM}
                badge="Popular · +30 %"
                title="Human mover"
                price="+ uplift fee"
                bullets={[
                  'On-call mover packs, lifts, carries',
                  'Heavy items, fragile, no-time, accessibility',
                  'Same SLA as self-load',
                  'Uplift shown transparently at quote time',
                ]}
                illustration={<TierArtMover />}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TierCard
                tone="premium"
                accent={SECONDARY}
                badge="Concierge · +90 %"
                title="White-glove"
                price="+ concierge fee"
                bullets={[
                  'Movers + appraiser + climate-controlled crate',
                  'Art, wine, instruments, legal records',
                  'Insurance offered (still optional)',
                  'Custom retrieval SLA from 6 h',
                ]}
                illustration={<TierArtGlove />}
              />
            </Grid>
          </Grid>

          {/* Space Vault — featured full-width */}
          <SpaceVaultTier />
        </Container>
      </Box>

      {/* ───────────────────────── 4. Comparison ───────────────────────── */}
      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 8 } }}>
        <Stack spacing={1} sx={{ mb: 4 }}>
          <Typography variant="overline" sx={{ color: PRIMARY, fontWeight: 700, letterSpacing: 1.4 }}>
            Compared to
          </Typography>
          <Typography variant="h4" sx={{ fontSize: { xs: 26, md: 34 } }}>
            What every other Singapore storage option misses
          </Typography>
        </Stack>
        <Paper sx={{ p: 0, overflow: 'hidden', border: '1px solid rgba(167,139,250,0.12)', bgcolor: 'rgba(18,21,42,0.5)' }}>
          <CompareRow
            segment="Self-storage chains"
            examples="StorHub · Extra Space · Lock+Store · Store Friendly"
            their="Drive yourself there. Sign 6-month minimum. No pricing intelligence."
            ours="Door-to-door. Monthly. AI-priced. Cheapest-price floor."
            accent={PRIMARY}
          />
          <CompareRow
            segment="Valet storage"
            examples="Spaceship · Boxful · Storage Bowl"
            their="Closest analogue but no real-time tracking, no cross-border, no AI quoting."
            ours="Live EV pin · SG ↔ MY arbitrage · 3D photo measurement."
            accent={SECONDARY}
          />
          <CompareRow
            segment="Lockers / luggage"
            examples="Bounce · Stasher · LockerBox SG"
            their="Day-rate only. No logistics, no retrieval delivery."
            ours="Long-term storage with on-demand retrieval to your door."
            accent={WARM}
          />
          <CompareRow
            segment="Records / specialty"
            examples="Iron Mountain · Crown · Vinissimo · Helu-Trans"
            their="Enterprise contracts only. Months of onboarding."
            ours="Same engine, consumer-grade UX. White-glove tier when it matters."
            accent="#5C8BFF"
          />
          <CompareRow
            segment="3PL incumbents"
            examples="DHL · DB Schenker · YCH · CWT · Kuehne+Nagel"
            their="6-week onboarding. Pallet minimums. No B2C flow."
            ours="We are the consumer wrapper — partner, don't compete."
            accent="#27B86F"
            isLast
          />
        </Paper>
      </Container>

      {/* ───────────────────────── 5. Closing line + CTA ───────────────────────── */}
      <Box
        sx={{
          background: `linear-gradient(135deg, ${PRIMARY} 0%, #5C3DC4 60%, #2E1F77 100%)`,
          color: '#fff',
          py: { xs: 6, md: 10 },
          mt: 4,
        }}
      >
        <Container maxWidth="md">
          <Stack alignItems="center" spacing={3} textAlign="center">
            <Typography variant="overline" sx={{ letterSpacing: 1.6, opacity: 0.9 }}>
              The compound proposition
            </Typography>
            <Typography variant="h3" sx={{ fontSize: { xs: 28, md: 42 } }}>
              Open when you are. Cheaper than the chain on the corner. Reliable because no human
              can forget about you.
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ pt: 2 }}>
              <Button
                size="large"
                component={RouterLink}
                to="/store/new"
                sx={{
                  bgcolor: '#fff',
                  color: PRIMARY,
                  fontWeight: 700,
                  '&:hover': { bgcolor: '#F2EEFF' },
                }}
              >
                Try it now
              </Button>
              <Button
                size="large"
                component={RouterLink}
                to="/items"
                sx={{
                  border: '1px solid #ffffff66',
                  color: '#fff',
                  '&:hover': { bgcolor: '#ffffff14' },
                }}
                variant="outlined"
              >
                See my items
              </Button>
            </Stack>
          </Stack>
        </Container>
      </Box>
    </Box>
  );
}

/* ────────────────────────────── Sub-components ────────────────────────────── */

function PillarCard({
  icon,
  kicker,
  title,
  body,
  chips,
  accent,
}: {
  icon: React.ReactNode;
  kicker: string;
  title: string;
  body: string;
  chips: string[];
  accent: string;
}) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        height: '100%',
        bgcolor: 'rgba(18,21,42,0.6)',
        border: '1px solid rgba(167,139,250,0.12)',
        backdropFilter: 'blur(6px)',
        position: 'relative',
        overflow: 'hidden',
        transition: 'transform .25s, box-shadow .25s',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: `0 8px 28px ${accent}33`,
        },
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: 4,
          height: '100%',
          bgcolor: accent,
        }}
      />
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1.5 }}>
        <Box
          sx={{
            width: 64,
            height: 64,
            borderRadius: 3,
            display: 'grid',
            placeItems: 'center',
            background: `linear-gradient(135deg, ${accent}26, ${accent}10)`,
            flexShrink: 0,
          }}
        >
          {icon}
        </Box>
        <Box>
          <Typography variant="overline" sx={{ color: accent, fontWeight: 700, letterSpacing: 1.2 }}>
            {kicker}
          </Typography>
          <Typography variant="h6" sx={{ lineHeight: 1.25 }}>
            {title}
          </Typography>
        </Box>
      </Box>
      <Typography variant="body2" sx={{ color: MUTED, lineHeight: 1.6 }}>
        {body}
      </Typography>
      <Stack direction="row" spacing={1} sx={{ mt: 2.5, flexWrap: 'wrap', rowGap: 1 }}>
        {chips.map((c) => (
          <Chip
            key={c}
            label={c}
            size="small"
            sx={{
              bgcolor: `${accent}1A`,
              color: accent,
              fontWeight: 600,
              border: `1px solid ${accent}33`,
            }}
          />
        ))}
      </Stack>
    </Paper>
  );
}

function TierCard({
  tone,
  accent,
  badge,
  title,
  price,
  bullets,
  illustration,
}: {
  tone: 'default' | 'popular' | 'premium';
  accent: string;
  badge: string;
  title: string;
  price: string;
  bullets: string[];
  illustration: React.ReactNode;
}) {
  const isPopular = tone === 'popular';
  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        background: isPopular
          ? `linear-gradient(180deg, ${accent}15 0%, rgba(18,21,42,0.6) 50%)`
          : 'rgba(18,21,42,0.6)',
        border: `1.5px solid ${isPopular ? accent : 'rgba(167,139,250,0.12)'}`,
        backdropFilter: 'blur(6px)',
        transition: 'transform .25s, box-shadow .25s',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: `0 12px 32px ${accent}33`,
        },
      }}
    >
      <Chip
        label={badge}
        sx={{
          bgcolor: `${accent}22`,
          color: accent,
          fontWeight: 700,
          letterSpacing: 0.6,
          mb: 2,
        }}
      />
      <Typography variant="h5" sx={{ mb: 0.5 }}>
        {title}
      </Typography>
      <Typography variant="caption" sx={{ color: MUTED, fontWeight: 600 }}>
        {price}
      </Typography>
      <Box sx={{ my: 2, display: 'grid', placeItems: 'center', minHeight: 130 }}>{illustration}</Box>
      <Stack spacing={1.2}>
        {bullets.map((b) => (
          <Box key={b} sx={{ display: 'flex', gap: 1.2, alignItems: 'flex-start' }}>
            <Box
              sx={{
                mt: '6px',
                width: 8,
                height: 8,
                borderRadius: '50%',
                bgcolor: accent,
                flexShrink: 0,
              }}
            />
            <Typography variant="body2" sx={{ color: SLATE, lineHeight: 1.5 }}>
              {b}
            </Typography>
          </Box>
        ))}
      </Stack>
    </Paper>
  );
}

function CompareRow({
  segment,
  examples,
  their,
  ours,
  accent,
  isLast,
}: {
  segment: string;
  examples: string;
  their: string;
  ours: string;
  accent: string;
  isLast?: boolean;
}) {
  return (
    <Grid
      container
      sx={{
        borderBottom: isLast ? 'none' : '1px solid rgba(167,139,250,0.08)',
        '&:hover': { bgcolor: `${accent}10` },
        transition: 'background .2s',
      }}
    >
      <Grid item xs={12} md={3} sx={{ p: 2.5, borderRight: { md: '1px solid rgba(167,139,250,0.08)' } }}>
        <Box
          sx={{
            display: 'inline-block',
            width: 8,
            height: 8,
            borderRadius: '50%',
            bgcolor: accent,
            mr: 1,
          }}
        />
        <Typography variant="subtitle2" sx={{ display: 'inline', fontWeight: 700 }}>
          {segment}
        </Typography>
        <Typography variant="caption" sx={{ display: 'block', color: MUTED, mt: 0.5 }}>
          {examples}
        </Typography>
      </Grid>
      <Grid
        item
        xs={12}
        md={4.5}
        sx={{
          p: 2.5,
          borderRight: { md: '1px solid rgba(167,139,250,0.08)' },
          bgcolor: 'rgba(18,21,42,0.3)',
        }}
      >
        <Typography variant="overline" sx={{ color: '#F87171', fontWeight: 700 }}>
          Their gap
        </Typography>
        <Typography variant="body2" sx={{ color: SLATE, mt: 0.3 }}>
          {their}
        </Typography>
      </Grid>
      <Grid item xs={12} md={4.5} sx={{ p: 2.5 }}>
        <Typography variant="overline" sx={{ color: '#27B86F', fontWeight: 700 }}>
          AIStorage answer
        </Typography>
        <Typography variant="body2" sx={{ color: SLATE, mt: 0.3 }}>
          {ours}
        </Typography>
      </Grid>
    </Grid>
  );
}

/* ────────────────────────────── Illustrations (inline SVG) ────────────────────────────── */

function HeroIllustration() {
  return (
    <Box
      sx={{
        position: 'relative',
        borderRadius: 4,
        overflow: 'hidden',
        background: `linear-gradient(135deg, ${PRIMARY}1A, ${SECONDARY}1A)`,
        border: '1px solid rgba(167,139,250,0.15)',
        p: 2,
      }}
    >
      <svg viewBox="0 0 480 360" width="100%" style={{ display: 'block' }}>
        <defs>
          <linearGradient id="hero-bg" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor={PRIMARY} stopOpacity="0.18" />
            <stop offset="100%" stopColor={SECONDARY} stopOpacity="0.18" />
          </linearGradient>
          <linearGradient id="hero-card" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#1E2140" />
            <stop offset="100%" stopColor="#12152A" />
          </linearGradient>
          <radialGradient id="hero-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={PRIMARY} stopOpacity="0.55" />
            <stop offset="100%" stopColor={PRIMARY} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* backdrop */}
        <rect x="0" y="0" width="480" height="360" fill="url(#hero-bg)" rx="22" />

        {/* world / map ring */}
        <circle cx="240" cy="180" r="130" fill="url(#hero-glow)" />
        <circle cx="240" cy="180" r="110" fill="none" stroke={PRIMARY} strokeOpacity="0.25" strokeDasharray="3 4" />
        <circle cx="240" cy="180" r="80" fill="none" stroke={SECONDARY} strokeOpacity="0.45" strokeDasharray="2 6" />

        {/* SG and JB pins */}
        <g>
          <circle cx="200" cy="200" r="9" fill={PRIMARY} />
          <circle cx="200" cy="200" r="3" fill="#fff" />
          <text x="180" y="222" fontSize="11" fill={SLATE} fontWeight="700">SG</text>
        </g>
        <g>
          <circle cx="280" cy="160" r="9" fill={SECONDARY} />
          <circle cx="280" cy="160" r="3" fill="#fff" />
          <text x="290" y="158" fontSize="11" fill={SLATE} fontWeight="700">JB</text>
        </g>
        {/* curved route */}
        <path
          d="M200 200 Q240 130 280 160"
          stroke={PRIMARY}
          strokeWidth="2"
          fill="none"
          strokeDasharray="4 5"
        />
        {/* moving pulse */}
        <circle cx="240" cy="160" r="4" fill={WARM}>
          <animateMotion
            dur="3.4s"
            repeatCount="indefinite"
            path="M-40 40 Q0 -30 40 0"
          />
        </circle>

        {/* AI core (top-left) */}
        <g transform="translate(40 40)">
          <rect width="150" height="74" rx="14" fill="url(#hero-card)" stroke="#A78BFA33" />
          <circle cx="28" cy="37" r="14" fill={PRIMARY} />
          <path d="M22 37 L26 41 L34 31" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <text x="50" y="32" fontSize="10" fill={MUTED} fontWeight="700" letterSpacing="1">AI CONCIERGE</text>
          <text x="50" y="48" fontSize="13" fill={SLATE} fontWeight="700">Aria — 24/7</text>
          <rect x="50" y="56" width="80" height="8" rx="4" fill={`${PRIMARY}33`} />
          <rect x="50" y="56" width="60" height="8" rx="4" fill={PRIMARY} />
        </g>

        {/* EV truck (bottom-left) */}
        <g transform="translate(60 270)">
          <rect width="130" height="56" rx="10" fill="url(#hero-card)" stroke="#A78BFA33" />
          <rect x="14" y="14" width="50" height="28" rx="4" fill={SECONDARY} />
          <text x="22" y="33" fontSize="11" fill="#0c2b29" fontWeight="800">EV</text>
          <circle cx="36" cy="50" r="7" fill={SLATE} />
          <circle cx="36" cy="50" r="3" fill="#fff" />
          <circle cx="86" cy="50" r="7" fill={SLATE} />
          <circle cx="86" cy="50" r="3" fill="#fff" />
          <text x="74" y="22" fontSize="10" fill={MUTED} fontWeight="700">SELF-DRIVING READY</text>
          <text x="74" y="36" fontSize="12" fill={SLATE} fontWeight="700">Live route</text>
        </g>

        {/* Storage box (bottom-right) */}
        <g transform="translate(290 270)">
          <rect width="150" height="56" rx="10" fill="url(#hero-card)" stroke="#A78BFA33" />
          <rect x="14" y="12" width="32" height="32" fill={WARM} rx="3" />
          <path d="M14 28 L46 28 M30 12 L30 44" stroke="#fff" strokeWidth="2" />
          <text x="56" y="26" fontSize="10" fill={MUTED} fontWeight="700" letterSpacing="1">STORED</text>
          <text x="56" y="40" fontSize="13" fill={SLATE} fontWeight="700">SG · JB facilities</text>
        </g>

        {/* Pricing card (top-right) */}
        <g transform="translate(290 40)">
          <rect width="150" height="74" rx="14" fill="url(#hero-card)" stroke="#A78BFA33" />
          <text x="14" y="26" fontSize="10" fill={MUTED} fontWeight="700" letterSpacing="1">CHEAPEST PRICE</text>
          <text x="14" y="50" fontSize="18" fill={PRIMARY} fontWeight="800">S$24.90</text>
          <rect x="80" y="42" width="58" height="20" rx="10" fill={`${SECONDARY}26`} />
          <text x="86" y="56" fontSize="10" fill={SECONDARY} fontWeight="800">+S$3 credit</text>
        </g>
      </svg>
    </Box>
  );
}

function IconAlwaysOn() {
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
      <circle cx="18" cy="18" r="14" stroke={PRIMARY} strokeWidth="2.4" />
      <circle cx="18" cy="18" r="2" fill={PRIMARY} />
      <path d="M18 8 V18 L24 21" stroke={PRIMARY} strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <circle cx="29" cy="9" r="4" fill={WARM} />
      <text x="29" y="11" textAnchor="middle" fontSize="6" fontWeight="800" fill="#fff">24</text>
    </svg>
  );
}

function IconReliability() {
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
      <path
        d="M18 4 L30 10 V20 Q30 28 18 32 Q6 28 6 20 V10 Z"
        fill={`${SECONDARY}33`}
        stroke={SECONDARY}
        strokeWidth="2.2"
      />
      <path d="M12 18 L16 22 L24 14" stroke={SECONDARY} strokeWidth="2.6" strokeLinecap="round" fill="none" />
    </svg>
  );
}

function IconTier() {
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
      <rect x="4" y="22" width="8" height="10" rx="2" fill={`${WARM}55`} stroke={WARM} strokeWidth="1.8" />
      <rect x="14" y="14" width="8" height="18" rx="2" fill={`${WARM}88`} stroke={WARM} strokeWidth="1.8" />
      <rect x="24" y="6" width="8" height="26" rx="2" fill={WARM} stroke={WARM} strokeWidth="1.8" />
      <circle cx="28" cy="11" r="2" fill="#fff" />
    </svg>
  );
}

function IconCrossBorder() {
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
      <path
        d="M8 24 Q18 8 28 24"
        stroke="#5C8BFF"
        strokeWidth="2.4"
        strokeDasharray="3 3"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="8" cy="24" r="3.6" fill={PRIMARY} />
      <circle cx="28" cy="24" r="3.6" fill={SECONDARY} />
      <text x="8" y="34" textAnchor="middle" fontSize="7" fontWeight="800" fill={SLATE}>SG</text>
      <text x="28" y="34" textAnchor="middle" fontSize="7" fontWeight="800" fill={SLATE}>MY</text>
      <circle cx="18" cy="14" r="2" fill={WARM} />
    </svg>
  );
}

function IconShield() {
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
      <path
        d="M18 4 L30 8 V18 Q30 28 18 32 Q6 28 6 18 V8 Z"
        fill="#27B86F22"
        stroke="#27B86F"
        strokeWidth="2.2"
      />
      <text x="18" y="22" textAnchor="middle" fontSize="13" fontWeight="800" fill="#27B86F">$</text>
    </svg>
  );
}

const SPACE_BLUE = '#60A5FA';
const SPACE_GOLD = '#FCD34D';

function SpaceVaultTier() {
  return (
    <Box
      sx={{
        mt: 3,
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 4,
        background: 'linear-gradient(135deg, #020617 0%, #0C0A1A 50%, #030712 100%)',
        border: `1px solid rgba(96,165,250,0.3)`,
        boxShadow: '0 0 60px rgba(96,165,250,0.07), inset 0 0 60px rgba(96,165,250,0.03)',
        p: { xs: 3.5, md: 5 },
      }}
    >
      {/* Stars */}
      {[...Array(20)].map((_, i) => (
        <Box key={i} sx={{
          position: 'absolute',
          width: i % 3 === 0 ? 2.5 : 1.5,
          height: i % 3 === 0 ? 2.5 : 1.5,
          borderRadius: '50%',
          bgcolor: i % 5 === 0 ? SPACE_GOLD : i % 3 === 0 ? SPACE_BLUE : '#fff',
          top: `${(i * 53) % 100}%`,
          left: `${(i * 71 + 23) % 100}%`,
          opacity: 0.25 + (i % 4) * 0.1,
          pointerEvents: 'none',
        }} />
      ))}
      <Grid container spacing={4} alignItems="center">
        <Grid item xs={12} md={7}>
          <Stack direction="row" spacing={1.5} sx={{ mb: 2, flexWrap: 'wrap', gap: 1 }}>
            <Chip
              label="Space Vault · Orbital"
              sx={{ bgcolor: `rgba(96,165,250,0.15)`, color: SPACE_BLUE, fontWeight: 800, letterSpacing: 1, border: `1px solid rgba(96,165,250,0.3)`, fontSize: 11 }}
            />
            <Chip
              label="HNW Only"
              sx={{ bgcolor: 'rgba(252,211,77,0.12)', color: SPACE_GOLD, fontWeight: 700, border: '1px solid rgba(252,211,77,0.25)', fontSize: 11 }}
            />
            <Chip
              label="Insurance Required"
              sx={{ bgcolor: 'rgba(248,113,113,0.12)', color: '#F87171', fontWeight: 700, border: '1px solid rgba(248,113,113,0.25)', fontSize: 11 }}
            />
          </Stack>
          <Typography variant="h4" sx={{
            fontSize: { xs: 22, md: 30 },
            fontWeight: 800,
            background: `linear-gradient(135deg, #E8E6F0 0%, ${SPACE_BLUE} 60%, ${SPACE_GOLD} 100%)`,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            mb: 0.5,
          }}>
            Space Vault
          </Typography>
          <Typography variant="caption" sx={{ color: MUTED, fontWeight: 600 }}>Premium orbital rate · Enquire for quote</Typography>
          <Stack spacing={1.2} sx={{ mt: 2.5 }}>
            {[
              'Delivered via SpaceX Starship Cargo or Blue Origin to orbital storage facilities',
              'Designed for HNW clients relocating overseas or undergoing long-term home rebuild',
              "Access timeline: years to decades \u2014 for items you won't need anytime soon",
              'Mandatory comprehensive insurance + full legal jurisdiction compliance',
              'Groundside retrieval arranged on re-entry — SLA agreed at booking',
            ].map((b) => (
              <Box key={b} sx={{ display: 'flex', gap: 1.2, alignItems: 'flex-start' }}>
                <Box sx={{ mt: '6px', width: 8, height: 8, borderRadius: '50%', bgcolor: SPACE_BLUE, flexShrink: 0, boxShadow: `0 0 6px ${SPACE_BLUE}` }} />
                <Typography variant="body2" sx={{ color: SLATE, lineHeight: 1.5 }}>{b}</Typography>
              </Box>
            ))}
          </Stack>
        </Grid>
        <Grid item xs={12} md={5} sx={{ display: 'flex', justifyContent: 'center' }}>
          <Box sx={{ width: { xs: 220, md: 280 }, animation: 'float 5s ease-in-out infinite' }}>
            <TierArtSpace />
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}

function TierArtSpace() {
  return (
    <svg viewBox="0 0 280 240" width="100%" style={{ display: 'block' }}>
      {/* Earth at bottom */}
      <ellipse cx="140" cy="225" rx="90" ry="30" fill="#0E1B4D" stroke="#1D4ED8" strokeWidth="1.5" />
      <ellipse cx="140" cy="225" rx="90" ry="14" fill="none" stroke="rgba(96,165,250,0.25)" strokeWidth="1" />
      <circle cx="115" cy="215" r="14" fill="#1D4ED8" opacity="0.5" />
      <circle cx="155" cy="222" r="20" fill="#1E40AF" opacity="0.4" />
      {/* Orbit arc */}
      <ellipse cx="140" cy="155" rx="115" ry="36" fill="none" stroke={SPACE_BLUE} strokeWidth="1" strokeDasharray="5 4" opacity="0.45" />
      {/* Rocket ascending */}
      <g transform="translate(140 55) rotate(-5)">
        <path d="M0 -32 Q9 -12 9 12 L0 24 L-9 12 Q-9 -12 0 -32Z" fill={SPACE_BLUE} />
        <path d="M-9 12 L-18 24 L-9 16Z" fill="#2563EB" />
        <path d="M9 12 L18 24 L9 16Z" fill="#2563EB" />
        <ellipse cx="0" cy="-12" rx="3" ry="5" fill="rgba(255,255,255,0.3)" />
        <path d="M-5 24 Q0 42 5 24" fill={SPACE_GOLD} />
        <path d="M-2.5 24 Q0 34 2.5 24" fill="#fff" opacity="0.7" />
      </g>
      {/* Orbit pod */}
      <g transform="translate(15 140)">
        <rect x="-14" y="-9" width="28" height="18" rx="4" fill="#0F172A" stroke={SPACE_GOLD} strokeWidth="1.5" />
        <line x1="-14" y1="0" x2="14" y2="0" stroke={SPACE_GOLD} strokeWidth="1" opacity="0.4" />
        <circle cx="-18" cy="-4" r="3" fill="#1D4ED8" stroke={SPACE_BLUE} strokeWidth="1" />
        <circle cx="-18" cy="4" r="3" fill="#1D4ED8" stroke={SPACE_BLUE} strokeWidth="1" />
        <text x="0" y="4" textAnchor="middle" fontSize="6.5" fill={SPACE_GOLD} fontWeight="800">VAULT</text>
      </g>
      {/* Stars */}
      <circle cx="30" cy="30" r="1.5" fill="#fff" opacity="0.7" />
      <circle cx="255" cy="50" r="2" fill={SPACE_GOLD} opacity="0.8" />
      <circle cx="10" cy="100" r="1.5" fill="#fff" opacity="0.5" />
      <circle cx="265" cy="170" r="1.5" fill={SPACE_BLUE} opacity="0.7" />
      <circle cx="80" cy="15" r="1" fill="#fff" opacity="0.6" />
      <circle cx="220" cy="20" r="1.5" fill={SPACE_GOLD} opacity="0.5" />
    </svg>
  );
}

function TierArtSelf() {
  return (
    <svg width="160" height="120" viewBox="0 0 160 120" fill="none">
      {/* Person carrying a box to a pod */}
      <rect x="12" y="78" width="50" height="32" rx="6" fill={`${PRIMARY}20`} stroke={PRIMARY} strokeWidth="2" />
      <line x1="12" y1="92" x2="62" y2="92" stroke={PRIMARY} strokeOpacity="0.4" strokeWidth="1.5" />
      <line x1="37" y1="78" x2="37" y2="110" stroke={PRIMARY} strokeOpacity="0.4" strokeWidth="1.5" />
      <text x="38" y="100" textAnchor="middle" fontSize="10" fontWeight="800" fill={PRIMARY}>BOX</text>
      {/* Stick figure */}
      <circle cx="92" cy="40" r="9" fill="#FFD9C0" stroke="#4B5563" strokeWidth="1.6" />
      <line x1="92" y1="49" x2="92" y2="74" stroke={SLATE} strokeWidth="2.2" strokeLinecap="round" />
      <line x1="92" y1="58" x2="78" y2="80" stroke={SLATE} strokeWidth="2.2" strokeLinecap="round" />
      <line x1="92" y1="58" x2="106" y2="80" stroke={SLATE} strokeWidth="2.2" strokeLinecap="round" />
      <line x1="92" y1="74" x2="84" y2="100" stroke={SLATE} strokeWidth="2.2" strokeLinecap="round" />
      <line x1="92" y1="74" x2="100" y2="100" stroke={SLATE} strokeWidth="2.2" strokeLinecap="round" />
      {/* EV pod */}
      <rect x="118" y="58" width="34" height="52" rx="5" fill={SECONDARY} />
      <rect x="124" y="64" width="22" height="14" fill="#fff" rx="2" />
      <text x="135" y="75" textAnchor="middle" fontSize="10" fontWeight="800" fill={SECONDARY}>EV</text>
      <circle cx="125" cy="110" r="5" fill={SLATE} />
      <circle cx="145" cy="110" r="5" fill={SLATE} />
      {/* arrow toward pod */}
      <path d="M68 96 L114 88" stroke={PRIMARY} strokeWidth="1.8" strokeDasharray="3 3" fill="none" />
      <path d="M110 86 L116 88 L110 92" stroke={PRIMARY} strokeWidth="1.8" fill="none" />
    </svg>
  );
}

function TierArtMover() {
  return (
    <svg width="160" height="120" viewBox="0 0 160 120" fill="none">
      {/* Mover lifts a heavy crate */}
      <rect x="78" y="62" width="60" height="42" rx="5" fill={`${WARM}33`} stroke={WARM} strokeWidth="2" />
      <line x1="78" y1="80" x2="138" y2="80" stroke={WARM} strokeWidth="1.5" strokeOpacity="0.45" />
      <text x="108" y="88" textAnchor="middle" fontSize="11" fontWeight="800" fill={WARM}>HEAVY</text>
      {/* Mover figure */}
      <circle cx="36" cy="34" r="9" fill="#FFD9C0" stroke="#4B5563" strokeWidth="1.6" />
      <path d="M27 34 Q22 30 22 24 L50 24 Q50 30 45 34" fill={SLATE} />
      {/* Body */}
      <line x1="36" y1="43" x2="36" y2="80" stroke={SLATE} strokeWidth="2.4" strokeLinecap="round" />
      {/* Arms holding the crate */}
      <line x1="36" y1="55" x2="78" y2="64" stroke={SLATE} strokeWidth="2.4" strokeLinecap="round" />
      <line x1="36" y1="68" x2="78" y2="78" stroke={SLATE} strokeWidth="2.4" strokeLinecap="round" />
      {/* Legs */}
      <line x1="36" y1="80" x2="28" y2="108" stroke={SLATE} strokeWidth="2.4" strokeLinecap="round" />
      <line x1="36" y1="80" x2="46" y2="108" stroke={SLATE} strokeWidth="2.4" strokeLinecap="round" />
      {/* Strain lines */}
      <path d="M16 22 L22 28" stroke={WARM} strokeWidth="2" strokeLinecap="round" />
      <path d="M50 18 L58 22" stroke={WARM} strokeWidth="2" strokeLinecap="round" />
      <path d="M14 12 L24 16" stroke={WARM} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function TierArtGlove() {
  return (
    <svg width="160" height="120" viewBox="0 0 160 120" fill="none">
      {/* White-glove tier: framed art piece + appraiser */}
      <rect x="14" y="22" width="60" height="80" rx="4" fill="#fff" stroke={SECONDARY} strokeWidth="2" />
      <rect x="22" y="30" width="44" height="64" fill={`${SECONDARY}20`} />
      {/* simple painting: sun + horizon */}
      <circle cx="44" cy="50" r="8" fill={WARM} />
      <line x1="22" y1="78" x2="66" y2="78" stroke={SLATE} strokeWidth="2" />
      <path d="M22 90 Q44 70 66 90" fill={SECONDARY} />
      {/* Climate badge */}
      <rect x="80" y="20" width="68" height="22" rx="11" fill={SECONDARY} />
      <text x="114" y="35" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0c2b29">CLIMATE 18°C</text>
      {/* Glove */}
      <g transform="translate(86 52)">
        <path
          d="M0 18 Q0 6 10 6 L18 6 Q22 0 28 0 Q34 0 34 8 V14 Q40 14 40 22 V36 Q40 44 32 44 H8 Q0 44 0 36 Z"
          fill="#fff"
          stroke={SECONDARY}
          strokeWidth="2"
        />
        <line x1="14" y1="14" x2="14" y2="26" stroke={SECONDARY} strokeWidth="1.6" />
        <line x1="22" y1="12" x2="22" y2="26" stroke={SECONDARY} strokeWidth="1.6" />
        <line x1="30" y1="14" x2="30" y2="26" stroke={SECONDARY} strokeWidth="1.6" />
      </g>
      {/* Sparkles */}
      <path d="M134 70 L138 74 L134 78 L130 74 Z" fill={WARM} />
      <path d="M124 90 L127 93 L124 96 L121 93 Z" fill={WARM} />
    </svg>
  );
}

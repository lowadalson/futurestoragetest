import { Box, Button, Chip, Container, Divider, Grid, Paper, Stack, Typography } from '@mui/material';

const PRIMARY = '#A78BFA';
const GREEN = '#34D399';
const WARM = '#FFB54C';
const SLATE = '#E8E6F0';
const MUTED = '#9CA3AF';

const REASONS: {
  number: string;
  title: string;
  body: string;
  accent: string;
  icon: React.ReactNode;
}[] = [
  {
    number: '01',
    title: 'Your House Deserves Better',
    body: "Your home is for living, not for hoarding. Every square metre consumed by rarely-used boxes is space stolen from your life. FutureStorage moves the clutter out so your home can breathe again.",
    accent: PRIMARY,
    icon: <HomeIcon />,
  },
  {
    number: '02',
    title: 'Valuables Near You. Everything Else? Further Away.',
    body: "Expensive, sentimental or frequently-needed items stay at a nearby Singapore facility for quick retrieval. Bulky seasonal gear or low-use inventory moves to Malaysia where storage costs a fraction of the price.",
    accent: GREEN,
    icon: <ProximityIcon />,
  },
  {
    number: '03',
    title: 'Near or Far Based on Value & Utility Frequency',
    body: "Our AI scores every item by how often you need it and what it's worth. High-frequency, high-value? Singapore express lane. Low-frequency, low-value? Malaysia archive tier. You pay only for the proximity you actually use.",
    accent: '#818CF8',
    icon: <FrequencyIcon />,
  },
  {
    number: '04',
    title: 'Duration-Aware Pricing',
    body: "Storing for a week is different from storing for a year. Our pricing engine adapts: short-term stays are optimised for fast access, long-term archival gets the deepest cost savings. No lock-in contracts — adjust any time.",
    accent: WARM,
    icon: <DurationIcon />,
  },
  {
    number: '05',
    title: 'Large + Low Use = Store Further for Less',
    body: "A bulky sofa you won't need for six months has no business occupying premium Singapore warehouse space. FutureStorage routes large, infrequent items to Johor Bahru facilities — saving you up to 60% per cubic metre.",
    accent: '#F472B6',
    icon: <SizeIcon />,
  },
  {
    number: '06',
    title: 'Insurance Is Opt-In — Store Smart Instead',
    body: "Insurance premiums don't get cheaper for storage. Our honest advice: don't store irreplaceable valuables — keep those at home or in a safe. For everything else, our telemetry-backed facilities de-risk damage. Insurance is always available but never pushed. Legal jurisdiction applies. T&C applies.",
    accent: '#FB923C',
    icon: <ShieldIcon />,
  },
];

export function WhyFutureStorage() {
  return (
    <Box
      sx={{
        position: 'relative',
        overflow: 'hidden',
        py: { xs: 8, md: 12 },
        background: 'linear-gradient(180deg, #0B0D1A 0%, #0F1128 50%, #0B0D1A 100%)',
      }}
    >
      {/* Decorative grid lines */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(167,139,250,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(167,139,250,0.04) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
          pointerEvents: 'none',
        }}
      />

      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
        <Stack spacing={1.5} sx={{ mb: 6, textAlign: 'center' }}>
          <Chip
            label="Business Model"
            sx={{
              alignSelf: 'center',
              bgcolor: 'rgba(167,139,250,0.12)',
              color: PRIMARY,
              fontWeight: 700,
              letterSpacing: 0.8,
              border: '1px solid rgba(167,139,250,0.25)',
            }}
          />
          <Typography
            variant="h3"
            sx={{
              fontSize: { xs: 30, md: 44 },
              background: 'linear-gradient(135deg, #E8E6F0 20%, #A78BFA 80%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Why FutureStorage?
          </Typography>
          <Typography variant="body1" sx={{ color: MUTED, maxWidth: 640, mx: 'auto', fontSize: 17 }}>
            We rethink where your belongings live — matching proximity, cost and frequency
            so you never overpay for space you don't need.
          </Typography>
        </Stack>

        <Grid container spacing={3}>
          {REASONS.map((r) => (
            <Grid item xs={12} md={6} key={r.number}>
              <Paper
                elevation={0}
                sx={{
                  p: 3.5,
                  height: '100%',
                  bgcolor: 'rgba(18,21,42,0.5)',
                  border: '1px solid rgba(167,139,250,0.1)',
                  backdropFilter: 'blur(6px)',
                  position: 'relative',
                  overflow: 'hidden',
                  transition: 'transform .3s, box-shadow .3s, border-color .3s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    borderColor: `${r.accent}55`,
                    boxShadow: `0 12px 40px ${r.accent}22`,
                  },
                }}
              >
                {/* Accent glow top-left */}
                <Box
                  sx={{
                    position: 'absolute',
                    top: -40,
                    left: -40,
                    width: 120,
                    height: 120,
                    borderRadius: '50%',
                    background: `radial-gradient(circle, ${r.accent}18 0%, transparent 70%)`,
                    pointerEvents: 'none',
                  }}
                />
                <Stack direction="row" spacing={2} alignItems="flex-start" sx={{ position: 'relative' }}>
                  <Box
                    sx={{
                      width: 56,
                      height: 56,
                      borderRadius: 3,
                      display: 'grid',
                      placeItems: 'center',
                      background: `linear-gradient(135deg, ${r.accent}20, ${r.accent}08)`,
                      border: `1px solid ${r.accent}30`,
                      flexShrink: 0,
                    }}
                  >
                    {r.icon}
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <Typography
                      variant="overline"
                      sx={{ color: r.accent, fontWeight: 800, letterSpacing: 2, fontSize: 11 }}
                    >
                      {r.number}
                    </Typography>
                    <Typography variant="h6" sx={{ color: SLATE, lineHeight: 1.3, mb: 1 }}>
                      {r.title}
                    </Typography>
                    <Typography variant="body2" sx={{ color: MUTED, lineHeight: 1.7 }}>
                      {r.body}
                    </Typography>
                  </Box>
                </Stack>
              </Paper>
            </Grid>
          ))}
        </Grid>

        {/* ── Space Vault callout ── */}
        <SpaceVaultCallout />
      </Container>
    </Box>
  );
}

/* ── Space Vault Callout ── */

const SPACE_ACCENT = '#60A5FA';
const SPACE_GOLD = '#FCD34D';

function SpaceVaultCallout() {
  return (
    <Box
      sx={{
        mt: 6,
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 4,
        background: 'linear-gradient(135deg, #020617 0%, #0C0A1A 40%, #020617 100%)',
        border: '1px solid rgba(96,165,250,0.25)',
        boxShadow: '0 0 60px rgba(96,165,250,0.08)',
        p: { xs: 4, md: 6 },
      }}
    >
      {/* Star field */}
      {[...Array(30)].map((_, i) => (
        <Box
          key={i}
          sx={{
            position: 'absolute',
            width: i % 4 === 0 ? 3 : 2,
            height: i % 4 === 0 ? 3 : 2,
            borderRadius: '50%',
            bgcolor: i % 5 === 0 ? SPACE_GOLD : i % 3 === 0 ? SPACE_ACCENT : '#fff',
            top: `${(i * 41) % 100}%`,
            left: `${(i * 67 + 11) % 100}%`,
            opacity: 0.3 + (i % 3) * 0.15,
            pointerEvents: 'none',
          }}
        />
      ))}
      {/* Orbital ring decoration */}
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          right: { xs: -60, md: 40 },
          transform: 'translateY(-50%)',
          width: { xs: 200, md: 300 },
          height: { xs: 200, md: 300 },
          pointerEvents: 'none',
          display: { xs: 'none', sm: 'block' },
        }}
      >
        <SpaceVaultArt />
      </Box>

      <Box sx={{ position: 'relative', zIndex: 1, maxWidth: { md: '65%' } }}>
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2, flexWrap: 'wrap', gap: 1 }}>
          <Chip
            label="SPACE VAULT"
            sx={{
              bgcolor: 'rgba(96,165,250,0.15)',
              color: SPACE_ACCENT,
              fontWeight: 800,
              letterSpacing: 1.5,
              border: '1px solid rgba(96,165,250,0.35)',
              fontSize: 11,
            }}
          />
          <Chip
            label="HNW Clients Only"
            sx={{
              bgcolor: 'rgba(252,211,77,0.12)',
              color: SPACE_GOLD,
              fontWeight: 700,
              border: '1px solid rgba(252,211,77,0.25)',
              fontSize: 11,
            }}
          />
          <Chip
            label="Insurance Required"
            sx={{
              bgcolor: 'rgba(248,113,113,0.12)',
              color: '#F87171',
              fontWeight: 700,
              border: '1px solid rgba(248,113,113,0.25)',
              fontSize: 11,
            }}
          />
        </Stack>

        <Typography
          variant="h3"
          sx={{
            fontSize: { xs: 26, md: 40 },
            fontWeight: 800,
            background: `linear-gradient(135deg, #E8E6F0 0%, ${SPACE_ACCENT} 60%, ${SPACE_GOLD} 100%)`,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            mb: 1.5,
          }}
        >
          Beyond Borders. Beyond Earth.
        </Typography>
        <Typography variant="body1" sx={{ color: MUTED, lineHeight: 1.8, mb: 3, fontSize: 16 }}>
          For high-net-worth clients relocating overseas, rebuilding their home, or placing items into
          decades-long custody — FutureStorage partners with{' '}
          <Box component="span" sx={{ color: SPACE_ACCENT, fontWeight: 700 }}>SpaceX</Box>,{' '}
          <Box component="span" sx={{ color: SPACE_GOLD, fontWeight: 700 }}>Amazon (Blue Origin)</Box>{' '}
          and orbital logistics providers to deliver your most precious belongings into the
          safest, most exotic long-term storage in existence: <em>space</em>.
        </Typography>

        <Divider sx={{ borderColor: 'rgba(96,165,250,0.12)', mb: 3 }} />

        <Grid container spacing={2} sx={{ mb: 3 }}>
          {[
            { label: 'Ideal for', value: 'Overseas relocation, home rebuild, heirloom archival' },
            { label: 'Access timeline', value: 'Years to decades — not days' },
            { label: 'Partners', value: 'SpaceX Starship Cargo · Blue Origin · Orbital Storage Providers' },
            { label: 'Insurance', value: 'Mandatory comprehensive coverage. T&C + legal jurisdiction applies.' },
          ].map((item) => (
            <Grid item xs={12} sm={6} key={item.label}>
              <Box>
                <Typography variant="overline" sx={{ color: SPACE_ACCENT, fontWeight: 700, letterSpacing: 1.5, fontSize: 10 }}>
                  {item.label}
                </Typography>
                <Typography variant="body2" sx={{ color: SLATE, lineHeight: 1.6, mt: 0.3 }}>
                  {item.value}
                </Typography>
              </Box>
            </Grid>
          ))}
        </Grid>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <Button
            variant="contained"
            size="large"
            sx={{
              background: `linear-gradient(135deg, ${SPACE_ACCENT} 0%, #2563EB 100%)`,
              boxShadow: `0 0 28px rgba(96,165,250,0.3)`,
              fontWeight: 700,
              '&:hover': { boxShadow: `0 0 40px rgba(96,165,250,0.5)` },
            }}
          >
            Enquire about Space Vault
          </Button>
          <Button
            variant="outlined"
            size="large"
            sx={{
              borderColor: 'rgba(96,165,250,0.3)',
              color: SPACE_ACCENT,
              '&:hover': { borderColor: SPACE_ACCENT, bgcolor: 'rgba(96,165,250,0.08)' },
            }}
          >
            View pricing &amp; T&amp;C
          </Button>
        </Stack>
      </Box>
    </Box>
  );
}

function SpaceVaultArt() {
  return (
    <svg viewBox="0 0 300 300" width="100%" style={{ display: 'block' }}>
      {/* Earth */}
      <circle cx="150" cy="220" r="60" fill="#0E1B4D" stroke="#1D4ED8" strokeWidth="1.5" />
      <ellipse cx="150" cy="220" rx="60" ry="14" fill="none" stroke="rgba(96,165,250,0.3)" strokeWidth="1" />
      <circle cx="130" cy="205" r="12" fill="#1D4ED8" opacity="0.6" />
      <circle cx="165" cy="225" r="18" fill="#1E40AF" opacity="0.5" />
      {/* Orbit ring */}
      <ellipse cx="150" cy="160" rx="110" ry="40" fill="none" stroke={SPACE_ACCENT} strokeWidth="1" strokeDasharray="6 4" opacity="0.5" />
      {/* Rocket */}
      <g transform="translate(150 70) rotate(10)">
        <path d="M0 -30 Q8 -10 8 10 L0 20 L-8 10 Q-8 -10 0 -30Z" fill={SPACE_ACCENT} />
        <path d="M-8 10 L-16 20 L-8 14Z" fill="#1D4ED8" />
        <path d="M8 10 L16 20 L8 14Z" fill="#1D4ED8" />
        <path d="M-3 -8 Q0 -15 3 -8" stroke="#fff" strokeWidth="1.5" fill="none" opacity="0.6" />
        {/* Flame */}
        <path d="M-5 20 Q0 36 5 20" fill={SPACE_GOLD} opacity="0.9" />
        <path d="M-3 20 Q0 28 3 20" fill="#FFF" opacity="0.6" />
      </g>
      {/* Orbit dot */}
      <circle cx="258" cy="145" r="5" fill={SPACE_ACCENT} opacity="0.8" />
      <circle cx="258" cy="145" r="9" fill="none" stroke={SPACE_ACCENT} strokeWidth="1" opacity="0.4" />
      {/* Storage pod in orbit */}
      <g transform="translate(46 148)">
        <rect x="-12" y="-8" width="24" height="16" rx="3" fill="#1E293B" stroke={SPACE_GOLD} strokeWidth="1.5" />
        <line x1="-12" y1="0" x2="12" y2="0" stroke={SPACE_GOLD} strokeWidth="1" opacity="0.5" />
        <text x="0" y="4" textAnchor="middle" fontSize="7" fill={SPACE_GOLD} fontWeight="800">VAULT</text>
      </g>
      {/* Stars */}
      <circle cx="40" cy="40" r="1.5" fill="#fff" opacity="0.7" />
      <circle cx="270" cy="60" r="2" fill={SPACE_GOLD} opacity="0.8" />
      <circle cx="20" cy="130" r="1.5" fill="#fff" opacity="0.5" />
      <circle cx="280" cy="200" r="1.5" fill={SPACE_ACCENT} opacity="0.6" />
      <circle cx="90" cy="20" r="1" fill="#fff" opacity="0.6" />
    </svg>
  );
}

/* ── Inline SVG icons ── */

function HomeIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <path d="M4 14L14 4L24 14V24C24 25.1 23.1 26 22 26H6C4.9 26 4 25.1 4 24V14Z" stroke={PRIMARY} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill={`${PRIMARY}20`} />
      <path d="M11 26V16H17V26" stroke={PRIMARY} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ProximityIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <circle cx="9" cy="12" r="5" stroke={GREEN} strokeWidth="2" fill={`${GREEN}20`} />
      <circle cx="9" cy="12" r="1.5" fill={GREEN} />
      <circle cx="21" cy="18" r="4" stroke={GREEN} strokeWidth="1.5" fill="none" strokeDasharray="2 2" />
      <path d="M14 12L17 16" stroke={GREEN} strokeWidth="1.5" strokeDasharray="2 2" />
      <text x="19" y="20" fontSize="6" fill={GREEN} fontWeight="800" textAnchor="middle">MY</text>
      <text x="9" y="24" fontSize="6" fill={GREEN} fontWeight="800" textAnchor="middle">SG</text>
    </svg>
  );
}

function FrequencyIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <rect x="3" y="18" width="5" height="8" rx="1.5" fill="#818CF820" stroke="#818CF8" strokeWidth="1.5" />
      <rect x="11" y="12" width="5" height="14" rx="1.5" fill="#818CF850" stroke="#818CF8" strokeWidth="1.5" />
      <rect x="19" y="4" width="5" height="22" rx="1.5" fill="#818CF8" stroke="#818CF8" strokeWidth="1.5" />
    </svg>
  );
}

function DurationIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <circle cx="14" cy="14" r="11" stroke={WARM} strokeWidth="2" fill={`${WARM}15`} />
      <circle cx="14" cy="14" r="1.5" fill={WARM} />
      <path d="M14 7V14L19 17" stroke={WARM} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function SizeIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <rect x="3" y="10" width="22" height="15" rx="3" stroke="#F472B6" strokeWidth="2" fill="#F472B620" />
      <path d="M8 10V7C8 5.34 9.34 4 11 4H17C18.66 4 20 5.34 20 7V10" stroke="#F472B6" strokeWidth="2" />
      <path d="M3 16H25" stroke="#F472B6" strokeWidth="1.5" strokeOpacity="0.4" />
      <text x="14" y="22" fontSize="7" fill="#F472B6" fontWeight="800" textAnchor="middle">XL</text>
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <path d="M14 2L24 6V14C24 20 20 24.5 14 26C8 24.5 4 20 4 14V6L14 2Z" stroke="#FB923C" strokeWidth="2" fill="#FB923C15" />
      <path d="M10 14L13 17L18 11" stroke="#FB923C" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}

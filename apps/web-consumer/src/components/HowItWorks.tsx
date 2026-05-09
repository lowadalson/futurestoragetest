import { Box, Chip, Container, Divider, Grid, Stack, Typography } from '@mui/material';

const PRIMARY = '#A78BFA';
const GREEN = '#34D399';
const WARM = '#FFB54C';
const SLATE = '#E8E6F0';
const MUTED = '#9CA3AF';

const STORE_STEPS = [
  {
    key: 'Snap',
    icon: <SnapIcon />,
    accent: PRIMARY,
    desc: 'Photo your item — Aria measures it instantly, no tape required.',
  },
  {
    key: 'Select',
    icon: <SelectIcon />,
    accent: WARM,
    desc: 'Pick your storage tier and location: nearby SG or cheaper JB.',
  },
  {
    key: 'Send',
    icon: <SendIcon />,
    accent: GREEN,
    desc: 'An EV driver collects it. Done. Track every metre, live.',
  },
];

const RETRIEVE_STEPS = [
  {
    key: 'Choose',
    icon: <ChooseIcon />,
    accent: PRIMARY,
    desc: 'Find your item in My Items. Tap to request retrieval.',
  },
  {
    key: 'Collect',
    icon: <CollectIcon />,
    accent: GREEN,
    desc: 'We deliver it back to your door. Same EV fleet, same live pin.',
  },
];

export function HowItWorks() {
  return (
    <Box
      sx={{
        bgcolor: '#0D0F20',
        borderTop: '1px solid rgba(167,139,250,0.08)',
        borderBottom: '1px solid rgba(167,139,250,0.08)',
        py: { xs: 7, md: 10 },
      }}
    >
      <Container maxWidth="lg">
        <Stack spacing={1.5} sx={{ mb: 7, textAlign: 'center' }}>
          <Chip
            label="How It Works"
            sx={{
              alignSelf: 'center',
              bgcolor: 'rgba(167,139,250,0.1)',
              color: PRIMARY,
              fontWeight: 700,
              letterSpacing: 0.8,
              border: '1px solid rgba(167,139,250,0.2)',
            }}
          />
          <Typography
            variant="h3"
            sx={{
              fontSize: { xs: 28, md: 40 },
              background: 'linear-gradient(135deg, #E8E6F0 30%, #A78BFA 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Simple enough to do in 60 seconds.
          </Typography>
        </Stack>

        {/* ── Store flow ── */}
        <FlowRow
          label="Store"
          labelColor={PRIMARY}
          steps={STORE_STEPS}
        />

        <Divider sx={{ my: 5, borderColor: 'rgba(167,139,250,0.08)' }} />

        {/* ── Retrieve flow ── */}
        <FlowRow
          label="Retrieve"
          labelColor={GREEN}
          steps={RETRIEVE_STEPS}
        />
      </Container>
    </Box>
  );
}

function FlowRow({
  label,
  labelColor,
  steps,
}: {
  label: string;
  labelColor: string;
  steps: typeof STORE_STEPS;
}) {
  return (
    <Box>
      <Typography
        variant="overline"
        sx={{ color: labelColor, fontWeight: 800, letterSpacing: 2, mb: 3, display: 'block' }}
      >
        {label}
      </Typography>
      <Grid container spacing={0} alignItems="stretch">
        {steps.map((step, i) => (
          <Grid item xs={12} md key={step.key} sx={{ display: 'flex', alignItems: 'stretch' }}>
            <Stack direction="row" alignItems="stretch" sx={{ width: '100%' }}>
              {/* Step card */}
              <Box
                sx={{
                  flex: 1,
                  p: { xs: 3, md: 3.5 },
                  borderRadius: 3,
                  border: `1px solid ${step.accent}25`,
                  bgcolor: `${step.accent}08`,
                  position: 'relative',
                  overflow: 'hidden',
                  transition: 'border-color .25s, box-shadow .25s',
                  '&:hover': {
                    borderColor: `${step.accent}55`,
                    boxShadow: `0 8px 32px ${step.accent}18`,
                  },
                }}
              >
                {/* Number watermark */}
                <Typography
                  sx={{
                    position: 'absolute',
                    top: 8,
                    right: 14,
                    fontSize: 48,
                    fontWeight: 900,
                    color: `${step.accent}0D`,
                    lineHeight: 1,
                    userSelect: 'none',
                  }}
                >
                  {i + 1}
                </Typography>

                <Box
                  sx={{
                    width: 52,
                    height: 52,
                    borderRadius: 3,
                    display: 'grid',
                    placeItems: 'center',
                    background: `linear-gradient(135deg, ${step.accent}25, ${step.accent}10)`,
                    border: `1px solid ${step.accent}30`,
                    mb: 2,
                  }}
                >
                  {step.icon}
                </Box>
                <Typography
                  variant="h5"
                  sx={{
                    fontWeight: 800,
                    color: step.accent,
                    mb: 0.75,
                    fontSize: { xs: 22, md: 26 },
                  }}
                >
                  {step.key}
                </Typography>
                <Typography variant="body2" sx={{ color: MUTED, lineHeight: 1.65 }}>
                  {step.desc}
                </Typography>
              </Box>

              {/* Arrow connector (not after last step) */}
              {i < steps.length - 1 && (
                <Box
                  sx={{
                    display: { xs: 'none', md: 'flex' },
                    alignItems: 'center',
                    px: 1.5,
                    color: MUTED,
                    flexShrink: 0,
                  }}
                >
                  <ArrowRight color={step.accent} />
                </Box>
              )}
            </Stack>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

/* ── SVG icons ── */

function SnapIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <rect x="3" y="7" width="22" height="17" rx="3" stroke={PRIMARY} strokeWidth="2" fill={`${PRIMARY}15`} />
      <circle cx="14" cy="15.5" r="4.5" stroke={PRIMARY} strokeWidth="2" />
      <circle cx="14" cy="15.5" r="1.5" fill={PRIMARY} />
      <path d="M10 7V5.5C10 4.7 10.7 4 11.5 4H16.5C17.3 4 18 4.7 18 5.5V7" stroke={PRIMARY} strokeWidth="1.8" />
      <circle cx="22" cy="10" r="1.5" fill={PRIMARY} />
    </svg>
  );
}

function SelectIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <rect x="3" y="3" width="9" height="9" rx="2" stroke={WARM} strokeWidth="1.8" fill={`${WARM}15`} />
      <rect x="16" y="3" width="9" height="9" rx="2" stroke={WARM} strokeWidth="1.8" fill="none" strokeOpacity="0.4" />
      <rect x="3" y="16" width="9" height="9" rx="2" stroke={WARM} strokeWidth="1.8" fill="none" strokeOpacity="0.4" />
      <rect x="16" y="16" width="9" height="9" rx="2" stroke={WARM} strokeWidth="1.8" fill="none" strokeOpacity="0.4" />
      <path d="M6 7.5L7.5 9L10 6" stroke={WARM} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <path d="M4 14H22M22 14L16 8M22 14L16 20" stroke={GREEN} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="22" cy="14" r="4" fill={`${GREEN}20`} stroke={GREEN} strokeWidth="1.5" />
    </svg>
  );
}

function ChooseIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <rect x="3" y="8" width="22" height="16" rx="3" stroke={PRIMARY} strokeWidth="2" fill={`${PRIMARY}12`} />
      <path d="M3 13H25" stroke={PRIMARY} strokeWidth="1.5" strokeOpacity="0.4" />
      <circle cx="9" cy="19" r="2.5" stroke={PRIMARY} strokeWidth="1.8" />
      <circle cx="9" cy="19" r="1" fill={PRIMARY} />
      <rect x="14" y="17.5" width="8" height="3" rx="1.5" fill={`${PRIMARY}40`} />
      <path d="M8 8V5" stroke={PRIMARY} strokeWidth="2" strokeLinecap="round" />
      <path d="M14" />
      <path d="M20 8V5" stroke={PRIMARY} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function CollectIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <path d="M14 4L14 18M14 18L9 13M14 18L19 13" stroke={GREEN} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 22H24" stroke={GREEN} strokeWidth="2.2" strokeLinecap="round" />
      <rect x="9" y="22" width="10" height="3" rx="1.5" fill={`${GREEN}30`} />
    </svg>
  );
}

function ArrowRight({ color }: { color: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <path d="M4 10H16M16 10L11 5M16 10L11 15" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" opacity="0.5" />
    </svg>
  );
}

/* referenced but unused — keep TS happy */
const _unused = SLATE;
void _unused;

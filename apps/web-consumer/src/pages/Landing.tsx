import { Box, Button, Container, Grid, Paper, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useEffect, useState } from 'react';
import type { FacilityDTO } from '@future-aistorage/shared';
import { api } from '../api.js';
import { MapView, QUICK_JUMP_PRESETS } from '../components/MapView.js';
import { ValueProp } from '../components/ValueProp.js';
import { WhyFutureStorage } from '../components/WhyFutureStorage.js';
import { HowItWorks } from '../components/HowItWorks.js';

/* CSS keyframes injected once */
const starKeyframes = `
@keyframes twinkle {
  0%, 100% { opacity: 0.15; }
  50% { opacity: 0.8; }
}
@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-12px); }
}
`;

export function Landing() {
  const [facilities, setFacilities] = useState<FacilityDTO[]>([]);
  useEffect(() => {
    api<{ facilities: FacilityDTO[] }>('/facilities').then((r) => setFacilities(r.facilities)).catch(() => {});
  }, []);
  return (
    <>
      {/* inject keyframes */}
      <style>{starKeyframes}</style>

      {/* ── Hero ── */}
      <Box
        sx={{
          position: 'relative',
          overflow: 'hidden',
          background: 'radial-gradient(ellipse 80% 60% at 50% 0%, #1E1145 0%, #0B0D1A 70%)',
          pb: { xs: 6, md: 10 },
          pt: { xs: 4, md: 8 },
        }}
      >
        {/* Decorative star dots */}
        {[...Array(40)].map((_, i) => (
          <Box
            key={i}
            sx={{
              position: 'absolute',
              width: i % 3 === 0 ? 3 : 2,
              height: i % 3 === 0 ? 3 : 2,
              borderRadius: '50%',
              bgcolor: i % 5 === 0 ? '#A78BFA' : i % 3 === 0 ? '#34D399' : '#fff',
              top: `${(i * 37) % 100}%`,
              left: `${(i * 53 + 17) % 100}%`,
              opacity: 0.25,
              animation: `twinkle ${2 + (i % 4)}s ease-in-out ${(i % 7) * 0.4}s infinite`,
              pointerEvents: 'none',
            }}
          />
        ))}

        {/* Glow orbs */}
        <Box
          sx={{
            position: 'absolute',
            top: '-20%',
            left: '20%',
            width: 500,
            height: 500,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(167,139,250,0.12) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            bottom: '-30%',
            right: '10%',
            width: 400,
            height: 400,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(52,211,153,0.08) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />

        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
          <Grid container spacing={6} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography
                variant="h2"
                sx={{
                  fontSize: { xs: 38, md: 56 },
                  background: 'linear-gradient(135deg, #E8E6F0 30%, #A78BFA 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Storage that{' '}
                <Box
                  component="span"
                  sx={{
                    background: 'linear-gradient(135deg, #A78BFA 0%, #34D399 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  thinks
                </Box>{' '}
                for you.
              </Typography>
              <Typography variant="h6" color="text.secondary" sx={{ mt: 2, fontWeight: 400 }}>
                Snap a photo. Aria, our AI concierge, measures it, packs it, and dispatches an EV driver.
                You only ever pay the cheapest price &mdash; if we find a better fit, the saving comes back as credit.
              </Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 4 }}>
                <Button
                  size="large"
                  variant="contained"
                  component={RouterLink}
                  to="/store/new"
                  data-tour="cta-store"
                  sx={{
                    background: 'linear-gradient(135deg, #A78BFA 0%, #7C3AED 100%)',
                    boxShadow: '0 0 24px rgba(167,139,250,0.35)',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #C4B5FD 0%, #A78BFA 100%)',
                      boxShadow: '0 0 32px rgba(167,139,250,0.5)',
                    },
                  }}
                >
                  Store something now
                </Button>
                <Button
                  size="large"
                  variant="outlined"
                  component={RouterLink}
                  to="/items"
                  sx={{
                    borderColor: 'rgba(167,139,250,0.3)',
                    color: '#C4B5FD',
                    '&:hover': { borderColor: '#A78BFA', bgcolor: 'rgba(167,139,250,0.08)' },
                  }}
                >
                  View my items
                </Button>
                <Button
                  size="large"
                  variant="text"
                  href="#why-futurestorage"
                  sx={{ color: '#34D399' }}
                >
                  Why FutureStorage &darr;
                </Button>
              </Stack>
              <Stack direction="row" spacing={3} sx={{ mt: 5, color: 'text.secondary' }}>
                <Item title="No measuring tape" desc="AI does it from a photo" />
                <Item title="EV-only fleet" desc="Grab today, driverless tomorrow" />
                <Item title="Credit on savings" desc="Up to 20% back" />
              </Stack>
            </Grid>
            <Grid item xs={12} md={6}>
              <Paper
                elevation={0}
                sx={{
                  p: 1.5,
                  border: '1px solid rgba(167,139,250,0.2)',
                  bgcolor: 'rgba(18,21,42,0.6)',
                  backdropFilter: 'blur(8px)',
                  boxShadow: '0 0 40px rgba(167,139,250,0.08)',
                }}
              >
                <MapView
                  height={420}
                  markers={facilities.map((f) => ({
                    id: f.id,
                    position: f.location,
                    type: 'facility',
                    popup: (
                      <Box>
                        <strong>{f.name}</strong>
                        <br />
                        {f.address}
                        <br />
                        <small>{Math.round(f.availableM3)} m&sup3; free</small>
                      </Box>
                    ),
                  }))}
                  fitTo={facilities.map((f) => f.location)}
                  quickJumps={QUICK_JUMP_PRESETS}
                />
              </Paper>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* ── How It Works ── */}
      <HowItWorks />

      {/* ── Why FutureStorage (business model) ── */}
      <Box id="why-futurestorage">
        <WhyFutureStorage />
      </Box>

      {/* ── Value prop (existing detailed pillars) ── */}
      <Box id="why-aistorage">
        <ValueProp />
      </Box>
    </>
  );
}

function Item({ title, desc }: { title: string; desc: string }) {
  return (
    <Box>
      <Typography variant="subtitle2" color="text.primary">{title}</Typography>
      <Typography variant="caption">{desc}</Typography>
    </Box>
  );
}

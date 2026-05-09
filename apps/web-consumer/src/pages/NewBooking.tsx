import { useEffect, useMemo, useState } from 'react';
import {
  Container,
  Paper,
  Stack,
  Typography,
  Stepper,
  Step,
  StepLabel,
  Button,
  Box,
  Grid,
  TextField,
  MenuItem,
  Alert,
  Chip,
  Switch,
} from '@mui/material';
import { AvatarChat, welcomeScript, measurementScript, scanScript, varianceScript } from '@future-aistorage/ai-avatar';
import { MeasureCapture, type MeasureResult } from '@future-aistorage/ai-measure';
import { formatCents, type FacilityDTO, type QuoteResponse } from '@future-aistorage/shared';
import { api, uploadPhoto } from '../api.js';
import { useNavigate } from 'react-router-dom';

const STEPS = ['Greeting', 'Photo + measure', 'Quote', 'Confirm'];

type ServiceTier = 'self_load' | 'human_mover' | 'white_glove';

interface TierMeta {
  id: ServiceTier;
  label: string;
  badge: string;
  upliftPct: number;
  blurb: string;
  accent: string;
}
const TIERS: TierMeta[] = [
  {
    id: 'self_load',
    label: 'Self-load',
    badge: 'Default · cheapest',
    upliftPct: 0,
    blurb: 'You drop the item into the EV pod. Aria handles everything else.',
    accent: '#7C5CFF',
  },
  {
    id: 'human_mover',
    label: 'Human mover',
    badge: 'Popular',
    upliftPct: 0.3,
    blurb: 'On-call mover packs, lifts and carries the item. Premium for human reliability.',
    accent: '#FFB54C',
  },
  {
    id: 'white_glove',
    label: 'White-glove',
    badge: 'Concierge',
    upliftPct: 0.9,
    blurb: 'Climate crate + appraiser. Art, wine, instruments, irreplaceable items.',
    accent: '#3DD9C9',
  },
];

/**
 * Insurance premium suggestion: 1.2 % of declared value per month, capped.
 * The system *recommends skipping* unless declaredValue exceeds an irreplaceability
 * threshold — telemetry already de-risks most damage events.
 */
const INSURANCE_RATE = 0.012;

export function NewBooking() {
  const [step, setStep] = useState(0);
  const [measure, setMeasure] = useState<MeasureResult | null>(null);
  const [livePreview, setLivePreview] = useState<MeasureResult | null>(null);
  const [itemName, setItemName] = useState('Item to store');
  const [facilities, setFacilities] = useState<FacilityDTO[]>([]);
  const [facilityId, setFacilityId] = useState<string>('');
  const [pickupAddress, setPickupAddress] = useState('1 Demo Street, Singapore 123456');
  const [pickupLat, setPickupLat] = useState(1.32);
  const [pickupLng, setPickupLng] = useState(103.78);
  const [rentalDays, setRentalDays] = useState(30);
  const [quote, setQuote] = useState<QuoteResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [createdItemId, setCreatedItemId] = useState<string | null>(null);
  const [serviceTier, setServiceTier] = useState<ServiceTier>('self_load');
  const [declaredValueCents, setDeclaredValueCents] = useState<number>(5000_00);
  const [insuranceOptIn, setInsuranceOptIn] = useState<boolean>(false);
  const nav = useNavigate();

  const tierMeta = TIERS.find((t) => t.id === serviceTier)!;
  const tierUpliftCents = quote
    ? Math.round((quote.basePriceCents + quote.transportCents) * tierMeta.upliftPct)
    : 0;
  const insurancePremiumCents = insuranceOptIn
    ? Math.round(declaredValueCents * INSURANCE_RATE * (rentalDays / 30))
    : 0;
  const grandTotalCents = quote
    ? quote.totalCents + tierUpliftCents + insurancePremiumCents
    : 0;

  useEffect(() => {
    api<{ facilities: FacilityDTO[] }>('/facilities').then((r) => {
      setFacilities(r.facilities);
      if (r.facilities[0]) setFacilityId(r.facilities[0].id);
    });
  }, []);

  const variantText = useMemo(() => {
    if (!quote) return null;
    return varianceScript(
      formatCents(quote.totalCents),
      formatCents(quote.varianceLowCents),
      formatCents(quote.varianceHighCents),
    );
  }, [quote]);

  async function onMeasured(r: MeasureResult) {
    setMeasure(r);
    setErr(null);
    setBusy(true);
    try {
      let photoUrl: string | null = null;
      const blob = await (await fetch(r.photoDataUrl)).blob();
      const up = await uploadPhoto(blob);
      photoUrl = up.url;
      const item = await api<{ item: { id: string } }>('/items', {
        method: 'POST',
        body: {
          name: itemName,
          photoUrl,
          declaredValueCents: 0,
          dims: {
            widthCm: r.widthCm,
            heightCm: r.heightCm,
            depthCm: r.depthCm,
            weightKg: r.weightKg,
            fragile: r.fragile,
          },
          measureConfidence: r.confidence,
        },
      });
      setCreatedItemId(item.item.id);
      setStep(2);
      const q = await api<QuoteResponse>('/bookings/quote', {
        method: 'POST',
        body: {
          itemIds: [item.item.id],
          pickup: { lat: pickupLat, lng: pickupLng },
          facilityId,
          rentalDays,
        },
      });
      setQuote(q);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function confirm() {
    if (!createdItemId) return;
    setBusy(true);
    setErr(null);
    try {
      const out = await api<{ booking: { id: string } }>('/bookings', {
        method: 'POST',
        body: {
          itemIds: [createdItemId],
          pickup: { lat: pickupLat, lng: pickupLng },
          pickupAddress,
          facilityId,
          rentalDays,
          packagingCode: quote?.recommendedPackaging?.code,
        },
      });
      nav(`/track/${out.booking.id}`);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Stepper activeStep={step} sx={{ mb: 4 }}>
        {STEPS.map((s) => (
          <Step key={s}>
            <StepLabel>{s}</StepLabel>
          </Step>
        ))}
      </Stepper>
      {err && <Alert severity="error" sx={{ mb: 2 }}>{err}</Alert>}
      <Grid container spacing={3}>
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 3, position: 'sticky', top: 96 }} data-tour="aria-card">
            <Typography variant="h6" sx={{ mb: 1 }}>Aria \u2014 your AI concierge</Typography>
            {step === 0 && <AvatarChat script={welcomeScript} onComplete={() => setStep(1)} />}
            {step === 1 && !livePreview && (
              <AvatarChat
                script={[
                  { speaker: 'avatar', text: 'Snap a photo with a credit card or A4 paper next to your item, then drag boxes around the item and the reference. I\u2019ll measure it.' },
                ]}
              />
            )}
            {step === 1 && livePreview && (
              <AvatarChat
                key={`scan-${livePreview.widthCm}-${livePreview.heightCm}-${livePreview.depthCm}`}
                script={scanScript({
                  widthCm: livePreview.widthCm,
                  heightCm: livePreview.heightCm,
                  depthCm: livePreview.depthCm,
                })}
              />
            )}
            {step === 2 && measure && (
              <AvatarChat
                script={[
                  ...measurementScript({
                    widthCm: measure.widthCm,
                    heightCm: measure.heightCm,
                    depthCm: measure.depthCm,
                    confidence: measure.confidence,
                  }),
                  ...(variantText ?? []),
                ]}
              />
            )}
            {step === 3 && (
              <AvatarChat
                script={[
                  { speaker: 'avatar', text: 'Final check on the pickup details. When you confirm, an EV driver will be on the way and you\u2019ll see them moving live on the map.' },
                ]}
              />
            )}
          </Paper>
        </Grid>
        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 3 }} data-tour={step === 1 ? 'measure-card' : step === 2 ? 'quote-card' : undefined}>
            {step === 0 && (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="h5" sx={{ mb: 2 }}>Hi! Let\u2019s store something.</Typography>
                <Button size="large" variant="contained" onClick={() => setStep(1)}>I\u2019m ready</Button>
              </Box>
            )}
            {step === 1 && (
              <Stack spacing={2}>
                <TextField
                  label="Item name"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                />
                <MeasureCapture onMeasured={onMeasured} onPreview={setLivePreview} />
              </Stack>
            )}
            {step === 2 && quote && (
              <Stack spacing={2}>
                <Typography variant="h5">Your quote</Typography>
                <PriceLine label="Storage" value={formatCents(quote.basePriceCents)} sub={`${quote.totalBillableM3.toFixed(3)} m\u00b3 \u00d7 ${rentalDays} days`} />
                <PriceLine label="Packaging" value={formatCents(quote.packagingCents)} sub={quote.recommendedPackaging?.name ?? ''} />
                <PriceLine label="Transport" value={formatCents(quote.transportCents)} sub={`${quote.distanceKm} km`} />
                <PriceLine label="Dispatch" value={formatCents(quote.dispatchFeeCents)} />

                <Box sx={{ pt: 1 }}>
                  <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700, letterSpacing: 1.2 }}>
                    Service tier
                  </Typography>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.2} sx={{ mt: 1 }}>
                    {TIERS.map((t) => {
                      const active = t.id === serviceTier;
                      const upliftLabel = t.upliftPct === 0 ? 'No uplift' : `+${Math.round(t.upliftPct * 100)} %`;
                      return (
                        <Box
                          key={t.id}
                          onClick={() => setServiceTier(t.id)}
                          sx={{
                            flex: 1,
                            cursor: 'pointer',
                            p: 1.4,
                            borderRadius: 2,
                            border: `1.5px solid ${active ? t.accent : '#E4DEF7'}`,
                            background: active ? `${t.accent}10` : '#FFF',
                            transition: 'all .2s',
                          }}
                        >
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.4 }}>
                            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: t.accent }}>
                              {t.label}
                            </Typography>
                            <Chip
                              size="small"
                              label={upliftLabel}
                              sx={{ bgcolor: `${t.accent}22`, color: t.accent, fontWeight: 700, fontSize: 10 }}
                            />
                          </Box>
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.3 }}>
                            {t.blurb}
                          </Typography>
                        </Box>
                      );
                    })}
                  </Stack>
                  {serviceTier !== 'self_load' && (
                    <PriceLine
                      label={`${tierMeta.label} uplift`}
                      sub={`+${Math.round(tierMeta.upliftPct * 100)}% on storage + transport`}
                      value={`+ ${formatCents(tierUpliftCents)}`}
                    />
                  )}
                </Box>

                <Box sx={{ borderTop: '1px solid #EEE', pt: 2 }}>
                  <Typography variant="overline" color="text.secondary">Total</Typography>
                  <Typography variant="h4" sx={{ color: 'primary.main' }}>
                    {formatCents(quote.totalCents + tierUpliftCents)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Cheapest-price commitment. Potential savings of{' '}
                    {formatCents(quote.varianceLowCents)} \u2013 {formatCents(quote.varianceHighCents)}{' '}
                    returned as credit.
                  </Typography>
                </Box>
                <Button variant="contained" size="large" onClick={() => setStep(3)}>
                  Continue
                </Button>
              </Stack>
            )}
            {step === 3 && (
              <Stack spacing={2}>
                <Typography variant="h5">Pickup details</Typography>
                <TextField
                  label="Pickup address"
                  value={pickupAddress}
                  onChange={(e) => setPickupAddress(e.target.value)}
                />
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <TextField
                    label="Pickup lat"
                    type="number"
                    value={pickupLat}
                    onChange={(e) => setPickupLat(Number(e.target.value))}
                  />
                  <TextField
                    label="Pickup lng"
                    type="number"
                    value={pickupLng}
                    onChange={(e) => setPickupLng(Number(e.target.value))}
                  />
                </Box>
                <TextField
                  select
                  label="Facility"
                  value={facilityId}
                  onChange={(e) => setFacilityId(e.target.value)}
                >
                  {facilities.map((f) => (
                    <MenuItem key={f.id} value={f.id}>
                      {f.name} ({f.country})
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  label="Rental days"
                  type="number"
                  value={rentalDays}
                  onChange={(e) => setRentalDays(Number(e.target.value))}
                />

                {/* ─── Insurance opt-in ─── */}
                <Box
                  sx={{
                    p: 2,
                    border: '1px solid #EFEAFB',
                    borderRadius: 2,
                    background: insuranceOptIn ? '#FFF6E5' : '#FBFAFF',
                    transition: 'background .2s',
                  }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                        Optional insurance
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                        We <strong>recommend skipping</strong>. Climate + shock telemetry already de-risks
                        damage events. Add it only for irreplaceable items.
                      </Typography>
                    </Box>
                    <Switch
                      checked={insuranceOptIn}
                      onChange={(e) => setInsuranceOptIn(e.target.checked)}
                      color="warning"
                    />
                  </Stack>
                  {insuranceOptIn && (
                    <Stack spacing={1.2} sx={{ mt: 2 }}>
                      <TextField
                        size="small"
                        label="Declared value (S$)"
                        type="number"
                        value={(declaredValueCents / 100).toFixed(0)}
                        onChange={(e) =>
                          setDeclaredValueCents(Math.max(0, Math.round(Number(e.target.value) * 100)))
                        }
                        helperText={`Premium ${(INSURANCE_RATE * 100).toFixed(2)}% / month \u00b7 covers loss + damage`}
                      />
                      <PriceLine
                        label="Insurance premium"
                        sub={`Declared ${formatCents(declaredValueCents)} \u00b7 ${rentalDays} days`}
                        value={`+ ${formatCents(insurancePremiumCents)}`}
                      />
                    </Stack>
                  )}
                </Box>

                {/* ─── Grand total ─── */}
                <Box sx={{ borderTop: '1px solid #EEE', pt: 2 }}>
                  <Stack spacing={0.5}>
                    <PriceLine label="Quote subtotal" value={formatCents(quote?.totalCents ?? 0)} />
                    {tierUpliftCents > 0 && (
                      <PriceLine
                        label={`${tierMeta.label} uplift`}
                        value={`+ ${formatCents(tierUpliftCents)}`}
                      />
                    )}
                    {insurancePremiumCents > 0 && (
                      <PriceLine label="Insurance" value={`+ ${formatCents(insurancePremiumCents)}`} />
                    )}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', pt: 1 }}>
                      <Typography variant="overline" color="text.secondary">Grand total</Typography>
                      <Typography variant="h4" sx={{ color: 'primary.main' }}>
                        {formatCents(grandTotalCents)}
                      </Typography>
                    </Box>
                  </Stack>
                </Box>

                <Button variant="contained" size="large" disabled={busy} onClick={confirm}>
                  Confirm and dispatch EV driver
                </Button>
              </Stack>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
}

function PriceLine({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
      <Box>
        <Typography>{label}</Typography>
        {sub && <Typography variant="caption" color="text.secondary">{sub}</Typography>}
      </Box>
      <Typography sx={{ fontWeight: 600 }}>{value}</Typography>
    </Box>
  );
}

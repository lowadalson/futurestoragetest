import { useEffect, useMemo, useState } from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Stack,
  Chip,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Divider,
  IconButton,
  Tooltip,
  Button,
  Link,
  TextField,
  InputAdornment,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import DownloadIcon from '@mui/icons-material/Download';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import SearchIcon from '@mui/icons-material/Search';
import { MapContainer, TileLayer, CircleMarker, Popup, GeoJSON } from 'react-leaflet';
import { SG_GEOJSON, MY_GEOJSON, SG_MY_BOUNDS } from '@future-aistorage/shared';
import { api } from './api.js';

interface CompetitorOutlet {
  label: string;
  address: string;
  lat: number;
  lng: number;
}
interface CompetitorEntry {
  id: string;
  brand: string;
  segment: string;
  country: string;
  highlights: string;
  source: string;
  hqLat: number;
  hqLng: number;
  outlets: CompetitorOutlet[];
}
interface SegmentMeta {
  id: string;
  label: string;
  colour: string;
}
interface CompetitorPayload {
  generatedAt: string;
  entries: CompetitorEntry[];
  segments: SegmentMeta[];
  summary: {
    totalBrands: number;
    totalOutlets: number;
    bySegment: Record<string, { brands: number; outlets: number; label: string; colour: string }>;
  };
}

interface Pin {
  id: string;
  brand: string;
  segment: string;
  segmentLabel: string;
  colour: string;
  source: string;
  highlights: string;
  outletLabel: string;
  address: string;
  lat: number;
  lng: number;
}

/**
 * Builds a flat list of map pins (brand HQ + each outlet) from the competitor
 * inventory. Brand-only rows fall back to the HQ pin so they remain visible.
 */
function buildPins(entries: CompetitorEntry[], segments: SegmentMeta[]): Pin[] {
  const colourBy = new Map(segments.map((s) => [s.id, { label: s.label, colour: s.colour }]));
  const pins: Pin[] = [];
  for (const e of entries) {
    const meta = colourBy.get(e.segment) ?? { label: e.segment, colour: '#7C5CFF' };
    if (e.outlets.length === 0) {
      pins.push({
        id: `${e.id}-hq`,
        brand: e.brand,
        segment: e.segment,
        segmentLabel: meta.label,
        colour: meta.colour,
        source: e.source,
        highlights: e.highlights,
        outletLabel: 'HQ',
        address: '—',
        lat: e.hqLat,
        lng: e.hqLng,
      });
      continue;
    }
    for (const o of e.outlets) {
      pins.push({
        id: `${e.id}-${o.label}`,
        brand: e.brand,
        segment: e.segment,
        segmentLabel: meta.label,
        colour: meta.colour,
        source: e.source,
        highlights: e.highlights,
        outletLabel: o.label,
        address: o.address,
        lat: o.lat,
        lng: o.lng,
      });
    }
  }
  return pins;
}

/** Convert pins to a CSV blob and trigger a browser download. */
function downloadCsv(pins: Pin[]) {
  const header = ['brand', 'segment', 'outlet', 'address', 'lat', 'lng', 'highlights', 'source'];
  const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const rows = pins.map((p) =>
    [
      escape(p.brand),
      escape(p.segmentLabel),
      escape(p.outletLabel),
      escape(p.address),
      p.lat.toFixed(5),
      p.lng.toFixed(5),
      escape(p.highlights),
      escape(p.source),
    ].join(','),
  );
  const csv = [header.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `aistorage-competitors-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function Competitors() {
  const [data, setData] = useState<CompetitorPayload | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [activeSegments, setActiveSegments] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState('');

  const load = async () => {
    setRefreshing(true);
    try {
      const r = await api<CompetitorPayload>('/admin/competitors');
      setData(r);
      if (activeSegments.size === 0) {
        setActiveSegments(new Set(r.segments.map((s) => s.id)));
      }
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const allPins = useMemo(
    () => (data ? buildPins(data.entries, data.segments) : []),
    [data],
  );

  const visiblePins = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allPins.filter(
      (p) =>
        activeSegments.has(p.segment) &&
        (q.length === 0 ||
          p.brand.toLowerCase().includes(q) ||
          p.outletLabel.toLowerCase().includes(q) ||
          p.address.toLowerCase().includes(q)),
    );
  }, [allPins, activeSegments, search]);

  if (!data) {
    return (
      <Container sx={{ py: 6 }}>
        <Typography>Loading competitor landscape\u2026</Typography>
      </Container>
    );
  }

  const toggleSegment = (id: string) => {
    setActiveSegments((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const enableAll = () => setActiveSegments(new Set(data.segments.map((s) => s.id)));
  const disableAll = () => setActiveSegments(new Set());

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
        <Box>
          <Typography variant="overline" color="text.secondary">
            Market intelligence
          </Typography>
          <Typography variant="h5">Competitor landscape \u2014 Singapore</Typography>
          <Typography variant="caption" color="text.secondary">
            {data.summary.totalBrands} operators \u00b7 {data.summary.totalOutlets} pinned sites \u00b7 sources cited per row
          </Typography>
        </Box>
        <Stack direction="row" spacing={1} alignItems="center">
          <Button
            variant="outlined"
            size="small"
            startIcon={<DownloadIcon />}
            onClick={() => downloadCsv(visiblePins)}
          >
            Export CSV
          </Button>
          <Tooltip title="Refresh">
            <IconButton size="small" onClick={load} disabled={refreshing}>
              <RefreshIcon fontSize="small" sx={refreshing ? { animation: 'spin 1s linear infinite' } : {}} />
            </IconButton>
          </Tooltip>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </Stack>
      </Stack>

      <Grid container spacing={2}>
        <Grid item xs={12}>
          <Paper sx={{ p: 2, bgcolor: 'background.paper' }}>
            <Stack direction="row" alignItems="center" spacing={2} flexWrap="wrap" sx={{ rowGap: 1 }}>
              <Typography variant="overline" color="text.secondary">
                Segments
              </Typography>
              {data.segments.map((s) => {
                const meta = data.summary.bySegment[s.id];
                const active = activeSegments.has(s.id);
                return (
                  <Chip
                    key={s.id}
                    label={`${s.label} \u00b7 ${meta?.brands ?? 0}/${meta?.outlets ?? 0}`}
                    onClick={() => toggleSegment(s.id)}
                    sx={{
                      bgcolor: active ? `${s.colour}33` : 'transparent',
                      color: active ? s.colour : 'text.secondary',
                      border: `1px solid ${active ? s.colour : '#2a214d'}`,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  />
                );
              })}
              <Box sx={{ flex: 1 }} />
              <Button size="small" onClick={enableAll} disabled={activeSegments.size === data.segments.length}>
                All
              </Button>
              <Button size="small" onClick={disableAll} disabled={activeSegments.size === 0}>
                None
              </Button>
              <TextField
                size="small"
                placeholder="Search brand / outlet / address"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                }}
                sx={{ minWidth: 280 }}
              />
            </Stack>
            <Divider sx={{ my: 2, borderColor: '#241d4a' }} />
            <Typography variant="caption" color="text.secondary">
              Showing <strong>{visiblePins.length}</strong> of {allPins.length} pinned sites
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 1.5, bgcolor: 'background.paper' }}>
            <MapContainer
              center={[1.36, 103.82]}
              zoom={11}
              maxBounds={SG_MY_BOUNDS}
              style={{ height: 620, width: '100%', borderRadius: 14 }}
            >
              <TileLayer
                attribution='&copy; OpenStreetMap'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <GeoJSON
                data={SG_GEOJSON as never}
                style={{ color: '#7C5CFF', weight: 1, fillOpacity: 0.04 }}
              />
              <GeoJSON
                data={MY_GEOJSON as never}
                style={{ color: '#3DD9C9', weight: 1, fillOpacity: 0.04 }}
              />
              {visiblePins.map((p) => (
                <CircleMarker
                  key={p.id}
                  center={[p.lat, p.lng]}
                  radius={8}
                  pathOptions={{
                    color: '#0c0a1d',
                    weight: 1.5,
                    fillColor: p.colour,
                    fillOpacity: 0.85,
                  }}
                >
                  <Popup>
                    <Box sx={{ minWidth: 220 }}>
                      <Typography sx={{ fontWeight: 700, color: '#1a1538' }}>{p.brand}</Typography>
                      <Typography variant="caption" sx={{ color: p.colour, fontWeight: 600 }}>
                        {p.segmentLabel}
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#1a1538', mt: 0.5 }}>
                        {p.outletLabel} \u00b7 {p.address}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#5a547d', display: 'block', mt: 0.5 }}>
                        {p.highlights}
                      </Typography>
                      <Link
                        href={p.source}
                        target="_blank"
                        rel="noreferrer noopener"
                        sx={{ fontSize: 11, mt: 0.5, display: 'inline-flex', alignItems: 'center', gap: 0.3 }}
                      >
                        Source <OpenInNewIcon sx={{ fontSize: 11 }} />
                      </Link>
                    </Box>
                  </Popup>
                </CircleMarker>
              ))}
            </MapContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Stack spacing={2}>
            <Paper sx={{ p: 2.5, bgcolor: 'background.paper' }}>
              <Typography variant="overline" color="text.secondary">
                Market footprint
              </Typography>
              <Typography variant="h3" sx={{ color: 'primary.main', fontWeight: 700, my: 0.5 }}>
                {data.summary.totalOutlets}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                pinned sites across {data.summary.totalBrands} operators
              </Typography>
              <Divider sx={{ my: 1.5, borderColor: '#241d4a' }} />
              <Stack spacing={0.8}>
                {data.segments.map((s) => {
                  const meta = data.summary.bySegment[s.id];
                  return (
                    <Box key={s.id} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box
                        sx={{
                          width: 10,
                          height: 10,
                          borderRadius: '50%',
                          bgcolor: s.colour,
                          flexShrink: 0,
                        }}
                      />
                      <Typography variant="caption" sx={{ flex: 1, color: 'text.secondary' }}>
                        {s.label}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.primary', fontWeight: 600 }}>
                        {meta?.brands ?? 0} brands \u00b7 {meta?.outlets ?? 0} sites
                      </Typography>
                    </Box>
                  );
                })}
              </Stack>
            </Paper>
            <Paper sx={{ p: 2.5, bgcolor: 'background.paper' }}>
              <Typography variant="overline" color="text.secondary">
                Strategic read
              </Typography>
              <Typography variant="body2" sx={{ mt: 0.5 }}>
                <strong>Self-storage</strong> is the most fragmented (multi-site chains StorHub, Extra Space, Lock+Store) \u2014 strong
                target for the AI-managed valet flow.
              </Typography>
              <Typography variant="body2" sx={{ mt: 1 }}>
                <strong>3PL incumbents</strong> (DHL, DB Schenker, YCH) own large footprints in
                Tuas / Tampines \u2014 partner, do not compete.
              </Typography>
              <Typography variant="body2" sx={{ mt: 1 }}>
                <strong>Cold-chain & specialty</strong> (wine, art, records) are niche \u2014 high
                margin entry points if AIStorage adds climate / bonded SKU.
              </Typography>
            </Paper>
          </Stack>
        </Grid>

        <Grid item xs={12}>
          <Paper sx={{ p: 2, bgcolor: 'background.paper' }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
              <Typography variant="h6">Inventory</Typography>
              <Typography variant="caption" color="text.secondary">
                {visiblePins.length} pinned sites \u2014 click a row's source to verify
              </Typography>
            </Stack>
            <Box sx={{ maxHeight: 460, overflow: 'auto' }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell>Brand</TableCell>
                    <TableCell>Segment</TableCell>
                    <TableCell>Outlet</TableCell>
                    <TableCell>Address</TableCell>
                    <TableCell>Highlights</TableCell>
                    <TableCell>Source</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {visiblePins.map((p) => (
                    <TableRow key={p.id} hover>
                      <TableCell sx={{ fontWeight: 600 }}>{p.brand}</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={p.segmentLabel}
                          sx={{
                            bgcolor: `${p.colour}22`,
                            color: p.colour,
                            fontWeight: 600,
                            fontSize: 10,
                          }}
                        />
                      </TableCell>
                      <TableCell>{p.outletLabel}</TableCell>
                      <TableCell sx={{ fontSize: 12, color: 'text.secondary' }}>{p.address}</TableCell>
                      <TableCell sx={{ fontSize: 12, color: 'text.secondary', maxWidth: 360 }}>
                        {p.highlights}
                      </TableCell>
                      <TableCell>
                        <Link
                          href={p.source}
                          target="_blank"
                          rel="noreferrer noopener"
                          sx={{ fontSize: 11, display: 'inline-flex', alignItems: 'center', gap: 0.3 }}
                        >
                          Visit <OpenInNewIcon sx={{ fontSize: 11 }} />
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                  {visiblePins.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6}>
                        <Typography variant="caption" color="text.secondary">
                          No sites match the current filters.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
}

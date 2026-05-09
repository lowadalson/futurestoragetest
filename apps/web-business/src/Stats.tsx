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
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import { formatCents } from '@future-aistorage/shared';
import { api } from './api.js';
import { Sparkline, Donut, HorizontalBars, type DonutSegment } from './charts.js';

interface Stats {
  generatedAt: string;
  fleet: {
    totalDrivers: number;
    activeJobs: number;
    enRouteJobs: number;
    idleDrivers: number;
    completedToday: number;
  };
  bookings: {
    total: number;
    activeCount: number;
    completedCount: number;
    cancelledCount: number;
    todayCount: number;
    byStatus: Record<string, { count: number; label: string }>;
    last7Days: Array<{ date: string; bookings: number; revenueCents: number }>;
  };
  revenue: {
    todayCents: number;
    last7DaysCents: number;
    last30DaysCents: number;
    avgPerBookingCents: number;
  };
  storage: {
    totalCapacityM3: number;
    totalAvailableM3: number;
    totalUsedM3: number;
    utilisationPct: number;
    itemsStored: number;
    sgFacilities: number;
    myFacilities: number;
    facilities: Array<{
      id: string;
      name: string;
      country: string;
      capacityM3: number;
      availableM3: number;
      utilisationPct: number;
      bookings: number;
      revenueCents: number;
    }>;
  };
  credits: {
    totalEarnedCents: number;
    totalSpentCents: number;
    outstandingCents: number;
    avgEarnedPerBookingCents: number;
  };
  exceptions: {
    todayCount: number;
    last7DaysCount: number;
  };
  recentEvents: Array<{
    id: string;
    kind: string;
    message: string | null;
    bookingId: string | null;
    jobId: string | null;
    createdAt: string;
  }>;
}

const STATUS_PALETTE: Record<string, string> = {
  DRAFT: '#5A547D',
  MEASURED: '#7C5CFF',
  QUOTED: '#9B82FF',
  CONFIRMED: '#5C8BFF',
  SCHEDULED: '#3DA1FF',
  DRIVER_ASSIGNED: '#3DD9C9',
  EN_ROUTE_PICKUP: '#FFA64C',
  AT_PICKUP: '#FF8A5C',
  ITEM_VERIFIED: '#FF6FB1',
  IN_TRANSIT_FACILITY: '#9DDB6F',
  AT_FACILITY: '#5DC58A',
  STORED: '#27B86F',
  RETRIEVAL_REQUESTED: '#FFD24C',
  EN_ROUTE_DELIVERY: '#FFB54C',
  DELIVERED: '#4CD8A0',
  COMPLETED: '#2EB872',
  CANCELLED: '#9C2E4F',
  EXCEPTION: '#E04A6F',
};

export function Stats() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    setRefreshing(true);
    try {
      const s = await api<Stats>('/admin/stats');
      setStats(s);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
    const t = setInterval(load, 8000);
    return () => clearInterval(t);
  }, []);

  const statusSegments = useMemo<DonutSegment[]>(() => {
    if (!stats) return [];
    return Object.entries(stats.bookings.byStatus)
      .filter(([, v]) => v.count > 0)
      .map(([k, v]) => ({
        id: k,
        label: v.label,
        value: v.count,
        colour: STATUS_PALETTE[k] ?? '#7C5CFF',
      }));
  }, [stats]);

  if (!stats) {
    return (
      <Container sx={{ py: 6 }}>
        <Typography>Loading\u2026</Typography>
      </Container>
    );
  }

  const facilityRows = stats.storage.facilities.map((f) => ({
    id: f.id,
    label: f.name,
    value: f.utilisationPct,
    subtitle: `${f.country} \u00b7 ${Math.round(f.capacityM3)} m\u00b3 capacity`,
  }));

  const revenuePerFacility = stats.storage.facilities.map((f) => ({
    id: f.id,
    label: f.name,
    value: f.revenueCents,
    subtitle: `${f.bookings} booking${f.bookings === 1 ? '' : 's'}`,
  }));

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
        <Box>
          <Typography variant="overline" color="text.secondary">Operations Manager</Typography>
          <Typography variant="h5">Today across the fleet</Typography>
        </Box>
        <Stack direction="row" spacing={1} alignItems="center">
          <Typography variant="caption" color="text.secondary">
            Refreshed {new Date(stats.generatedAt).toLocaleTimeString()}
          </Typography>
          <Tooltip title="Refresh now">
            <IconButton size="small" onClick={load} disabled={refreshing}>
              <RefreshIcon fontSize="small" sx={refreshing ? { animation: 'spin 1s linear infinite' } : {}} />
            </IconButton>
          </Tooltip>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </Stack>
      </Stack>

      <Grid container spacing={2}>
        <KpiTile
          xs={12}
          sm={6}
          md={3}
          label="Total trucks (EV drivers)"
          value={String(stats.fleet.totalDrivers)}
          accent="#3DD9C9"
          sub={`${stats.fleet.idleDrivers} idle \u00b7 ${stats.fleet.activeJobs} active`}
        />
        <KpiTile
          xs={12}
          sm={6}
          md={3}
          label="En route now"
          value={String(stats.fleet.enRouteJobs)}
          accent="#FFA64C"
          sub={`${stats.fleet.completedToday} jobs completed today`}
        />
        <KpiTile
          xs={12}
          sm={6}
          md={3}
          label="Active bookings"
          value={String(stats.bookings.activeCount)}
          accent="#7C5CFF"
          sub={`${stats.bookings.todayCount} new today \u00b7 ${stats.bookings.total} all-time`}
        />
        <KpiTile
          xs={12}
          sm={6}
          md={3}
          label="Items in storage"
          value={String(stats.storage.itemsStored)}
          accent="#9B82FF"
          sub={`${stats.storage.totalUsedM3.toFixed(1)} / ${stats.storage.totalCapacityM3.toFixed(0)} m\u00b3 utilised (${stats.storage.utilisationPct}%)`}
        />

        <KpiTile
          xs={12}
          sm={6}
          md={3}
          label="Revenue today"
          value={formatCents(stats.revenue.todayCents)}
          accent="#27B86F"
          sub={`Last 7d ${formatCents(stats.revenue.last7DaysCents)}`}
        />
        <KpiTile
          xs={12}
          sm={6}
          md={3}
          label="Revenue last 30d"
          value={formatCents(stats.revenue.last30DaysCents)}
          accent="#3DA1FF"
          sub={`Avg ${formatCents(stats.revenue.avgPerBookingCents)} / booking`}
        />
        <KpiTile
          xs={12}
          sm={6}
          md={3}
          label="Outstanding credits"
          value={formatCents(stats.credits.outstandingCents)}
          accent="#FFD24C"
          sub={`${formatCents(stats.credits.totalEarnedCents)} earned \u00b7 ${formatCents(stats.credits.totalSpentCents)} redeemed`}
        />
        <KpiTile
          xs={12}
          sm={6}
          md={3}
          label="Exceptions (7d)"
          value={String(stats.exceptions.last7DaysCount)}
          accent={stats.exceptions.last7DaysCount > 0 ? '#E04A6F' : '#5DC58A'}
          sub={`${stats.exceptions.todayCount} today`}
        />

        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, bgcolor: 'background.paper' }}>
            <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
              <Box>
                <Typography variant="overline" color="text.secondary">Last 7 days</Typography>
                <Typography variant="h6">Booking volume \u00b7 revenue trend</Typography>
              </Box>
              <Stack direction="row" spacing={2}>
                <Chip label={`${stats.bookings.last7Days.reduce((s, d) => s + d.bookings, 0)} bookings`} sx={{ bgcolor: '#7C5CFF22', color: 'primary.main', fontWeight: 600 }} />
                <Chip
                  label={formatCents(stats.bookings.last7Days.reduce((s, d) => s + d.revenueCents, 0))}
                  sx={{ bgcolor: '#27B86F22', color: '#27B86F', fontWeight: 600 }}
                />
              </Stack>
            </Stack>
            <Divider sx={{ my: 2, borderColor: '#241d4a' }} />
            <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              <Box>
                <Typography variant="caption" color="text.secondary">Bookings / day</Typography>
                <Sparkline values={stats.bookings.last7Days.map((d) => d.bookings)} colour="#7C5CFF" />
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">Revenue (cents) / day</Typography>
                <Sparkline values={stats.bookings.last7Days.map((d) => d.revenueCents)} colour="#27B86F" fill="rgba(39,184,111,.18)" />
              </Box>
            </Box>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(7, 1fr)',
                gap: 1,
                mt: 2,
                fontSize: 10,
                color: 'text.secondary',
                textAlign: 'center',
              }}
            >
              {stats.bookings.last7Days.map((d) => (
                <Box key={d.date}>
                  <div style={{ fontWeight: 600, color: '#F2EFFF' }}>{d.bookings}</div>
                  <div>{d.date.slice(5)}</div>
                </Box>
              ))}
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, bgcolor: 'background.paper' }}>
            <Typography variant="overline" color="text.secondary">Booking status mix</Typography>
            <Typography variant="h6" sx={{ mb: 2 }}>Right now</Typography>
            <Donut
              segments={statusSegments}
              centreLabel="active"
              centreValue={String(stats.bookings.activeCount)}
            />
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, bgcolor: 'background.paper' }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
              <Box>
                <Typography variant="overline" color="text.secondary">Storage</Typography>
                <Typography variant="h6">Facility utilisation</Typography>
              </Box>
              <Chip
                size="small"
                label={`${stats.storage.sgFacilities} SG \u00b7 ${stats.storage.myFacilities} MY`}
                sx={{ bgcolor: '#7C5CFF22', color: 'primary.main' }}
              />
            </Stack>
            <HorizontalBars
              rows={facilityRows}
              formatValue={(v) => `${v.toFixed(1)}%`}
            />
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, bgcolor: 'background.paper' }}>
            <Typography variant="overline" color="text.secondary">Revenue by facility</Typography>
            <Typography variant="h6" sx={{ mb: 2 }}>All-time</Typography>
            <HorizontalBars
              rows={revenuePerFacility}
              formatValue={(v) => formatCents(v)}
              colour="#27B86F"
            />
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, bgcolor: 'background.paper' }}>
            <Typography variant="overline" color="text.secondary">Operations log</Typography>
            <Typography variant="h6" sx={{ mb: 1 }}>Recent events</Typography>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>When</TableCell>
                  <TableCell>Event</TableCell>
                  <TableCell>Message</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {stats.recentEvents.map((e) => (
                  <TableRow key={e.id}>
                    <TableCell sx={{ whiteSpace: 'nowrap', fontSize: 11 }}>
                      {new Date(e.createdAt).toLocaleTimeString()}
                    </TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={e.kind}
                        sx={{
                          fontSize: 10,
                          bgcolor: e.kind === 'EXCEPTION' ? '#E04A6F22' : '#7C5CFF22',
                          color: e.kind === 'EXCEPTION' ? '#E04A6F' : '#A89FE0',
                        }}
                      />
                    </TableCell>
                    <TableCell sx={{ fontSize: 12 }}>{e.message ?? '\u2014'}</TableCell>
                  </TableRow>
                ))}
                {stats.recentEvents.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={3}>
                      <Typography variant="caption" color="text.secondary">No events yet.</Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, bgcolor: 'background.paper' }}>
            <Typography variant="overline" color="text.secondary">Credit-back ledger</Typography>
            <Typography variant="h6" sx={{ mb: 2 }}>Cheapest-price commitment</Typography>
            <Stack spacing={2}>
              <LedgerLine
                label="Earned (savings returned to customers)"
                value={formatCents(stats.credits.totalEarnedCents)}
                accent="#27B86F"
                sub={`Avg ${formatCents(stats.credits.avgEarnedPerBookingCents)} per qualifying booking`}
              />
              <LedgerLine
                label="Redeemed (applied on retrieval / next booking)"
                value={formatCents(stats.credits.totalSpentCents)}
                accent="#3DA1FF"
              />
              <LedgerLine
                label="Outstanding (active wallet balance)"
                value={formatCents(stats.credits.outstandingCents)}
                accent="#FFD24C"
              />
            </Stack>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
}

function KpiTile({
  xs,
  sm,
  md,
  label,
  value,
  sub,
  accent,
}: {
  xs?: number;
  sm?: number;
  md?: number;
  label: string;
  value: string;
  sub?: string;
  accent: string;
}) {
  return (
    <Grid item xs={xs} sm={sm} md={md}>
      <Paper
        sx={{
          p: 2.5,
          bgcolor: 'background.paper',
          position: 'relative',
          overflow: 'hidden',
          height: '100%',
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
        <Typography variant="overline" color="text.secondary" sx={{ display: 'block', lineHeight: 1.2 }}>
          {label}
        </Typography>
        <Typography variant="h4" sx={{ color: accent, fontWeight: 700, my: 0.6 }}>
          {value}
        </Typography>
        {sub && (
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
            {sub}
          </Typography>
        )}
      </Paper>
    </Grid>
  );
}

function LedgerLine({
  label,
  value,
  accent,
  sub,
}: {
  label: string;
  value: string;
  accent: string;
  sub?: string;
}) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <Box>
        <Typography variant="body2">{label}</Typography>
        {sub && <Typography variant="caption" color="text.secondary">{sub}</Typography>}
      </Box>
      <Typography sx={{ color: accent, fontWeight: 700, fontSize: 18 }}>{value}</Typography>
    </Box>
  );
}

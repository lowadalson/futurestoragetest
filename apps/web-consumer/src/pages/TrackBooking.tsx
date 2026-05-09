import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Box,
  Container,
  Grid,
  Paper,
  Stack,
  Typography,
  Chip,
  Button,
  List,
  ListItem,
  ListItemText,
  Divider,
} from '@mui/material';
import {
  BOOKING_STATUS_LABEL,
  BookingStatus,
  WS_EVENTS,
  WS_ROOMS,
  formatCents,
  type BookingDTO,
  type LatLng,
} from '@future-aistorage/shared';
import { api } from '../api.js';
import { getSocket, joinRoom } from '../socket.js';
import { MapView, QUICK_JUMP_PRESETS, type MapMarker } from '../components/MapView.js';

interface BookingDetail {
  booking: BookingDTO;
  events: Array<{ id: string; kind: string; message: string | null; createdAt: string }>;
  jobs: Array<{
    id: string;
    bookingId: string;
    status: string;
    origin: LatLng;
    destination: LatLng;
    currentLocation: LatLng | null;
    routeGeoJson: { geometry?: { coordinates?: [number, number][] } } | null;
  }>;
}

export function TrackBooking() {
  const { id = '' } = useParams<{ id: string }>();
  const [data, setData] = useState<BookingDetail | null>(null);

  useEffect(() => {
    if (!id) return;
    let alive = true;
    const load = () =>
      api<BookingDetail>(`/bookings/${id}`).then((d) => {
        if (alive) setData(d);
      }).catch(() => {});
    load();
    const s = getSocket();
    joinRoom(WS_ROOMS.booking(id));
    const handler = () => load();
    s.on(WS_EVENTS.BOOKING_STATUS, handler);
    s.on(WS_EVENTS.JOB_GPS, handler);
    s.on(WS_EVENTS.JOB_STATUS, handler);
    return () => {
      alive = false;
      s.off(WS_EVENTS.BOOKING_STATUS, handler);
      s.off(WS_EVENTS.JOB_GPS, handler);
      s.off(WS_EVENTS.JOB_STATUS, handler);
    };
  }, [id]);

  const markers = useMemo<MapMarker[]>(() => {
    if (!data) return [];
    const list: MapMarker[] = [];
    list.push({
      id: 'pickup',
      position: data.booking.pickup,
      type: 'pin',
      popup: <strong>Pickup</strong>,
    });
    list.push({
      id: 'facility',
      position: data.booking.facility.location,
      type: 'facility',
      popup: <strong>{data.booking.facility.name}</strong>,
    });
    for (const j of data.jobs) {
      if (j.currentLocation) {
        list.push({
          id: `driver-${j.id}`,
          position: j.currentLocation,
          type: 'driver',
          popup: <span>EV driver \u2014 {j.status}</span>,
        });
      }
    }
    return list;
  }, [data]);

  const routes = useMemo<LatLng[][]>(() => {
    if (!data) return [];
    const lines: LatLng[][] = [];
    for (const j of data.jobs) {
      const coords = j.routeGeoJson?.geometry?.coordinates;
      if (coords?.length) {
        lines.push(coords.map(([lng, lat]) => ({ lat, lng })));
      } else {
        lines.push([j.origin, j.destination]);
      }
    }
    return lines;
  }, [data]);

  if (!data) {
    return (
      <Container sx={{ py: 6 }}>
        <Typography>Loading\u2026</Typography>
      </Container>
    );
  }

  const b = data.booking;
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 1.5 }}>
            <MapView
              height={520}
              markers={markers}
              routes={routes}
              fitTo={[b.pickup, b.facility.location, ...markers.map((m) => m.position)]}
              quickJumps={QUICK_JUMP_PRESETS}
            />
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, mb: 2 }}>
            <Typography variant="overline" color="text.secondary">Booking</Typography>
            <Typography variant="h6" sx={{ mb: 1 }}>{b.id.slice(0, 8)}</Typography>
            <Chip label={BOOKING_STATUS_LABEL[b.status]} color="primary" />
            <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
              <Stat label="Total" value={formatCents(b.finalPriceCents)} />
              <Stat label="Variance" value={`${formatCents(b.varianceLowCents)} – ${formatCents(b.varianceHighCents)}`} />
              <Stat label="Credits used" value={formatCents(b.appliedCreditsCents)} />
            </Stack>
            {b.status === BookingStatus.STORED && (
              <Button
                fullWidth
                variant="contained"
                sx={{ mt: 2 }}
                onClick={() => api(`/bookings/${b.id}/retrieve`, { method: 'POST' })}
              >
                Request retrieval
              </Button>
            )}
          </Paper>
          <Paper sx={{ p: 3 }}>
            <Typography variant="subtitle1" sx={{ mb: 1 }}>Timeline</Typography>
            <List dense>
              {data.events.map((e, i) => (
                <Box key={e.id}>
                  <ListItem>
                    <ListItemText
                      primary={e.message ?? e.kind}
                      secondary={new Date(e.createdAt).toLocaleString()}
                    />
                  </ListItem>
                  {i < data.events.length - 1 && <Divider />}
                </Box>
              ))}
            </List>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Stack>
      <Typography variant="caption" color="text.secondary">{label}</Typography>
      <Typography variant="subtitle1">{value}</Typography>
    </Stack>
  );
}

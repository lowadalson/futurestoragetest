import { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Container,
  Grid,
  Paper,
  Chip,
  Stack,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Typography,
} from '@mui/material';
import { MapContainer, TileLayer, Marker, Popup, GeoJSON, Polyline } from 'react-leaflet';
import L from 'leaflet';
import { io } from 'socket.io-client';
import {
  BOOKING_STATUS_LABEL,
  SG_GEOJSON,
  MY_GEOJSON,
  SG_MY_BOUNDS,
  WS_EVENTS,
  WS_ROOMS,
  formatCents,
} from '@future-aistorage/shared';
import { api, wsUrl } from './api.js';

interface JobRow {
  id: string;
  bookingId: string;
  status: string;
  origin: { lat: number; lng: number };
  destination: { lat: number; lng: number };
  currentLocation: { lat: number; lng: number } | null;
}
interface BookingLite {
  id: string;
  status: string;
  pickupAddress: string;
  facility: { name: string; location: { lat: number; lng: number } };
  finalPriceCents: number;
  createdAt: string;
}

const driverIcon = L.divIcon({
  className: '',
  html: `<div style="background:#3DD9C9;color:#0c2b29;border:2px solid #fff;border-radius:50%;width:32px;height:32px;display:grid;place-items:center;font-weight:700">EV</div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});
const facilityIcon = L.divIcon({
  className: '',
  html: `<div style="background:#7C5CFF;color:#fff;border:2px solid #fff;border-radius:50%;width:28px;height:28px;display:grid;place-items:center">\u25A2</div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

export function LiveOps() {
  const [jobs, setJobs] = useState<JobRow[]>([]);
  const [bookings, setBookings] = useState<BookingLite[]>([]);

  useEffect(() => {
    const refresh = async () => {
      const [j, b] = await Promise.all([
        api<{ jobs: JobRow[] }>('/jobs'),
        api<{ bookings: BookingLite[] }>('/bookings'),
      ]);
      setJobs(j.jobs);
      setBookings(b.bookings);
    };
    refresh();
    const t = setInterval(refresh, 4000);
    const sock = io(wsUrl, { transports: ['websocket', 'polling'] });
    sock.emit('subscribe', { room: WS_ROOMS.admin });
    sock.on(WS_EVENTS.JOB_GPS, refresh);
    sock.on(WS_EVENTS.JOB_STATUS, refresh);
    sock.on(WS_EVENTS.BOOKING_STATUS, refresh);
    return () => {
      clearInterval(t);
      sock.disconnect();
    };
  }, []);

  const liveDrivers = useMemo(() => jobs.filter((j) => j.currentLocation), [jobs]);

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 1.5, bgcolor: 'background.paper' }}>
            <MapContainer
              center={[1.36, 103.82]}
              zoom={10}
              maxBounds={SG_MY_BOUNDS}
              style={{ height: 560, width: '100%', borderRadius: 14 }}
            >
              <TileLayer
                attribution='&copy; OpenStreetMap'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <GeoJSON data={SG_GEOJSON as never} style={{ color: '#7C5CFF', weight: 1, fillOpacity: 0.06 }} />
              <GeoJSON data={MY_GEOJSON as never} style={{ color: '#3DD9C9', weight: 1, fillOpacity: 0.06 }} />
              {jobs.map((j) => (
                <Marker
                  key={`f-${j.id}`}
                  position={[j.destination.lat, j.destination.lng]}
                  icon={facilityIcon}
                />
              ))}
              {liveDrivers.map((j) => (
                <Marker
                  key={`d-${j.id}`}
                  position={[j.currentLocation!.lat, j.currentLocation!.lng]}
                  icon={driverIcon}
                >
                  <Popup>EV driver — {j.status}<br />Job {j.id.slice(0, 8)}</Popup>
                </Marker>
              ))}
              {jobs.map((j) => (
                <Polyline
                  key={`r-${j.id}`}
                  positions={[[j.origin.lat, j.origin.lng], [j.destination.lat, j.destination.lng]]}
                  pathOptions={{ color: '#7C5CFF', opacity: 0.4, dashArray: '4 6' }}
                />
              ))}
            </MapContainer>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Stack spacing={2}>
            <Paper sx={{ p: 2, bgcolor: 'background.paper' }}>
              <Typography variant="overline" color="text.secondary">Live drivers</Typography>
              <Typography variant="h2" sx={{ color: 'secondary.main' }}>{liveDrivers.length}</Typography>
            </Paper>
            <Paper sx={{ p: 2, bgcolor: 'background.paper' }}>
              <Typography variant="overline" color="text.secondary">Active bookings</Typography>
              <Typography variant="h2">{bookings.length}</Typography>
            </Paper>
            <Paper sx={{ p: 2, bgcolor: 'background.paper' }}>
              <Typography variant="overline" color="text.secondary">Logistics mode</Typography>
              <Typography variant="h6" color="primary">SIMULATOR</Typography>
              <Typography variant="caption" color="text.secondary">
                Switch via env: LOGISTICS_MODE=driver_pwa | grab
              </Typography>
            </Paper>
          </Stack>
        </Grid>
        <Grid item xs={12}>
          <Paper sx={{ p: 2, bgcolor: 'background.paper' }}>
            <Typography variant="h6" sx={{ mb: 1 }}>Today's movements</Typography>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Booking</TableCell>
                  <TableCell>Pickup</TableCell>
                  <TableCell>Facility</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Total</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {bookings.map((b) => (
                  <TableRow key={b.id}>
                    <TableCell>{b.id.slice(0, 8)}</TableCell>
                    <TableCell>{b.pickupAddress}</TableCell>
                    <TableCell>{b.facility.name}</TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={
                          BOOKING_STATUS_LABEL[b.status as keyof typeof BOOKING_STATUS_LABEL] ?? b.status
                        }
                      />
                    </TableCell>
                    <TableCell align="right">{formatCents(b.finalPriceCents)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
}

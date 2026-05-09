import { useEffect, useState } from 'react';
import {
  Container,
  Typography,
  Grid,
  Paper,
  Box,
  Chip,
  Button,
  Stack,
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { BOOKING_STATUS_LABEL, formatCents, type BookingDTO, type ItemDTO } from '@future-aistorage/shared';
import { api } from '../api.js';

export function MyItems() {
  const [items, setItems] = useState<ItemDTO[]>([]);
  const [bookings, setBookings] = useState<BookingDTO[]>([]);
  useEffect(() => {
    api<{ items: ItemDTO[] }>('/items').then((r) => setItems(r.items));
    api<{ bookings: BookingDTO[] }>('/bookings').then((r) => setBookings(r.bookings));
  }, []);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Typography variant="h4">My items</Typography>
        <Button variant="contained" component={RouterLink} to="/store/new">Store something new</Button>
      </Stack>
      <Typography variant="overline" color="text.secondary">Active bookings</Typography>
      <Grid container spacing={2} sx={{ mb: 4 }}>
        {bookings.map((b) => (
          <Grid item xs={12} md={6} lg={4} key={b.id}>
            <Paper sx={{ p: 2 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                <Typography variant="subtitle1">{b.id.slice(0, 8)}</Typography>
                <Chip size="small" label={BOOKING_STATUS_LABEL[b.status]} color="primary" />
              </Stack>
              <Typography variant="caption" color="text.secondary">
                {b.facility.name} \u2014 {b.rentalDays} days
              </Typography>
              <Typography variant="h6" sx={{ mt: 1 }}>{formatCents(b.finalPriceCents)}</Typography>
              <Button size="small" component={RouterLink} to={`/track/${b.id}`} sx={{ mt: 1 }}>Track</Button>
            </Paper>
          </Grid>
        ))}
        {bookings.length === 0 && (
          <Grid item xs={12}>
            <Paper sx={{ p: 4, textAlign: 'center' }}>
              <Typography color="text.secondary">No bookings yet.</Typography>
            </Paper>
          </Grid>
        )}
      </Grid>
      <Typography variant="overline" color="text.secondary">Stored items</Typography>
      <Grid container spacing={2}>
        {items.map((it) => (
          <Grid item xs={12} sm={6} md={4} key={it.id}>
            <Paper sx={{ p: 2 }}>
              {it.photoUrl && (
                <Box
                  sx={{
                    height: 140,
                    backgroundImage: `url(${it.photoUrl})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    borderRadius: 2,
                    mb: 1,
                  }}
                />
              )}
              <Typography variant="subtitle1">{it.name}</Typography>
              <Typography variant="caption" color="text.secondary">
                {it.dims.widthCm} \u00d7 {it.dims.heightCm} \u00d7 {it.dims.depthCm} cm \u2022 {it.dims.weightKg} kg
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
}

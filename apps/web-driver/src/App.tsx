import { useEffect, useState } from 'react';
import {
  AppBar,
  Toolbar,
  Box,
  Container,
  Typography,
  Paper,
  Button,
  Stack,
  Chip,
  TextField,
} from '@mui/material';
import { JobStatus } from '@future-aistorage/shared';

const API = (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:4000';

interface JobRow {
  id: string;
  bookingId: string;
  status: string;
  originLat: number;
  originLng: number;
  destinationLat: number;
  destinationLng: number;
}

export function App() {
  const [token, setTokenState] = useState<string | null>(localStorage.getItem('aistorage:driver:token'));
  const [email, setEmail] = useState('driver@demo.local');
  const [jobs, setJobs] = useState<JobRow[]>([]);
  const [activeJobId, setActiveJobId] = useState<string | null>(null);

  async function login() {
    const r1 = await fetch(`${API}/auth/request-otp`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email, role: 'DRIVER' }),
    }).then((r) => r.json());
    const r2 = await fetch(`${API}/auth/verify-otp`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email, otp: r1.devCode }),
    }).then((r) => r.json());
    localStorage.setItem('aistorage:driver:token', r2.token);
    setTokenState(r2.token);
  }

  async function load() {
    if (!token) return;
    const r = await fetch(`${API}/jobs`, {
      headers: { authorization: `Bearer ${token}` },
    }).then((r) => r.json());
    setJobs(r.jobs);
  }

  useEffect(() => {
    if (!token) return;
    load();
    const t = setInterval(load, 4000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // GPS streaming when a job is active
  useEffect(() => {
    if (!activeJobId || !token || !navigator.geolocation) return;
    let mounted = true;
    const watch = navigator.geolocation.watchPosition(
      (pos) => {
        if (!mounted) return;
        fetch(`${API}/jobs/${activeJobId}/gps`, {
          method: 'POST',
          headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
          body: JSON.stringify({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        });
      },
      undefined,
      { enableHighAccuracy: true, maximumAge: 5000 },
    );
    return () => {
      mounted = false;
      navigator.geolocation.clearWatch(watch);
    };
  }, [activeJobId, token]);

  async function setStatus(jobId: string, status: JobStatus) {
    if (!token) return;
    await fetch(`${API}/jobs/${jobId}/status`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify({ status }),
    });
    load();
  }

  if (!token) {
    return (
      <Container maxWidth="xs" sx={{ pt: 6 }}>
        <Paper sx={{ p: 4 }}>
          <Typography variant="h5">Driver sign-in</Typography>
          <Typography variant="caption" color="text.secondary">
            Demo: <code>driver@demo.local</code>
          </Typography>
          <TextField fullWidth value={email} onChange={(e) => setEmail(e.target.value)} sx={{ my: 2 }} />
          <Button fullWidth size="large" variant="contained" onClick={login}>Sign in</Button>
        </Paper>
      </Container>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar position="sticky" elevation={0} sx={{ bgcolor: 'background.paper' }}>
        <Toolbar>
          <Typography variant="h6" sx={{ flex: 1 }}>EV Driver</Typography>
          {activeJobId && <Chip label="LIVE GPS" color="secondary" />}
        </Toolbar>
      </AppBar>
      <Container maxWidth="sm" sx={{ py: 3 }}>
        <Stack spacing={2}>
          {jobs.map((j) => (
            <Paper key={j.id} sx={{ p: 2 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Typography variant="subtitle1">Job {j.id.slice(0, 8)}</Typography>
                  <Typography variant="caption">Booking {j.bookingId.slice(0, 8)}</Typography>
                </Box>
                <Chip label={j.status} color={j.status === 'COMPLETED' ? 'default' : 'primary'} />
              </Stack>
              <Stack direction="row" spacing={1} sx={{ mt: 2, flexWrap: 'wrap' }}>
                <Button size="small" variant="outlined" onClick={() => setActiveJobId(j.id)}>
                  Start tracking
                </Button>
                <Button size="small" onClick={() => setStatus(j.id, JobStatus.ARRIVED_PICKUP)}>Arrived</Button>
                <Button size="small" onClick={() => setStatus(j.id, JobStatus.PICKED_UP)}>Picked up</Button>
                <Button size="small" onClick={() => setStatus(j.id, JobStatus.DELIVERING)}>Delivering</Button>
                <Button size="small" color="success" onClick={() => setStatus(j.id, JobStatus.COMPLETED)}>
                  Completed
                </Button>
              </Stack>
            </Paper>
          ))}
          {jobs.length === 0 && (
            <Typography color="text.secondary" sx={{ textAlign: 'center', mt: 6 }}>
              No jobs yet. Trigger a booking from the consumer app.
            </Typography>
          )}
        </Stack>
      </Container>
    </Box>
  );
}

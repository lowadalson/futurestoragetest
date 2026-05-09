import { useState } from 'react';
import { Container, Paper, Stack, TextField, Typography, Button, Alert, Box } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';

export function SignIn() {
  const [email, setEmail] = useState('consumer@demo.local');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [devCode, setDevCode] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const auth = useAuth();
  const nav = useNavigate();

  async function send() {
    setErr(null);
    setBusy(true);
    try {
      const code = await auth.requestOtp(email);
      setDevCode(code);
      if (code) setOtp(code);
      setStep('otp');
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function verify() {
    setErr(null);
    setBusy(true);
    try {
      await auth.verifyOtp(email, otp);
      nav('/');
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Container maxWidth="sm" sx={{ py: 8 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h4" sx={{ mb: 1 }}>Sign in</Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          We use a one-time code by email. Demo accounts: <code>consumer@demo.local</code>,{' '}
          <code>business@demo.local</code>.
        </Typography>
        {err && <Alert severity="error" sx={{ mb: 2 }}>{err}</Alert>}
        <Stack spacing={2}>
          <TextField
            label="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            fullWidth
            disabled={step === 'otp'}
          />
          {step === 'otp' && (
            <>
              {devCode && (
                <Alert severity="info">
                  Dev OTP: <strong>{devCode}</strong> (auto-filled)
                </Alert>
              )}
              <TextField
                label="6-digit code"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                fullWidth
                inputProps={{ maxLength: 6 }}
              />
            </>
          )}
          {step === 'email' ? (
            <Button variant="contained" size="large" onClick={send} disabled={busy || !email}>
              Send code
            </Button>
          ) : (
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button variant="outlined" onClick={() => setStep('email')} disabled={busy}>Back</Button>
              <Button variant="contained" size="large" onClick={verify} disabled={busy || otp.length !== 6}>
                Verify & continue
              </Button>
            </Box>
          )}
        </Stack>
      </Paper>
    </Container>
  );
}

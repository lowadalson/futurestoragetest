import 'dotenv/config';

function num(v: string | undefined, fb: number) {
  const n = v ? Number(v) : NaN;
  return Number.isFinite(n) ? n : fb;
}

export const env = {
  port: num(process.env.API_PORT, 4000),
  host: process.env.API_HOST ?? '0.0.0.0',
  publicUrl: process.env.API_PUBLIC_URL ?? `http://localhost:${num(process.env.API_PORT, 4000)}`,
  databaseUrl: process.env.DATABASE_URL ?? 'sqlite://./data/aistorage.sqlite',
  jwtSecret: process.env.JWT_SECRET ?? 'dev-only-change-me-in-prod-please-32-chars',
  otpDevLog: (process.env.OTP_DEV_LOG ?? 'true') === 'true',
  logisticsMode: (process.env.LOGISTICS_MODE ?? 'simulator') as 'simulator' | 'driver_pwa' | 'grab',
  simulatorTickMs: num(process.env.SIMULATOR_TICK_MS, 5000),
  osrmUrl: process.env.OSRM_URL ?? 'https://router.project-osrm.org',
} as const;

/**
 * Logistics adapter: a single interface with three back-ends:
 *   - simulator   (default; routes via OSRM, steps a virtual EV pin)
 *   - driver_pwa  (real driver app pushes GPS pings)
 *   - grab        (TODO: wire Grab Express partner API)
 *
 * Selected at boot via env LOGISTICS_MODE.
 */
import { JobStatus, type LatLng, pointAlong } from '@future-aistorage/shared';

export type LogisticsMode = 'simulator' | 'driver_pwa' | 'grab';

export interface DispatchInput {
  jobId: string;
  bookingId: string;
  origin: LatLng;
  destination: LatLng;
}

export interface JobUpdate {
  jobId: string;
  bookingId: string;
  location?: LatLng;
  status?: JobStatus;
  bearing?: number;
  routeGeoJson?: unknown;
  at: string;
}

export type JobUpdateListener = (update: JobUpdate) => void;

export interface LogisticsAdapter {
  readonly mode: LogisticsMode;
  dispatch(input: DispatchInput): Promise<void>;
  cancel(jobId: string): Promise<void>;
  onUpdate(listener: JobUpdateListener): () => void;
  /** Manual driver-side action — used by DriverPwaAdapter. */
  reportFromDriver?(update: JobUpdate): Promise<void>;
}

class BaseAdapter {
  protected listeners = new Set<JobUpdateListener>();
  onUpdate(l: JobUpdateListener) {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  }
  protected emit(u: JobUpdate) {
    for (const l of this.listeners) l(u);
  }
}

interface SimulatorOptions {
  tickMs?: number;
  osrmUrl?: string;
  steps?: number;
  fetchImpl?: typeof fetch;
}

/**
 * SimulatorAdapter — fetches a real driving route from OSRM, then walks a virtual
 * EV pin from origin to destination, emitting GPS + status events on every tick.
 * Falls back to a straight 2-point line if OSRM is unreachable.
 */
export class SimulatorAdapter extends BaseAdapter implements LogisticsAdapter {
  readonly mode = 'simulator' as const;
  private timers = new Map<string, NodeJS.Timeout>();
  private readonly tickMs: number;
  private readonly osrmUrl: string;
  private readonly steps: number;
  private readonly fetchImpl: typeof fetch;

  constructor(opts: SimulatorOptions = {}) {
    super();
    this.tickMs = opts.tickMs ?? 5000;
    this.osrmUrl = opts.osrmUrl ?? 'https://router.project-osrm.org';
    this.steps = opts.steps ?? 12;
    this.fetchImpl = opts.fetchImpl ?? globalThis.fetch.bind(globalThis);
  }

  async dispatch(input: DispatchInput): Promise<void> {
    const path = await this.routeOrFallback(input.origin, input.destination);
    const now = () => new Date().toISOString();
    this.emit({
      jobId: input.jobId,
      bookingId: input.bookingId,
      status: JobStatus.ACCEPTED,
      location: input.origin,
      routeGeoJson: pathToGeoJson(path),
      at: now(),
    });

    let step = 0;
    const total = this.steps;
    const timer = setInterval(() => {
      step++;
      const fraction = step / total;
      const loc = pointAlong(path, fraction);
      this.emit({
        jobId: input.jobId,
        bookingId: input.bookingId,
        location: loc,
        at: now(),
      });
      if (step === Math.floor(total / 2)) {
        this.emit({
          jobId: input.jobId,
          bookingId: input.bookingId,
          status: JobStatus.ARRIVED_PICKUP,
          location: loc,
          at: now(),
        });
      }
      if (step >= total) {
        clearInterval(timer);
        this.timers.delete(input.jobId);
        this.emit({
          jobId: input.jobId,
          bookingId: input.bookingId,
          status: JobStatus.COMPLETED,
          location: input.destination,
          at: now(),
        });
      }
    }, this.tickMs);
    this.timers.set(input.jobId, timer);
  }

  async cancel(jobId: string): Promise<void> {
    const t = this.timers.get(jobId);
    if (t) {
      clearInterval(t);
      this.timers.delete(jobId);
    }
    this.emit({
      jobId,
      bookingId: '',
      status: JobStatus.CANCELLED,
      at: new Date().toISOString(),
    });
  }

  private async routeOrFallback(origin: LatLng, destination: LatLng): Promise<LatLng[]> {
    try {
      const url =
        `${this.osrmUrl}/route/v1/driving/` +
        `${origin.lng},${origin.lat};${destination.lng},${destination.lat}` +
        `?overview=full&geometries=geojson`;
      const res = await this.fetchImpl(url, { signal: AbortSignal.timeout(4000) });
      if (!res.ok) throw new Error(`OSRM ${res.status}`);
      const data = (await res.json()) as {
        routes?: Array<{ geometry?: { coordinates?: [number, number][] } }>;
      };
      const coords = data.routes?.[0]?.geometry?.coordinates;
      if (!coords?.length) throw new Error('no route');
      return coords.map(([lng, lat]) => ({ lat, lng }));
    } catch {
      return [origin, destination];
    }
  }
}

/** DriverPwaAdapter — driver app feeds GPS + status into reportFromDriver(). */
export class DriverPwaAdapter extends BaseAdapter implements LogisticsAdapter {
  readonly mode = 'driver_pwa' as const;
  async dispatch(input: DispatchInput): Promise<void> {
    this.emit({
      jobId: input.jobId,
      bookingId: input.bookingId,
      status: JobStatus.ASSIGNED,
      location: input.origin,
      at: new Date().toISOString(),
    });
  }
  async cancel(jobId: string): Promise<void> {
    this.emit({
      jobId,
      bookingId: '',
      status: JobStatus.CANCELLED,
      at: new Date().toISOString(),
    });
  }
  async reportFromDriver(update: JobUpdate): Promise<void> {
    this.emit(update);
  }
}

/** GrabAdapter — stubbed; wire real Grab Express partner API here. */
export class GrabAdapter extends BaseAdapter implements LogisticsAdapter {
  readonly mode = 'grab' as const;
  async dispatch(input: DispatchInput): Promise<void> {
    this.emit({
      jobId: input.jobId,
      bookingId: input.bookingId,
      status: JobStatus.ASSIGNED,
      location: input.origin,
      at: new Date().toISOString(),
    });
    // TODO: POST /partner/v2/deliveries to Grab Express, then poll/webhook updates.
  }
  async cancel(_jobId: string): Promise<void> {
    // TODO: DELETE Grab delivery.
  }
}

export function createLogistics(mode: LogisticsMode, opts?: SimulatorOptions): LogisticsAdapter {
  switch (mode) {
    case 'simulator':
      return new SimulatorAdapter(opts);
    case 'driver_pwa':
      return new DriverPwaAdapter();
    case 'grab':
      return new GrabAdapter();
  }
}

function pathToGeoJson(path: LatLng[]) {
  return {
    type: 'Feature',
    geometry: {
      type: 'LineString',
      coordinates: path.map((p) => [p.lng, p.lat]),
    },
    properties: {},
  };
}

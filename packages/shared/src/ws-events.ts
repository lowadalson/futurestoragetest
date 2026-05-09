import type { BookingStatus, JobStatus } from './status.js';
import type { LatLng } from './dto.js';

/** Socket.IO event names — typed both ends. */
export const WS_EVENTS = {
  BOOKING_STATUS: 'booking.status',
  JOB_GPS: 'job.gps',
  JOB_STATUS: 'job.status',
  EXCEPTION: 'exception',
} as const;

export interface BookingStatusEvent {
  bookingId: string;
  status: BookingStatus;
  at: string;
  message?: string;
}

export interface JobGpsEvent {
  jobId: string;
  bookingId: string;
  location: LatLng;
  bearing?: number;
  at: string;
}

export interface JobStatusEvent {
  jobId: string;
  bookingId: string;
  status: JobStatus;
  at: string;
}

export const WS_ROOMS = {
  booking: (id: string) => `booking:${id}`,
  business: (id: string) => `business:${id}`,
  driver: (id: string) => `driver:${id}`,
  admin: 'admin',
} as const;

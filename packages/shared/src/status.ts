/**
 * Status enums + finite-state-machine helpers shared by API and all frontends.
 * Single source of truth for booking + job lifecycle.
 */

export const BookingStatus = {
  DRAFT: 'DRAFT',
  MEASURED: 'MEASURED',
  QUOTED: 'QUOTED',
  CONFIRMED: 'CONFIRMED',
  SCHEDULED: 'SCHEDULED',
  DRIVER_ASSIGNED: 'DRIVER_ASSIGNED',
  EN_ROUTE_PICKUP: 'EN_ROUTE_PICKUP',
  AT_PICKUP: 'AT_PICKUP',
  ITEM_VERIFIED: 'ITEM_VERIFIED',
  IN_TRANSIT_FACILITY: 'IN_TRANSIT_FACILITY',
  AT_FACILITY: 'AT_FACILITY',
  STORED: 'STORED',
  RETRIEVAL_REQUESTED: 'RETRIEVAL_REQUESTED',
  EN_ROUTE_DELIVERY: 'EN_ROUTE_DELIVERY',
  DELIVERED: 'DELIVERED',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
  EXCEPTION: 'EXCEPTION',
} as const;
export type BookingStatus = (typeof BookingStatus)[keyof typeof BookingStatus];

export const BOOKING_STATUS_ORDER: BookingStatus[] = [
  BookingStatus.DRAFT,
  BookingStatus.MEASURED,
  BookingStatus.QUOTED,
  BookingStatus.CONFIRMED,
  BookingStatus.SCHEDULED,
  BookingStatus.DRIVER_ASSIGNED,
  BookingStatus.EN_ROUTE_PICKUP,
  BookingStatus.AT_PICKUP,
  BookingStatus.ITEM_VERIFIED,
  BookingStatus.IN_TRANSIT_FACILITY,
  BookingStatus.AT_FACILITY,
  BookingStatus.STORED,
  BookingStatus.RETRIEVAL_REQUESTED,
  BookingStatus.EN_ROUTE_DELIVERY,
  BookingStatus.DELIVERED,
  BookingStatus.COMPLETED,
];

export const BOOKING_STATUS_LABEL: Record<BookingStatus, string> = {
  DRAFT: 'Draft',
  MEASURED: 'Item measured',
  QUOTED: 'Quote ready',
  CONFIRMED: 'Booking confirmed',
  SCHEDULED: 'Pickup scheduled',
  DRIVER_ASSIGNED: 'EV driver assigned',
  EN_ROUTE_PICKUP: 'Driver en route to pickup',
  AT_PICKUP: 'Driver arrived at pickup',
  ITEM_VERIFIED: 'Item verified',
  IN_TRANSIT_FACILITY: 'In transit to facility',
  AT_FACILITY: 'Arrived at facility',
  STORED: 'Safely stored',
  RETRIEVAL_REQUESTED: 'Retrieval requested',
  EN_ROUTE_DELIVERY: 'Driver en route to deliver',
  DELIVERED: 'Delivered to you',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
  EXCEPTION: 'Exception',
};

const ALLOWED: Record<BookingStatus, BookingStatus[]> = {
  DRAFT: [BookingStatus.MEASURED, BookingStatus.CANCELLED],
  MEASURED: [BookingStatus.QUOTED, BookingStatus.CANCELLED],
  QUOTED: [BookingStatus.CONFIRMED, BookingStatus.CANCELLED],
  CONFIRMED: [BookingStatus.SCHEDULED, BookingStatus.CANCELLED],
  SCHEDULED: [BookingStatus.DRIVER_ASSIGNED, BookingStatus.CANCELLED],
  DRIVER_ASSIGNED: [BookingStatus.EN_ROUTE_PICKUP, BookingStatus.EXCEPTION, BookingStatus.CANCELLED],
  EN_ROUTE_PICKUP: [BookingStatus.AT_PICKUP, BookingStatus.EXCEPTION],
  AT_PICKUP: [BookingStatus.ITEM_VERIFIED, BookingStatus.EXCEPTION],
  ITEM_VERIFIED: [BookingStatus.IN_TRANSIT_FACILITY, BookingStatus.EXCEPTION],
  IN_TRANSIT_FACILITY: [BookingStatus.AT_FACILITY, BookingStatus.EXCEPTION],
  AT_FACILITY: [BookingStatus.STORED, BookingStatus.EXCEPTION],
  STORED: [BookingStatus.RETRIEVAL_REQUESTED, BookingStatus.COMPLETED],
  RETRIEVAL_REQUESTED: [BookingStatus.EN_ROUTE_DELIVERY, BookingStatus.EXCEPTION],
  EN_ROUTE_DELIVERY: [BookingStatus.DELIVERED, BookingStatus.EXCEPTION],
  DELIVERED: [BookingStatus.COMPLETED],
  COMPLETED: [],
  CANCELLED: [],
  EXCEPTION: [BookingStatus.SCHEDULED, BookingStatus.CANCELLED],
};

export function canTransition(from: BookingStatus, to: BookingStatus): boolean {
  return ALLOWED[from]?.includes(to) ?? false;
}

export function nextStatuses(from: BookingStatus): BookingStatus[] {
  return ALLOWED[from] ?? [];
}

export const JobStatus = {
  ASSIGNED: 'ASSIGNED',
  ACCEPTED: 'ACCEPTED',
  ARRIVED_PICKUP: 'ARRIVED_PICKUP',
  PICKED_UP: 'PICKED_UP',
  DELIVERING: 'DELIVERING',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;
export type JobStatus = (typeof JobStatus)[keyof typeof JobStatus];

export const JobKind = {
  PICKUP_TO_FACILITY: 'PICKUP_TO_FACILITY',
  FACILITY_TO_DELIVERY: 'FACILITY_TO_DELIVERY',
} as const;
export type JobKind = (typeof JobKind)[keyof typeof JobKind];

export const StatusEventKind = {
  BOOKING_CREATED: 'BOOKING_CREATED',
  BOOKING_STATUS_CHANGED: 'BOOKING_STATUS_CHANGED',
  JOB_DISPATCHED: 'JOB_DISPATCHED',
  JOB_GPS: 'JOB_GPS',
  JOB_STATUS_CHANGED: 'JOB_STATUS_CHANGED',
  CREDIT_EARNED: 'CREDIT_EARNED',
  CREDIT_SPENT: 'CREDIT_SPENT',
  EXCEPTION: 'EXCEPTION',
} as const;
export type StatusEventKind = (typeof StatusEventKind)[keyof typeof StatusEventKind];

export const UserRole = {
  CONSUMER: 'CONSUMER',
  BUSINESS: 'BUSINESS',
  DRIVER: 'DRIVER',
  ADMIN: 'ADMIN',
} as const;
export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export const Country = { SG: 'SG', MY: 'MY' } as const;
export type Country = (typeof Country)[keyof typeof Country];

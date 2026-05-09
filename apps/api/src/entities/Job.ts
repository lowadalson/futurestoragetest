import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  Relation,
  Index,
} from 'typeorm';
import { JobKind, JobStatus } from '@future-aistorage/shared';
import { Booking } from './Booking.js';
import { User } from './User.js';

@Entity()
export class Job {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => Booking, (b) => b.jobs, { onDelete: 'CASCADE' })
  booking!: Relation<Booking>;

  @Index()
  @Column({ type: 'text' })
  bookingId!: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  driver!: Relation<User> | null;

  @Column({ type: 'text', nullable: true })
  driverId!: string | null;

  @Column({ type: 'text', default: JobKind.PICKUP_TO_FACILITY })
  kind!: JobKind;

  @Column({ type: 'text', default: JobStatus.ASSIGNED })
  status!: JobStatus;

  @Column({ type: 'real' })
  originLat!: number;
  @Column({ type: 'real' })
  originLng!: number;
  @Column({ type: 'real' })
  destinationLat!: number;
  @Column({ type: 'real' })
  destinationLng!: number;

  @Column({ type: 'real', nullable: true })
  currentLat!: number | null;
  @Column({ type: 'real', nullable: true })
  currentLng!: number | null;

  @Column({ type: 'text', nullable: true })
  routeGeoJson!: string | null;

  @Column({ type: 'text', nullable: true })
  startedAt!: string | null;
  @Column({ type: 'text', nullable: true })
  completedAt!: string | null;

  @CreateDateColumn()
  createdAt!: Date;
}

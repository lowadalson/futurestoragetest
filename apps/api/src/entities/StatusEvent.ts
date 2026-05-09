import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  Relation,
  Index,
} from 'typeorm';
import { StatusEventKind } from '@future-aistorage/shared';
import { Booking } from './Booking.js';

@Entity()
export class StatusEvent {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => Booking, (b) => b.events, { onDelete: 'CASCADE', nullable: true })
  booking!: Relation<Booking> | null;

  @Index()
  @Column({ type: 'text', nullable: true })
  bookingId!: string | null;

  @Column({ type: 'text' })
  kind!: StatusEventKind;

  @Column({ type: 'text', nullable: true })
  jobId!: string | null;

  @Column({ type: 'text', nullable: true })
  message!: string | null;

  @Column({ type: 'text', nullable: true })
  payloadJson!: string | null;

  @CreateDateColumn()
  createdAt!: Date;
}

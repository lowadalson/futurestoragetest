import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToMany,
  ManyToOne,
  JoinTable,
  OneToMany,
  PrimaryGeneratedColumn,
  Relation,
  Index,
} from 'typeorm';
import { BookingStatus } from '@future-aistorage/shared';
import { User } from './User.js';
import { StorageFacility } from './StorageFacility.js';
import { Item } from './Item.js';
import { Job } from './Job.js';
import { StatusEvent } from './StatusEvent.js';

@Entity()
export class Booking {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => User, (u) => u.bookings, { onDelete: 'CASCADE' })
  owner!: Relation<User>;

  @Index()
  @Column({ type: 'text' })
  ownerId!: string;

  @Index()
  @Column({ type: 'text', default: BookingStatus.DRAFT })
  status!: BookingStatus;

  @ManyToMany(() => Item, { eager: true })
  @JoinTable({ name: 'booking_items' })
  items!: Relation<Item[]>;

  @ManyToOne(() => StorageFacility, { eager: true, onDelete: 'RESTRICT' })
  facility!: Relation<StorageFacility>;

  @Column({ type: 'text' })
  facilityId!: string;

  @Column({ type: 'real' })
  pickupLat!: number;
  @Column({ type: 'real' })
  pickupLng!: number;
  @Column({ type: 'text' })
  pickupAddress!: string;

  @Column({ type: 'integer', default: 30 })
  rentalDays!: number;

  @Column({ type: 'integer', default: 0 })
  basePriceCents!: number;
  @Column({ type: 'integer', default: 0 })
  packagingCents!: number;
  @Column({ type: 'integer', default: 0 })
  transportCents!: number;
  @Column({ type: 'integer', default: 0 })
  dispatchFeeCents!: number;
  @Column({ type: 'integer', default: 0 })
  finalPriceCents!: number;
  @Column({ type: 'integer', default: 0 })
  varianceLowCents!: number;
  @Column({ type: 'integer', default: 0 })
  varianceHighCents!: number;
  @Column({ type: 'integer', default: 0 })
  appliedCreditsCents!: number;
  @Column({ type: 'text', nullable: true })
  packagingCode!: string | null;
  @Column({ type: 'text', nullable: true })
  scheduledPickupAt!: string | null;

  @OneToMany(() => Job, (j) => j.booking)
  jobs!: Relation<Job[]>;

  @OneToMany(() => StatusEvent, (e) => e.booking)
  events!: Relation<StatusEvent[]>;

  @CreateDateColumn()
  createdAt!: Date;
}

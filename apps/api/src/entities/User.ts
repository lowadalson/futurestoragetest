import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Relation,
} from 'typeorm';
import { UserRole } from '@future-aistorage/shared';
import { BusinessAccount } from './BusinessAccount.js';
import { Item } from './Item.js';
import { Booking } from './Booking.js';

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index({ unique: true })
  @Column({ type: 'text' })
  email!: string;

  @Column({ type: 'text', default: '' })
  name!: string;

  @Column({ type: 'text', default: UserRole.CONSUMER })
  role!: UserRole;

  @ManyToOne(() => BusinessAccount, (b) => b.users, { nullable: true, onDelete: 'SET NULL' })
  businessAccount!: Relation<BusinessAccount> | null;

  @Column({ type: 'text', nullable: true })
  businessAccountId!: string | null;

  @OneToMany(() => Item, (i) => i.owner)
  items!: Relation<Item[]>;

  @OneToMany(() => Booking, (b) => b.owner)
  bookings!: Relation<Booking[]>;

  @CreateDateColumn()
  createdAt!: Date;
}

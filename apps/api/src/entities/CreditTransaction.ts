import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  Relation,
  Index,
} from 'typeorm';
import { BusinessAccount } from './BusinessAccount.js';
import { User } from './User.js';

export type CreditKind = 'EARNED' | 'SPENT' | 'EXPIRED';

@Entity()
export class CreditTransaction {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'CASCADE' })
  user!: Relation<User> | null;
  @Index()
  @Column({ type: 'text', nullable: true })
  userId!: string | null;

  @ManyToOne(() => BusinessAccount, (b) => b.creditTransactions, {
    nullable: true,
    onDelete: 'CASCADE',
  })
  businessAccount!: Relation<BusinessAccount> | null;
  @Index()
  @Column({ type: 'text', nullable: true })
  businessAccountId!: string | null;

  @Column({ type: 'text' })
  kind!: CreditKind;

  @Column({ type: 'integer' })
  amountCents!: number;

  @Column({ type: 'text' })
  reason!: string;

  @Column({ type: 'text', nullable: true })
  bookingId!: string | null;

  @Column({ type: 'text', nullable: true })
  expiresAt!: string | null;

  @CreateDateColumn()
  createdAt!: Date;
}

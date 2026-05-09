import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  Relation,
} from 'typeorm';
import { User } from './User.js';
import { CreditTransaction } from './CreditTransaction.js';

@Entity()
export class BusinessAccount {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'text' })
  name!: string;

  @Column({ type: 'text', default: 'standard' })
  tier!: string;

  @Column({ type: 'integer', default: 0 })
  creditBalanceCents!: number;

  @OneToMany(() => User, (u) => u.businessAccount)
  users!: Relation<User[]>;

  @OneToMany(() => CreditTransaction, (c) => c.businessAccount)
  creditTransactions!: Relation<CreditTransaction[]>;

  @CreateDateColumn()
  createdAt!: Date;
}

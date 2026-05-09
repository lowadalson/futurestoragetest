import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  Relation,
} from 'typeorm';
import { User } from './User.js';

@Entity()
export class Item {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => User, (u) => u.items, { onDelete: 'CASCADE' })
  owner!: Relation<User>;

  @Column({ type: 'text' })
  ownerId!: string;

  @Column({ type: 'text' })
  name!: string;

  @Column({ type: 'text', nullable: true })
  photoUrl!: string | null;

  @Column({ type: 'real' })
  widthCm!: number;
  @Column({ type: 'real' })
  heightCm!: number;
  @Column({ type: 'real' })
  depthCm!: number;
  @Column({ type: 'real', default: 1 })
  weightKg!: number;
  @Column({ type: 'integer', default: 0 })
  declaredValueCents!: number;
  @Column({ type: 'integer', default: 0 })
  fragile!: number;
  @Column({ type: 'real', default: 1 })
  measureConfidence!: number;

  @CreateDateColumn()
  createdAt!: Date;
}

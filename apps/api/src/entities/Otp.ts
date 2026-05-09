import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Otp {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ type: 'text' })
  email!: string;

  @Column({ type: 'text', length: 6 })
  code!: string;

  @Column({ type: 'text' })
  expiresAt!: string;

  @Column({ type: 'integer', default: 0 })
  used!: number;

  @CreateDateColumn()
  createdAt!: Date;
}

import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class PackagingOption {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index({ unique: true })
  @Column({ type: 'text' })
  code!: string;

  @Column({ type: 'text' })
  name!: string;

  @Column({ type: 'real' })
  widthCm!: number;
  @Column({ type: 'real' })
  heightCm!: number;
  @Column({ type: 'real' })
  depthCm!: number;
  @Column({ type: 'real' })
  maxLoadKg!: number;
  @Column({ type: 'integer' })
  priceCents!: number;
}

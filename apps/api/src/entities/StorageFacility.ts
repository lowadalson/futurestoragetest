import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';
import { Country } from '@future-aistorage/shared';

@Entity()
export class StorageFacility {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'text' })
  name!: string;

  @Column({ type: 'text' })
  country!: Country;

  @Column({ type: 'text' })
  address!: string;

  @Index()
  @Column({ type: 'real' })
  lat!: number;

  @Index()
  @Column({ type: 'real' })
  lng!: number;

  @Column({ type: 'real' })
  capacityM3!: number;

  @Column({ type: 'real' })
  availableM3!: number;

  @CreateDateColumn()
  createdAt!: Date;
}

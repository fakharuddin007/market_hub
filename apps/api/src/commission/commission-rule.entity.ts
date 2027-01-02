import { Check, Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('commission_rules')
@Check('rate_bps BETWEEN 0 AND 10000')
export class CommissionRule {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'integer', unique: true })
  version: number;

  // Basis points: 1000 = 10%
  @Column({ name: 'rate_bps', type: 'integer' })
  rateBps: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
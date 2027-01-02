import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

// A pretend transfer. No real money moves.
@Entity('payouts')
export class Payout {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'vendor_id', type: 'uuid' })
  vendorId: string;

  @Column({ name: 'amount_minor', type: 'integer' })
  amountMinor: number;

  @Column({ length: 10, default: 'TEST' })
  mode: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
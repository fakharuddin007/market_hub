import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('refunds')
export class Refund {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Unique: one line can be refunded only once
  @Column({ name: 'order_item_id', type: 'uuid', unique: true })
  orderItemId: string;

  @Column({ name: 'amount_minor', type: 'integer' })
  amountMinor: number;

  @Column({ length: 200 })
  reason: string;

  @Column({ length: 10, default: 'TEST' })
  mode: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Order } from '../orders/order.entity';

@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Order, { nullable: false })
  @JoinColumn({ name: 'order_id' })
  order: Order;

  @Column({ name: 'provider_ref', length: 60, unique: true })
  providerRef: string;

  @Column({ name: 'amount_minor', type: 'integer' })
  amountMinor: number;

  // Only TEST exists: no real money moves
  @Column({ length: 10, default: 'TEST' })
  mode: string;

  // PENDING, SUCCEEDED, FAILED or NEEDS_REVIEW
  @Column({ length: 20, default: 'PENDING' })
  status: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
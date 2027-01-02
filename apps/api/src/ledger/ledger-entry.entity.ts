import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { OrderItem } from '../orders/order-item.entity';

// Rows are only ever added
@Entity('ledger_entries')
@Unique(['orderItem', 'account', 'kind'])
export class LedgerEntry {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // CASH, COMMISSION or VENDOR_PAYABLE
  @Column({ length: 20 })
  account: string;

  @Column({ name: 'amount_minor', type: 'integer' })
  amountMinor: number;

  @Column({ name: 'vendor_id', type: 'uuid', nullable: true })
  vendorId: string | null;

  // Set for sales
  @ManyToOne(() => OrderItem, { nullable: true })
  @JoinColumn({ name: 'order_item_id' })
  orderItem: OrderItem | null;

  // Set for payouts
  @Column({ name: 'payout_id', type: 'uuid', nullable: true })
  payoutId: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
    // SALE, REFUND or PAYOUT
  @Column({ length: 10, default: 'SALE' })
  kind: string;
}
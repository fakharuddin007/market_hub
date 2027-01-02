import { Check, Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Order } from './order.entity';

@Entity('order_items')
@Check('commission_minor + vendor_net_minor = unit_price_minor * quantity')
export class OrderItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Order, (order) => order.items, { nullable: false })
  @JoinColumn({ name: 'order_id' })
  order: Order;

  @Column({ name: 'listing_id', type: 'uuid' })
  listingId: string;

  @Column({ name: 'vendor_id', type: 'uuid' })
  vendorId: string;

  @Column({ length: 150 }) // snapshot of what was bought
  title: string;

  @Column({ name: 'unit_price_minor', type: 'integer' })
  unitPriceMinor: number;

  @Column({ type: 'integer' })
  quantity: number;

  @Column({ length: 20, default: 'PENDING' })
  status: string;

    // Empty on orders placed before commission existed
  @Column({ name: 'commission_rule_id', type: 'uuid', nullable: true })
  commissionRuleId: string | null;

  @Column({ name: 'commission_minor', type: 'integer', nullable: true })
  commissionMinor: number | null;

  @Column({ name: 'vendor_net_minor', type: 'integer', nullable: true })
  vendorNetMinor: number | null;
}
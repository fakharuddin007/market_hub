import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { OrderItem } from './order-item.entity';

@Entity('orders')
@Unique(['customerId', 'idempotencyKey']) // the database blocks duplicates
export class Order {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'customer_id', type: 'uuid' })
  customerId: string;

  @Column({ name: 'idempotency_key', type: 'uuid' })
  idempotencyKey: string;

  @Column({ name: 'request_hash', length: 64 }) // fingerprint of the request
  requestHash: string;

  @Column({ length: 20, default: 'PENDING' })
  status: string;

  @Column({ name: 'total_minor', type: 'integer' })
  totalMinor: number;

  @Column({ length: 3, default: 'PKR' })
  currency: string;

  @OneToMany(() => OrderItem, (item) => item.order, { cascade: true })
  items: OrderItem[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
import { resolve } from 'node:path';
import { DataSource } from 'typeorm';
import { AuditEvent } from '../audit/audit-event.entity';
import { CommissionRule } from '../commission/commission-rule.entity';
import { LedgerEntry } from '../ledger/ledger-entry.entity';
import { Payout } from '../ledger/payout.entity';
import { Refund } from '../ledger/refund.entity';
import { Category } from '../listings/category.entity';
import { ListingImage } from '../listings/listing-image.entity';
import { Listing } from '../listings/listing.entity';
import { OrderItem } from '../orders/order-item.entity';
import { Order } from '../orders/order.entity';
import { Payment } from '../payments/payment.entity';
import { Role } from '../roles/role.entity';
import { User } from '../users/user.entity';
import { Vendor } from '../vendors/vendor.entity';
process.loadEnvFile(resolve(__dirname, '../../../../.env'));

export default new DataSource({
  type: 'postgres',
  host: '127.0.0.1',
  port: 5433,
  username: 'markethub',
  password: process.env.POSTGRES_PASSWORD,
  database: 'markethub',
  entities: [User, Role, Vendor, AuditEvent, Category, Listing, ListingImage, Order, OrderItem, CommissionRule, Payment, LedgerEntry, Payout, Refund],
  migrations: [__dirname.replace(/\\/g, '/') + '/migrations/*{.ts,.js}'],
});
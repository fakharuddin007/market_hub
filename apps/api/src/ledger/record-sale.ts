import { EntityManager } from 'typeorm';
import { OrderItem } from '../orders/order-item.entity';
import { LedgerEntry } from './ledger-entry.entity';

export async function recordSale(manager: EntityManager, items: OrderItem[]) {
  for (const item of items) {
    const commission = item.commissionMinor!;
    const net = item.vendorNetMinor!;
    await manager.insert(LedgerEntry, [
      { account: 'CASH', amountMinor: commission + net, orderItem: item },
      { account: 'COMMISSION', amountMinor: -commission, orderItem: item },
      { account: 'VENDOR_PAYABLE', amountMinor: -net, vendorId: item.vendorId, orderItem: item },
    ]);
  }
}
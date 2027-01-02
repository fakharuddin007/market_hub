import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { AuditEvent } from '../audit/audit-event.entity';
import { OrderItem } from '../orders/order-item.entity';
import { orderStatus } from '../orders/order-status';
import { Order } from '../orders/order.entity';
import { Vendor } from '../vendors/vendor.entity';
import { calculateBalances } from './calculate-balances';
import { LedgerEntry } from './ledger-entry.entity';
import { Payout } from './payout.entity';
import { Refund } from './refund.entity';
@Injectable()
export class LedgerService {
  constructor(private readonly dataSource: DataSource) {}

  private entriesFor(manager: EntityManager, vendorId: string) {
    return manager.find(LedgerEntry, {
      where: { vendorId, account: 'VENDOR_PAYABLE' },
      relations: { orderItem: true },
    });
  }

  async forVendor(userId: string) {
    const vendor = await this.dataSource.getRepository(Vendor).findOneBy({ owner: { id: userId } });
    if (!vendor) {
      throw new NotFoundException('No vendor account');
    }
    const entries = await this.entriesFor(this.dataSource.manager, vendor.id);
    return { vendorId: vendor.id, ...calculateBalances(entries) };
  }

  payout(adminId: string, vendorId: string) {
    return this.dataSource.transaction(async (manager) => {
      // Lock the vendor, so two clicks cannot pay the same money twice
      const vendor = await manager.findOne(Vendor, {
        where: { id: vendorId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!vendor) {
        throw new NotFoundException('Vendor not found');
      }
      const { availableMinor } = calculateBalances(await this.entriesFor(manager, vendorId));
      if (availableMinor <= 0) {
        throw new ConflictException('Nothing to pay out');
      }

      const payout = await manager.save(
        manager.create(Payout, { vendorId, amountMinor: availableMinor }),
      );
      await manager.insert(LedgerEntry, [
        { account: 'VENDOR_PAYABLE', amountMinor: availableMinor, vendorId, payoutId: payout.id ,kind: 'PAYOUT'},
        { account: 'CASH', amountMinor: -availableMinor, payoutId: payout.id ,kind: 'PAYOUT'},
      ]);
      await manager.insert(AuditEvent, {
        actorId: adminId,
        action: 'PAYOUT_SIMULATED',
        objectType: 'payout',
        objectId: payout.id,
      });
      return { notice: 'TEST PAYOUT - no real money', amountMinor: availableMinor };
    });
  }
  refund(adminId: string, itemId: string, reason: string) {
    return this.dataSource.transaction(async (manager) => {
      const found = await manager.findOne(OrderItem, {
        where: { id: itemId },
        relations: { order: true },
      });
      if (!found) {
        throw new NotFoundException('Order item not found');
      }
      // Same lock as shipping and payment, so they happen one at a time
      await manager.findOne(Order, {
        where: { id: found.order.id },
        lock: { mode: 'pessimistic_write' },
      });

      // A second click gets the first refund back
      const earlier = await manager.findOneBy(Refund, { orderItemId: itemId });
      if (earlier) {
        return { duplicate: true, amountMinor: earlier.amountMinor };
      }

      // Reverse exactly what was recorded, so we never refund more than was paid
      const sale = await manager.findBy(LedgerEntry, { orderItem: { id: itemId }, kind: 'SALE' });
      const cash = sale.find((row) => row.account === 'CASH');
      if (!cash) {
        throw new ConflictException('This item has no recorded payment');
      }

      const refund = await manager.save(
        manager.create(Refund, { orderItemId: itemId, amountMinor: cash.amountMinor, reason }),
      );
      await manager.insert(
        LedgerEntry,
        sale.map((row) => ({
          account: row.account,
          amountMinor: -row.amountMinor,
          vendorId: row.vendorId,
          orderItem: { id: itemId },
          kind: 'REFUND',
        })),
      );

      await manager.update(OrderItem, itemId, { status: 'REFUNDED' });
      const lines = await manager.findBy(OrderItem, { order: { id: found.order.id } });
      await manager.update(Order, found.order.id, { status: orderStatus(lines) });
      await manager.insert(AuditEvent, {
        actorId: adminId,
        action: 'REFUND_SIMULATED',
        objectType: 'refund',
        objectId: refund.id,
      });
      return { duplicate: false, amountMinor: refund.amountMinor };
    });
  }
  // Every group of rows adds to zero, so the whole table must too
  async check() {
    const row = await this.dataSource
      .getRepository(LedgerEntry)
      .createQueryBuilder('entry')
      .select('COALESCE(SUM(entry.amountMinor), 0)', 'total')
      .getRawOne<{ total: string }>();
    const totalMinor = Number(row?.total);
    return { totalMinor, balanced: totalMinor === 0 };
  }
}
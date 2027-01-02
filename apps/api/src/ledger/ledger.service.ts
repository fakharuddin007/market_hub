import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { AuditEvent } from '../audit/audit-event.entity';
import { Vendor } from '../vendors/vendor.entity';
import { calculateBalances } from './calculate-balances';
import { LedgerEntry } from './ledger-entry.entity';
import { Payout } from './payout.entity';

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
        { account: 'VENDOR_PAYABLE', amountMinor: availableMinor, vendorId, payoutId: payout.id },
        { account: 'CASH', amountMinor: -availableMinor, payoutId: payout.id },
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
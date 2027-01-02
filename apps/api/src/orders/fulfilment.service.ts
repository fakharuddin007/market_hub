import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { AuditEvent } from '../audit/audit-event.entity';
import { Listing } from '../listings/listing.entity';
import { Vendor, VendorStatus } from '../vendors/vendor.entity';
import { OrderItem } from './order-item.entity';
import { Order } from './order.entity';

// A line can only move to the very next step
const STEPS = ['PENDING', 'CONFIRMED', 'PROCESSING', 'FULFILLED'];

@Injectable()
export class FulfilmentService {
  constructor(private readonly dataSource: DataSource) {}

  // Anyone changing an order locks it first, so changes happen one at a time
  private lockOrder(manager: EntityManager, id: string) {
    return manager.findOne(Order, { where: { id }, lock: { mode: 'pessimistic_write' } });
  }

  private async vendorFor(userId: string) {
    const vendor = await this.dataSource.getRepository(Vendor).findOneBy({
      owner: { id: userId },
      status: VendorStatus.APPROVED,
    });
    if (!vendor) throw new NotFoundException('No approved vendor account');
    return vendor;
  }

  // Only this vendor's lines
 async listForVendor(userId: string) {
  const vendor = await this.vendorFor(userId);
  const items = await this.dataSource.getRepository(OrderItem).find({
    where: { vendorId: vendor.id },
    relations: { order: true },
    order: { order: { createdAt: 'DESC' }, id: 'ASC' },
    take: 50,
  });
  return items.map((i) => ({
    itemId: i.id,
    orderId: i.order.id,
    title: i.title,
    quantity: i.quantity,
    status: i.status,
    saleMinor: i.unitPriceMinor * i.quantity,
    commissionMinor: i.commissionMinor,
    vendorNetMinor: i.vendorNetMinor,
  }));
}

  async updateItem(userId: string, itemId: string, status: string) {
    const vendor = await this.vendorFor(userId);

    return this.dataSource.transaction(async (manager) => {
      const where = { id: itemId, vendorId: vendor.id };
      const found = await manager.findOne(OrderItem, { where, relations: { order: true } });
      if (!found) throw new NotFoundException('Order item not found');
      await this.lockOrder(manager, found.order.id);

      // Read again: it may have changed while we waited for the lock
      const item = await manager.findOneByOrFail(OrderItem, where);
      if (STEPS.indexOf(status) !== STEPS.indexOf(item.status) + 1) {
        throw new ConflictException(`Cannot change ${item.status} to ${status}`);
      }
      await manager.update(OrderItem, item.id, { status });

      // The order is only as far along as its slowest line
      const lines = await manager.findBy(OrderItem, { order: { id: found.order.id } });
      const slowest = Math.min(...lines.map((l) => STEPS.indexOf(l.status)));
      await manager.update(Order, found.order.id, { status: STEPS[slowest] });

      await manager.insert(AuditEvent, { actorId: userId, action: `ORDER_ITEM_${status}`, objectType: 'order_item', objectId: item.id });
      return { itemId: item.id, status };
    });
  }

  cancel(customerId: string, orderId: string) {
    return this.dataSource.transaction(async (manager) => {
      const order = await this.lockOrder(manager, orderId);
      // Someone else's order looks the same as a missing one
      if (!order || order.customerId !== customerId) throw new NotFoundException('Order not found');

      const items = await manager.findBy(OrderItem, { order: { id: order.id } });
      if (order.status !== 'PENDING' || items.some((i) => i.status !== 'PENDING')) {
        throw new ConflictException('This order can no longer be cancelled');
      }

      await manager.update(Order, order.id, { status: 'CANCELLED' });
      items.sort((a, b) => a.listingId.localeCompare(b.listingId));
      for (const item of items) {
        await manager.update(OrderItem, item.id, { status: 'CANCELLED' });
        await manager.increment(Listing, { id: item.listingId }, 'stockQty', item.quantity); // give stock back
      }

      await manager.insert(AuditEvent, { actorId: customerId, action: 'ORDER_CANCELLED', objectType: 'order', objectId: order.id });
      return { id: order.id, status: 'CANCELLED' };
    });
  }
}
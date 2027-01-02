import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { DataSource, EntityManager } from 'typeorm';
import { AuditEvent } from '../audit/audit-event.entity';
import { recordSale } from '../ledger/record-sale';
import { OrderItem } from '../orders/order-item.entity';
import { Order } from '../orders/order.entity';
import { WebhookDto } from './dtos/webhook.dto';
import { Payment } from './payment.entity';
// Audit "actor" for actions done by the system, not by a person
const SYSTEM_ACTOR = '00000000-0000-0000-0000-000000000000';

@Injectable()
export class PaymentsService {
  constructor(private readonly dataSource: DataSource) {}

  private lockOrder(manager: EntityManager, id: string) {
    return manager.findOne(Order, { where: { id }, lock: { mode: 'pessimistic_write' } });
  }

  start(customerId: string, orderId: string) {
    return this.dataSource.transaction(async (manager) => {
      const order = await this.lockOrder(manager, orderId);
      if (!order || order.customerId !== customerId) {
        throw new NotFoundException('Order not found');
      }
      if (order.status !== 'PENDING') {
        throw new ConflictException('This order cannot be paid');
      }

      // Clicking "pay" twice gives the same payment
      const payment =
        (await manager.findOneBy(Payment, { order: { id: order.id }, status: 'PENDING' })) ??
        (await manager.save(
          manager.create(Payment, {
            order,
            providerRef: `test_${randomUUID()}`,
            amountMinor: order.totalMinor,
          }),
        ));

      return {
        notice: 'TEST PAYMENT - no real money',
        providerRef: payment.providerRef,
        amountMinor: payment.amountMinor,
        status: payment.status,
      };
    });
  }

  handleWebhook(event: WebhookDto) {
    return this.dataSource.transaction(async (manager) => {
      const where = { providerRef: event.providerRef };
      const found = await manager.findOne(Payment, { where, relations: { order: true } });
      if (!found) {
        throw new NotFoundException('Unknown payment');
      }
      const order = await this.lockOrder(manager, found.order.id);

      // Read again: a copy of this message may have just been handled
      const payment = await manager.findOneByOrFail(Payment, where);
      if (payment.status !== 'PENDING') {
        return { received: true, duplicate: true, status: payment.status };
      }
      const items = await manager.findBy(OrderItem, { order: { id: found.order.id } });
      let status: string = event.status;
      if (status === 'SUCCEEDED') {
        // Wrong amount, or order cancelled meanwhile: a person must look
               if (
          event.amountMinor !== payment.amountMinor ||
          order?.status !== 'PENDING' ||
          items.some((item) => item.commissionMinor === null) // pre-commission order
        ) {
          status = 'NEEDS_REVIEW';
        } else {
          await manager.update(Order, order.id, { status: 'CONFIRMED' });
          await manager.update(OrderItem, { order: { id: order.id } }, { status: 'CONFIRMED' });
          await recordSale(manager, items);
        }
      }

      await manager.update(Payment, payment.id, { status });
      await manager.insert(AuditEvent, {
        actorId: SYSTEM_ACTOR,
        action: `PAYMENT_${status}`,
        objectType: 'payment',
        objectId: payment.id,
      });
      return { received: true, duplicate: false, status };
    });
  }
}
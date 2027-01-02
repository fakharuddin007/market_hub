import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { DataSource, In } from 'typeorm';
import { calculateCommission } from '../commission/calculate-commission';
import { CommissionRule } from '../commission/commission-rule.entity';
import { Listing, ListingStatus } from '../listings/listing.entity';
import { CreateOrderDto } from './dtos/create-order.dto';
import { Order } from './order.entity';
const MAX_TOTAL = 2_000_000_000;

@Injectable()
export class OrdersService {
  constructor(private readonly dataSource: DataSource) {}

  async create(customerId: string, key: string, dto: CreateOrderDto) {
    const requestHash = this.fingerprint(dto);

    const earlier = await this.findByKey(customerId, key, requestHash);
    if (earlier) return earlier;

    try {
      return await this.dataSource.transaction(async (manager) => {
        const listings = await manager.find(Listing, {
          where: { id: In(dto.items.map((l) => l.listingId)), status: ListingStatus.PUBLISHED },
          relations: { vendor: true },
        });
        // Check AND reduce in one step. The row is locked, so a second buyer waits.
        // Sorting stops two orders from waiting on each other forever.
        const lines = [...dto.items].sort((a, b) => a.listingId.localeCompare(b.listingId));
        for (const line of lines) {
          const result = await manager
            .createQueryBuilder()
            .update(Listing)
            .set({ stockQty: () => 'stock_qty - :quantity' })
            .where('id = :id AND status = :status AND stock_qty >= :quantity')
            .setParameters({ id: line.listingId, status: ListingStatus.PUBLISHED, quantity: line.quantity })
            .execute();
          if (!result.affected) throw new ConflictException('Insufficient stock');
        }
                // The newest rule applies to this order
        const [rule] = await manager.find(CommissionRule, {
          order: { version: 'DESC' },
          take: 1,
        });
        if (!rule) {
          throw new Error('No commission rule is configured');
        }
        const items = dto.items.map((line) => {
          const listing = listings.find((l) => l.id === line.listingId);
          if (!listing) throw new BadRequestException('A product is not available');
          return {
            listingId: listing.id,
            vendorId: listing.vendor.id,
            title: listing.title,
            unitPriceMinor: listing.priceMinor, // price from OUR database
            quantity: line.quantity,
                        commissionRuleId: rule.id,
            ...calculateCommission(listing.priceMinor * line.quantity, rule.rateBps),
          };
        });

        const totalMinor = items.reduce((sum, i) => sum + i.unitPriceMinor * i.quantity, 0);
        if (totalMinor > MAX_TOTAL) throw new BadRequestException('Order total is too large');

        const order = await manager.save(
          manager.create(Order, { customerId, idempotencyKey: key, requestHash, totalMinor, items }),
        );
        return this.view(order);
      });
    } catch (error) {
      // A double click can lose the race: return the order that won
      const winner = await this.findByKey(customerId, key, requestHash);
      if (winner) return winner;
      throw error;
    }
  }

  async listMine(customerId: string) {
    const orders = await this.dataSource.getRepository(Order).find({
      where: { customerId },
      relations: { items: true },
      order: { createdAt: 'DESC' },
      take: 20,
    });
    return orders.map((o) => this.view(o));
  }

  private fingerprint(dto: CreateOrderDto) {
    const lines = dto.items.map((l) => `${l.listingId}:${l.quantity}`).sort().join(',');
    return createHash('sha256').update(lines).digest('hex');
  }

  private async findByKey(customerId: string, key: string, hash: string) {
    const order = await this.dataSource.getRepository(Order).findOne({
      where: { customerId, idempotencyKey: key },
      relations: { items: true },
    });
    if (!order) return null;
    if (order.requestHash !== hash) throw new ConflictException('This key was used for a different order');
    return this.view(order);
  }

  private view(order: Order) {
    return {
      id: order.id,
      status: order.status,
      totalMinor: order.totalMinor,
      currency: order.currency ?? 'PKR',
      items: order.items.map((i) => ({ title: i.title, unitPriceMinor: i.unitPriceMinor, quantity: i.quantity })),
    };
  }
}
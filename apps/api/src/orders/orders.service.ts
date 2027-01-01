import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { DataSource, In, QueryFailedError } from 'typeorm';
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

        const items = dto.items.map((line) => {
          const listing = listings.find((l) => l.id === line.listingId);
          if (!listing) throw new BadRequestException('A product is not available');
          return {
            listingId: listing.id,
            vendorId: listing.vendor.id,
            title: listing.title,
            unitPriceMinor: listing.priceMinor, // price from OUR database
            quantity: line.quantity,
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
      // Two clicks at the same instant: the database lets only one in
      if (error instanceof QueryFailedError && (error.driverError as { code?: string }).code === '23505') {
        const winner = await this.findByKey(customerId, key, requestHash);
        if (winner) return winner;
      }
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
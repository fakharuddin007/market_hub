import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource, ILike } from 'typeorm';
import { AuditEvent } from '../audit/audit-event.entity';
import { Vendor, VendorStatus } from '../vendors/vendor.entity';
import { Category } from './category.entity';
import { CatalogQueryDto } from './dto/catalog-query.dto';
import { Listing, ListingStatus } from './listing.entity';

@Injectable()
export class ModerationService {
  constructor(private readonly dataSource: DataSource) {}

  // Moves a listing from one status to another and records who did it
  private move(where: { id: string; vendor?: { id: string } }, from: ListingStatus, to: ListingStatus, actorId: string) {
    return this.dataSource.transaction(async (manager) => {
      const listing = await manager.findOne(Listing, {
        where: { ...where, status: from },
        lock: { mode: 'pessimistic_write' }, // stops two people changing it at once
      });
      if (!listing) throw new NotFoundException(`No ${from} listing with this id`);

      await manager.update(Listing, listing.id, { status: to });
      await manager.insert(AuditEvent, {
        actorId,
        action: `LISTING_${to}`,
        objectType: 'listing',
        objectId: listing.id,
      });
      return { id: listing.id, status: to };
    });
  }

  async submit(userId: string, listingId: string) {
    const vendor = await this.dataSource.getRepository(Vendor).findOneBy({
      owner: { id: userId },
      status: VendorStatus.APPROVED,
    });
    if (!vendor) throw new NotFoundException('Listing not found');
    return this.move({ id: listingId, vendor: { id: vendor.id } }, ListingStatus.DRAFT, ListingStatus.PENDING_REVIEW, userId);
  }

  listPending() {
    return this.dataSource.getRepository(Listing).find({
      where: { status: ListingStatus.PENDING_REVIEW },
      order: { updatedAt: 'ASC' },
      take: 20,
    });
  }

  decide(adminId: string, listingId: string, decision: ListingStatus.PUBLISHED | ListingStatus.REJECTED) {
    return this.move({ id: listingId }, ListingStatus.PENDING_REVIEW, decision, adminId);
  }

  // Public: only published listings, and only safe fields
  // Public: only published listings, and only safe fields
  async listPublished({ q, category, page, limit }: CatalogQueryDto) {
    const base = {
      status: ListingStatus.PUBLISHED,
      ...(category ? { category: { slug: category } } : {}),
    };
    // % and _ are wildcards in SQL, so treat what the user typed as plain text
    const text = q ? ILike(`%${q.replace(/[\\%_]/g, '\\$&')}%`) : undefined;

    const [items, total] = await this.dataSource.getRepository(Listing).findAndCount({
      // A list of conditions means OR: title matches, or description matches
      where: text ? [{ ...base, title: text }, { ...base, description: text }] : base,
            select: {
        id: true, title: true, description: true, priceMinor: true, currency: true, createdAt: true,
        images: { id: true },
      },
      relations: { images: true },
      relationLoadStrategy: 'query', // stops 2 photos counting a product twice
      order: { createdAt: 'DESC', id: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { items, total, page, limit };
  }

  listCategories() {
    return this.dataSource.getRepository(Category).find({ order: { name: 'ASC' } });
  }
}
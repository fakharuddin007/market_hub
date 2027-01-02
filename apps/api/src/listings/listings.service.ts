import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Vendor, VendorStatus } from '../vendors/vendor.entity';
import { Category } from './category.entity';
import { CreateListingDto, UpdateListingDto } from './dto/listing.dto';
import { Listing, ListingStatus } from './listing.entity';

@Injectable()
export class ListingsService {
  constructor(private readonly dataSource: DataSource) { }

  // The vendor comes from the logged-in user, never from the request
  private async vendorFor(userId: string) {
    const vendor = await this.dataSource.getRepository(Vendor).findOneBy({
      owner: { id: userId },
      status: VendorStatus.APPROVED,
    });
    if (!vendor) throw new ForbiddenException('No approved vendor account');
    return vendor;
  }

  listCategories() {
    return this.dataSource.getRepository(Category).find({ order: { name: 'ASC' } });
  }

  async create(userId: string, dto: CreateListingDto) {
    const vendor = await this.vendorFor(userId);
    const { categoryId, ...fields } = dto;

    const category = await this.dataSource.getRepository(Category).findOneBy({ id: categoryId });
    if (!category) throw new BadRequestException('Unknown category');

    const listings = this.dataSource.getRepository(Listing);
    const listing = await listings.save(listings.create({ ...fields, vendor, category }));
    return { id: listing.id, title: listing.title, status: listing.status };
  }

  async listMine(userId: string) {
    const vendor = await this.vendorFor(userId);
    return this.dataSource.getRepository(Listing).find({
      where: { vendor: { id: vendor.id } },
      order: { createdAt: 'DESC' },
      take: 20,
    });
  }

  async update(userId: string, listingId: string, dto: UpdateListingDto) {
    const vendor = await this.vendorFor(userId);
    const listings = this.dataSource.getRepository(Listing);

    // Search by id AND vendor, so another vendor's listing is "not found"
    const listing = await listings.findOneBy({ id: listingId, vendor: { id: vendor.id } });
    if (!listing) throw new NotFoundException('Listing not found');
    const editable = [ListingStatus.DRAFT, ListingStatus.REJECTED, ListingStatus.PUBLISHED];
    if (!editable.includes(listing.status)) {
      throw new BadRequestException(`A ${listing.status} listing cannot be edited`);
    }
    // A changed published listing must be reviewed again
if (listing.status === ListingStatus.PUBLISHED) {
  listing.status = ListingStatus.PENDING_REVIEW;
} else if (listing.status === ListingStatus.REJECTED) {
  listing.status = ListingStatus.DRAFT;
}
    // A corrected rejected listing becomes a draft, ready to resubmit
   

    if (dto.title !== undefined) listing.title = dto.title;
    if (dto.priceMinor !== undefined) listing.priceMinor = dto.priceMinor;
    return listings.save(listing);
  }
    // Changing stock doesn't change the product, so no new review is needed
  async setStock(userId: string, listingId: string, stockQty: number) {
    const vendor = await this.vendorFor(userId);
    const result = await this.dataSource
      .getRepository(Listing)
      .update({ id: listingId, vendor: { id: vendor.id } }, { stockQty });
    if (!result.affected) throw new NotFoundException('Listing not found');
    return { id: listingId, stockQty };
  }
}
import { BadRequestException, Injectable, NotFoundException, StreamableFile } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { DataSource } from 'typeorm';
import { Vendor, VendorStatus } from '../vendors/vendor.entity';
import { ListingImage } from './listing-image.entity';
import { Listing, ListingStatus } from './listing.entity';

const UPLOAD_DIR = join(process.cwd(), 'uploads');
const MAX_IMAGES = 5;

// Check the first bytes of the file, because a file name can be faked
function detectType(data: Buffer) {
  if (data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) {
    return { mime: 'image/jpeg', ext: 'jpg' };
  }
  if (data.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))) {
    return { mime: 'image/png', ext: 'png' };
  }
  if (data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP') {
    return { mime: 'image/webp', ext: 'webp' };
  }
  return null;
}

@Injectable()
export class ImagesService {
  constructor(private readonly dataSource: DataSource) {}

  async add(userId: string, listingId: string, file?: { buffer: Buffer }) {
    if (!file) throw new BadRequestException('Attach an image in the "file" field');
    const type = detectType(file.buffer);
    if (!type) throw new BadRequestException('Only JPG, PNG or WEBP images are allowed');

    const vendor = await this.dataSource.getRepository(Vendor).findOneBy({
      owner: { id: userId },
      status: VendorStatus.APPROVED,
    });
    const listings = this.dataSource.getRepository(Listing);
    const listing = vendor && (await listings.findOneBy({ id: listingId, vendor: { id: vendor.id } }));
    if (!listing) throw new NotFoundException('Listing not found');
    if (listing.status === ListingStatus.ARCHIVED) {
      throw new BadRequestException('An archived listing cannot be edited');
    }

    const count = await this.dataSource.getRepository(ListingImage).countBy({ listing: { id: listing.id } });
    if (count >= MAX_IMAGES) throw new BadRequestException(`A listing can have ${MAX_IMAGES} images`);

    // We choose the file name, never the uploader
    const fileName = `${randomUUID()}.${type.ext}`;
    await mkdir(UPLOAD_DIR, { recursive: true });
    await writeFile(join(UPLOAD_DIR, fileName), file.buffer);

    try {
      return await this.dataSource.transaction(async (manager) => {
        const image = await manager.save(
          manager.create(ListingImage, { listing, fileName, mimeType: type.mime }),
        );
        // A new picture on a live product must be reviewed again
        let status = listing.status;
        if (status === ListingStatus.PUBLISHED) {
          status = ListingStatus.PENDING_REVIEW;
        } else if (status === ListingStatus.REJECTED) {
          status = ListingStatus.DRAFT;
        }
        await manager.update(Listing, listing.id, { status });
        return { id: image.id, status };
      });
    } catch (error) {
      await unlink(join(UPLOAD_DIR, fileName)); // don't leave an orphan file
      throw error;
    }
  }

  // Public: only images of published listings
  async openPublic(imageId: string) {
    const image = await this.dataSource.getRepository(ListingImage).findOneBy({
      id: imageId,
      listing: { status: ListingStatus.PUBLISHED },
    });
    if (!image) throw new NotFoundException('Image not found');
    return new StreamableFile(createReadStream(join(UPLOAD_DIR, image.fileName)), { type: image.mimeType });
  }
}
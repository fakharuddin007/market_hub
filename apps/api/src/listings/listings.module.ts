import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditEvent } from '../audit/audit-event.entity';
import { AuthModule } from '../auth/auth.module';
import { Vendor } from '../vendors/vendor.entity';
import { Category } from './category.entity';
import { ImagesController } from './images.controller';
import { ImagesService } from './images.service';
import { ListingImage } from './listing-image.entity';
import { Listing } from './listing.entity';
import { ListingsController } from './listings.controller';
import { ListingsService } from './listings.service';
import { ModerationController } from './moderation.controller';
import { ModerationService } from './moderation.service';
@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([Listing, Category, Vendor, AuditEvent,ListingImage])],
  controllers: [ListingsController, ModerationController, ImagesController],
  providers: [ListingsService, ModerationService, ImagesService],
})
export class ListingsModule {}
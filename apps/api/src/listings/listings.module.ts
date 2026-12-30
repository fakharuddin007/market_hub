import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { Vendor } from '../vendors/vendor.entity';
import { Category } from './category.entity';
import { Listing } from './listing.entity';
import { ListingsController } from './listings.controller';
import { ListingsService } from './listings.service';

@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([Listing, Category, Vendor])],
  controllers: [ListingsController],
  providers: [ListingsService],
})
export class ListingsModule {}
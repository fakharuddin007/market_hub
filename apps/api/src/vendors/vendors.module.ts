import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditEvent } from '../audit/audit-event.entity';
import { AuthModule } from '../auth/auth.module';
import { Vendor } from './vendor.entity';
import { VendorsController } from './vendors.controller';
import { VendorsService } from './vendors.service';
@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([Vendor, AuditEvent])],
  controllers: [VendorsController],
  providers: [VendorsService],
})
export class VendorsModule {}
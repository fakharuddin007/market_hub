import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditEvent } from '../audit/audit-event.entity';
import { AuthModule } from '../auth/auth.module';
import { CommissionRule } from '../commission/commission-rule.entity';
import { Listing } from '../listings/listing.entity';
import { FulfilmentController } from './fulfilment.controller';
import { FulfilmentService } from './fulfilment.service';
import { OrderItem } from './order-item.entity';
import { OrdersController } from './order.controller';
import { Order } from './order.entity';
import { OrdersService } from './orders.service';

@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([Order, OrderItem, Listing, AuditEvent, CommissionRule])],
  controllers: [OrdersController, FulfilmentController],
  providers: [OrdersService, FulfilmentService],
})
export class OrdersModule {}
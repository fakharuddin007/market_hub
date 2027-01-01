import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { Listing } from '../listings/listing.entity';
import { OrderItem } from './order-item.entity';
import { OrdersController } from './order.controller';
import { Order } from './order.entity';
import { OrdersService } from './orders.service';

@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([Order, OrderItem, Listing])],
  controllers: [OrdersController],
  providers: [OrdersService],
})
export class OrdersModule {}
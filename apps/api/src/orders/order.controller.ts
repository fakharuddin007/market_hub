import { BadRequestException, Body, Controller, Get, Headers, Post, Req, UseGuards } from '@nestjs/common';
import { isUUID } from 'class-validator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CreateOrderDto } from './dtos/create-order.dto';
import { OrdersService } from './orders.service';

type AuthRequest = { user: { sub: string } };

@Controller('orders')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('CUSTOMER')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Post()
  create(@Req() request: AuthRequest, @Headers('idempotency-key') key: string | undefined, @Body() dto: CreateOrderDto) {
    if (!isUUID(key)) throw new BadRequestException('Send an Idempotency-Key header (a UUID)');
    return this.orders.create(request.user.sub, key as string, dto);
  }

  @Get('mine')
  mine(@Req() request: AuthRequest) {
    return this.orders.listMine(request.user.sub);
  }
}
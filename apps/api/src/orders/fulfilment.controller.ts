import { Body, Controller, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { UpdateItemStatusDto } from './dtos/update-item-status.dto';
import { FulfilmentService } from './fulfilment.service';

type AuthRequest = { user: { sub: string } };

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
export class FulfilmentController {
  constructor(private readonly fulfilment: FulfilmentService) {}

  @Get('vendor-orders')
  @Roles('VENDOR')
  vendorOrders(@Req() request: AuthRequest) {
    return this.fulfilment.listForVendor(request.user.sub);
  }

  @Patch('vendor-orders/items/:id')
  @Roles('VENDOR')
  update(@Req() request: AuthRequest, @Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateItemStatusDto) {
    return this.fulfilment.updateItem(request.user.sub, id, dto.status);
  }

  @Post('orders/:id/cancel')
  @HttpCode(200)
  @Roles('CUSTOMER')
  cancel(@Req() request: AuthRequest, @Param('id', ParseUUIDPipe) id: string) {
    return this.fulfilment.cancel(request.user.sub, id);
  }
}
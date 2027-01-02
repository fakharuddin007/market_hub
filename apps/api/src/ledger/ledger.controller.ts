import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { RefundDto } from './dtos/refund.dto';
import { LedgerService } from './ledger.service';

type AuthRequest = { user: { sub: string } };

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
export class LedgerController {
  constructor(private readonly ledger: LedgerService) {}

  @Get('vendor-ledger')
  @Roles('VENDOR')
  mine(@Req() request: AuthRequest) {
    return this.ledger.forVendor(request.user.sub);
  }

  @Post('admin/vendors/:id/payouts')
  @Roles('ADMIN')
  payout(@Req() request: AuthRequest, @Param('id', ParseUUIDPipe) id: string) {
    return this.ledger.payout(request.user.sub, id);
  }

  @Get('admin/ledger/check')
  @Roles('ADMIN')
  check() {
    return this.ledger.check();
  }
    @Post('admin/order-items/:id/refund')
  @Roles('ADMIN')
  refund(
    @Req() request: AuthRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RefundDto,
  ) {
    return this.ledger.refund(request.user.sub, id, dto.reason);
  }
}
import { Body, Controller, HttpCode, Param, ParseUUIDPipe, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { WebhookDto } from './dtos/webhook.dto';
import { PaymentsService } from './payments.service';
import { WebhookSignatureGuard } from './webhook-signature.guard';

type AuthRequest = { user: { sub: string } };

@Controller()
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @Post('orders/:id/pay')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('CUSTOMER')
  pay(@Req() request: AuthRequest, @Param('id', ParseUUIDPipe) id: string) {
    return this.payments.start(request.user.sub, id);
  }

  @Post('payments/test-webhook')
  @HttpCode(200)
  @UseGuards(WebhookSignatureGuard)
  webhook(@Body() dto: WebhookDto) {
    return this.payments.handleWebhook(dto);
  }
}
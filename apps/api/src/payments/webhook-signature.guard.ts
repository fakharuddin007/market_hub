import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { isValidSignature } from './webhook-signature';

type SignedRequest = {
  rawBody?: Buffer;
  headers: Record<string, string | undefined>;
};

// The webhook has no login. The signature is its proof of identity.
@Injectable()
export class WebhookSignatureGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<SignedRequest>();
    const secret = this.config.getOrThrow<string>('PAYMENT_WEBHOOK_SECRET');
    const signature = request.headers['x-test-signature'] ?? '';
    if (!request.rawBody || !isValidSignature(request.rawBody, signature, secret)) {
      throw new UnauthorizedException('Invalid signature');
    }
    return true;
  }
}
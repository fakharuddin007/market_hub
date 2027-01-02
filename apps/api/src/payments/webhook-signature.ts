import { createHmac, timingSafeEqual } from 'node:crypto';

export function sign(body: Buffer | string, secret: string) {
  return createHmac('sha256', secret).update(body).digest('hex');
}
export function isValidSignature(body: Buffer, signature: string, secret: string) {
  // SHA-256 in hex is always exactly 64 characters: 0-9 and a-f
  if (!/^[0-9a-f]{64}$/.test(signature)) {
    return false;
  }
  // Both are now 64 bytes, which timingSafeEqual requires
  return timingSafeEqual(Buffer.from(sign(body, secret)), Buffer.from(signature));
}
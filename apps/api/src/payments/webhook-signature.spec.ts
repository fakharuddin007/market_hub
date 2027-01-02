import { isValidSignature, sign } from './webhook-signature';

describe('webhook signature', () => {
  const body = Buffer.from('{"amountMinor":140000}');

  it('accepts the right secret', () => {
    expect(isValidSignature(body, sign(body, 'secret'), 'secret')).toBe(true);
  });

  it('rejects a wrong secret', () => {
    expect(isValidSignature(body, sign(body, 'guess'), 'secret')).toBe(false);
  });

  it('rejects a changed message', () => {
    const changed = Buffer.from('{"amountMinor":100}');
    expect(isValidSignature(changed, sign(body, 'secret'), 'secret')).toBe(false);
  });

  it('rejects a missing signature', () => {
    expect(isValidSignature(body, '', 'secret')).toBe(false);
  });
  it('rejects extra characters after a correct signature', () => {
  expect(isValidSignature(body, sign(body, 'secret') + 'zz', 'secret')).toBe(false);
});
});
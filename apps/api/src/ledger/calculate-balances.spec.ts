import { calculateBalances } from './calculate-balances';

const sale = (status: string) => ({ amountMinor: -126000, payoutId: null, orderItem: { status } });

describe('calculateBalances', () => {
  it('keeps an unshipped sale pending', () => {
    expect(calculateBalances([sale('CONFIRMED')]).pendingMinor).toBe(126000);
  });

  it('makes a fulfilled sale available', () => {
    expect(calculateBalances([sale('FULFILLED')]).availableMinor).toBe(126000);
  });

  it('moves money to withdrawn after a payout', () => {
    const payout = { amountMinor: 126000, payoutId: 'p1', orderItem: null };
    expect(calculateBalances([sale('FULFILLED'), payout])).toEqual({
      pendingMinor: 0,
      availableMinor: 0,
      withdrawnMinor: 126000,
    });
  });
});
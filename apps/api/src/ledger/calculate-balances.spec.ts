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
    it('owes nothing for a refunded sale', () => {
    const refund = { ...sale('REFUNDED'), amountMinor: 126000 };
    expect(calculateBalances([sale('REFUNDED'), refund]).availableMinor).toBe(0);
  });

  it('goes negative when refunded after a payout', () => {
    const refund = { ...sale('REFUNDED'), amountMinor: 126000 };
    const payout = { amountMinor: 126000, payoutId: 'p1', orderItem: null };
    const result = calculateBalances([sale('REFUNDED'), refund, payout]);
    expect(result.availableMinor).toBe(-126000);
  });
});
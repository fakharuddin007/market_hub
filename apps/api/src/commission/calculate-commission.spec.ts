import { calculateCommission } from './calculate-commission';

describe('calculateCommission', () => {
  it('takes 10% of Rs 1,400', () => {
    expect(calculateCommission(140000, 1000)).toEqual({
      commissionMinor: 14000,
      vendorNetMinor: 126000,
    });
  });

  it('rounds half a paisa up', () => {
    expect(calculateCommission(1405, 1000)).toEqual({
      commissionMinor: 141,
      vendorNetMinor: 1264,
    });
  });

  it('always adds back to the sale amount', () => {
    for (let amount = 0; amount <= 5000; amount++) {
      const r = calculateCommission(amount, 1250);
      expect(r.commissionMinor + r.vendorNetMinor).toBe(amount);
    }
  });
});
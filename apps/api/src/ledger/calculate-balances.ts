type VendorEntry = {
  amountMinor: number;
  payoutId: string | null;
  orderItem: { status: string } | null;
};

// Takes one vendor's VENDOR_PAYABLE rows
export function calculateBalances(entries: VendorEntry[]) {
  let pendingMinor = 0;
  let availableMinor = 0;
  let withdrawnMinor = 0;
  for (const entry of entries) {
    if (entry.payoutId) {
      withdrawnMinor += entry.amountMinor;
      availableMinor -= entry.amountMinor;
    } else if (entry.orderItem?.status === 'FULFILLED') {
      availableMinor -= entry.amountMinor;
    } else {
      pendingMinor -= entry.amountMinor;
    }
  }
  return { pendingMinor, availableMinor, withdrawnMinor };
}
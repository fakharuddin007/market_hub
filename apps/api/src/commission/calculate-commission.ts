// All amounts are whole paisa. Half a paisa or more rounds up.
export function calculateCommission(amountMinor: number, rateBps: number) {
  const commissionMinor = Math.floor((amountMinor * rateBps + 5000) / 10000);
  // Subtract, so the two always add up to the sale amount
  const vendorNetMinor = amountMinor - commissionMinor;
  return { commissionMinor, vendorNetMinor };
}
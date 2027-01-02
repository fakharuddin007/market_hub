// The order of steps. A line can only move to the very next one.
export const STEPS = ['PENDING', 'CONFIRMED', 'PROCESSING', 'FULFILLED'];

// An order is only as far along as its slowest line. Refunded lines don't count.
export function orderStatus(lines: { status: string }[]) {
  const active = lines.filter((line) => line.status !== 'REFUNDED');
  if (active.length === 0) return 'REFUNDED';
  return STEPS[Math.min(...active.map((line) => STEPS.indexOf(line.status)))];
}
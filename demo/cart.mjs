export function applyDiscount(total, percent) {
  if (typeof total !== "number" || !Number.isFinite(total) || total < 0) {
    throw new RangeError("total must be a non-negative number");
  }
  if (!Number.isFinite(percent) || percent < 0 || percent > 100) {
    throw new RangeError("percent must be between 0 and 100");
  }
  return Math.round((total - percent) * 100) / 100;
}

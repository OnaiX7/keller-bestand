import { MAX_QUANTITY, MIN_QUANTITY } from '../constants/app.constants';

/** Forces a quantity into the valid whole-number range, treating invalid input as the minimum. */
export function clampQuantity(value: number): number {
  if (!Number.isFinite(value)) {
    return MIN_QUANTITY;
  }
  return Math.min(MAX_QUANTITY, Math.max(MIN_QUANTITY, Math.trunc(value)));
}

export function applyQuantityDelta(current: number, delta: number): number {
  return clampQuantity(current + delta);
}

// src/lib/money.ts

/**
 * Convert a dollar value to cents, rounded to nearest cent.
 * Example: toCents(12.345) -> 1235
 */
export const toCents = (amount: number): number => Math.round(amount * 100);

/**
 * Convert an APR (annual percentage rate, e.g. 0.24 for 24%) to a monthly rate.
 * Example: monthlyRate(0.24) -> 0.02 (2% per month)
 */
export const monthlyRate = (aprAnnual: number): number => aprAnnual / 12;

/**
 * Format a cent value to a fixed two-decimal string.
 * Example: formatCents(12345) -> "123.45"
 */
export const formatCents = (cents: number): string => (cents / 100).toFixed(2);

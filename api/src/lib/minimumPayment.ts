// src/lib/minimumPayment.ts

/** Common issuer minimum-payment methods */
export type MinMethod = "PCT_PLUS_INT" | "INT_PLUS_FIXED" | "PERCENT_ONLY";

export interface MinimumPaymentParams {
    method: MinMethod;
    /** Usually the "new balance" for the cycle (often includes interest/fees) */
    balanceCents: number;
    /** Interest assessed this cycle, in cents */
    interestCents: number;
    /** Fees assessed this cycle, in cents (late fees, etc.) */
    feesCents?: number;
    /** For percent-based methods, e.g. 0.02 for 2% */
    percent?: number;
    /** For fixed+interest methods, e.g. 2500 for $25 */
    fixedCents?: number;
    /** Issuer floor, e.g. 2500 for $25 */
    floorCents: number;
}

/**
 * Compute a statement minimum payment in cents.
 * Rules handled via `method`. Applies a small-balance rule:
 * if balance < floor, min = full balance.
 */
export function computeMinimumPayment(p: MinimumPaymentParams): number {
    const fees = Math.max(0, p.feesCents ?? 0);
    const balance = Math.max(0, p.balanceCents);
    const interest = Math.max(0, p.interestCents);
    const floor = Math.max(0, p.floorCents);

    let raw = 0;

    switch (p.method) {
        case "PCT_PLUS_INT": {
            const pct = Math.max(0, p.percent ?? 0);
            raw = Math.round(balance * pct) + interest + fees;
            break;
        }
        case "INT_PLUS_FIXED": {
            const fixed = Math.max(0, p.fixedCents ?? 0);
            raw = interest + fixed + fees;
            break;
        }
        case "PERCENT_ONLY": {
            const pct = Math.max(0, p.percent ?? 0);
            // Many issuers still add current-cycle interest/fees to the minimum
            raw = Math.round(balance * pct) + interest + fees;
            break;
        }
        default:
            // Exhaustiveness guard (helps if you add new methods later)
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const _never: never = p.method;
            raw = 0;
    }

    // Small-balance rule: if the balance is below the floor, minimum is the full balance
    if (balance < floor) return balance;

    // Ensure non-negative and respect the floor
    return Math.max(0, Math.max(raw, floor));
}

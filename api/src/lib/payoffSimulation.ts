// src/lib/payOffSimulation.ts
import { monthlyRate } from "./money.js";
import { computeMinimumPayment, type MinMethod } from "./minimumPayment.js";

export interface PayoffSimParams {
    balanceCents: number;                 // starting balance in cents
    aprAnnual: number;                    // e.g., 0.24 for 24%
    method: MinMethod;                    // min payment rule
    percent?: number;                     // e.g., 0.02 for 2% (if percent-based)
    fixedCents?: number;                  // e.g., 2500 for $25 (if fixed+interest)
    floorCents: number;                   // issuer floor, e.g., 2500 for $25
    extraPaymentCents?: number;           // user adds extra each month
    maxMonths?: number;                   // safety cap (default 600)
}

export interface PayoffRow {
    month: number;
    interestCents: number;
    minCents: number;
    extraCents: number;
    totalPaymentCents: number;
    endBalanceCents: number;
}

export interface PayoffResult {
    months: number;
    totalInterestCents: number;
    totalPaidCents: number;
    schedule: PayoffRow[];
}

export function simulatePayoff(p: PayoffSimParams): PayoffResult {
    // sanitize inputs to avoid negative/NaN issues
    let bal = Math.max(0, Math.trunc(p.balanceCents));
    const r = monthlyRate(Math.max(0, p.aprAnnual));
    const extra = Math.max(0, Math.trunc(p.extraPaymentCents ?? 0));
    const max = Math.max(1, Math.trunc(p.maxMonths ?? 600));

    const schedule: PayoffRow[] = [];

    for (let m = 1; m <= max && bal > 0; m++) {
        const interest = Math.round(bal * r);

        const minPay = computeMinimumPayment({
            method: p.method,
            balanceCents: bal + interest,
            interestCents: interest,
            ...(p.percent !== undefined ? { percent: p.percent } : {}),
            ...(p.fixedCents !== undefined ? { fixedCents: p.fixedCents } : {}),
            floorCents: p.floorCents,
            feesCents: 0
        });


        const totalPay = Math.min(bal + interest, minPay + extra);
        const end = bal + interest - totalPay;

        schedule.push({
            month: m,
            interestCents: interest,
            minCents: minPay,
            extraCents: totalPay - minPay,
            totalPaymentCents: totalPay,
            endBalanceCents: Math.max(0, end)
        });

        bal = Math.max(0, end);
    }

    const totalInterest = schedule.reduce((s, r) => s + r.interestCents, 0);
    const totalPaid = schedule.reduce((s, r) => s + r.totalPaymentCents, 0);

    return {
        months: schedule.length,
        totalInterestCents: totalInterest,
        totalPaidCents: totalPaid,
        schedule
    };
}

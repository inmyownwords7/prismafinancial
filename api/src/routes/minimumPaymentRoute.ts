// src/routes/minimumPaymentRoute.ts
import { Router } from "express";
import { z } from "zod";
import { computeMinimumPayment, type MinMethod } from "../lib/minimumPayment.js";

export const minimumPaymentRoute = Router();

const schema = z.object({
    method: z.enum(["PCT_PLUS_INT", "INT_PLUS_FIXED", "PERCENT_ONLY"]) as z.ZodType<MinMethod>,
    balanceCents: z.number().int().nonnegative(),
    interestCents: z.number().int().nonnegative(),
    feesCents: z.number().int().nonnegative().optional(),
    percent: z.number().optional(),
    fixedCents: z.number().int().optional(),
    floorCents: z.number().int().nonnegative()
});

minimumPaymentRoute.post("/", (req, res, next) => {
    try {
        const p = schema.parse(req.body);

        const args = {
            method: p.method,
            balanceCents: p.balanceCents,
            interestCents: p.interestCents,
            floorCents: p.floorCents,
            ...(p.feesCents !== undefined ? { feesCents: p.feesCents } : {}),
            ...(p.percent !== undefined ? { percent: p.percent } : {}),
            ...(p.fixedCents !== undefined ? { fixedCents: p.fixedCents } : {})
        };

        const minCents = computeMinimumPayment(args);
        res.json({ minCents });
    } catch (err) {
        next(err);
    }
});

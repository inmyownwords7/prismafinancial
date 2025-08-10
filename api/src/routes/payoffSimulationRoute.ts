// src/routes/payoffSimulationRoute.ts
import { Router } from "express";
import { z } from "zod";
import { simulatePayoff } from "../lib/payoffSimulation.js";
import type { MinMethod } from "../lib/minimumPayment.js";

export const payoffSimulationRoute = Router();

const schema = z.object({
    balanceCents: z.number().int().nonnegative(),
    aprAnnual: z.number().min(0),
    method: z.enum(["PCT_PLUS_INT", "INT_PLUS_FIXED", "PERCENT_ONLY"]) as z.ZodType<MinMethod>,
    percent: z.number().optional(),
    fixedCents: z.number().int().optional(),
    floorCents: z.number().int().nonnegative(),
    extraPaymentCents: z.number().int().optional(),
    maxMonths: z.number().int().optional()
});

payoffSimulationRoute.post("/", (req, res, next) => {
    try {
        const p = schema.parse(req.body);

        // Remove undefined fields to satisfy exactOptionalPropertyTypes
        const args = {
            balanceCents: p.balanceCents,
            aprAnnual: p.aprAnnual,
            method: p.method,
            floorCents: p.floorCents,
            ...(p.percent !== undefined ? { percent: p.percent } : {}),
            ...(p.fixedCents !== undefined ? { fixedCents: p.fixedCents } : {}),
            ...(p.extraPaymentCents !== undefined ? { extraPaymentCents: p.extraPaymentCents } : {}),
            ...(p.maxMonths !== undefined ? { maxMonths: p.maxMonths } : {})
        };

        res.json(simulatePayoff(args));
    } catch (err) {
        next(err);
    }
});

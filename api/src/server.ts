// src/server.ts
import express, { type Express } from "express";
import { minimumPaymentRoute } from "./routes/minimumPaymentRoute.js";
import { payoffSimulationRoute } from "./routes/payoffSimulationRoute.js";

const app = express();

// Middleware to parse JSON bodies
app.use(express.json());

// Routes
app.use("/api/minimum-payment", minimumPaymentRoute);
app.use("/api/payoff-simulation", payoffSimulationRoute);

// Basic health check endpoint
app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
});

// Error handler (must be last)
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error(err);
    res.status(400).json({ error: err instanceof Error ? err.message : "Unknown error" });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`API server running at http://localhost:${PORT}`);
});

import { rateLimit } from "express-rate-limit";
import { env } from "../config/env.js";
export const authRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => env.NODE_ENV === "test",
    handler: (_req, res) => {
        res.status(429).json({
            error: {
                code: "RATE_LIMITED",
                message: "Too many attempts. Try again later.",
            },
        });
    },
});
//# sourceMappingURL=rateLimit.js.map
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { notFound } from "./middleware/notFound.js";
import { apiRouter } from "./routes/index.js";
export const app = express();
app.set("trust proxy", env.TRUST_PROXY_HOPS);
app.use(helmet());
app.use(cors({
    origin: env.CLIENT_ORIGIN,
    credentials: true,
}));
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());
app.use("/api/v1", apiRouter);
app.use(notFound);
app.use(errorHandler);
//# sourceMappingURL=app.js.map
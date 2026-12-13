import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
const here = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(here, "../..");
const workspaceRoot = path.resolve(serverRoot, "..");
dotenv.config({ path: path.join(workspaceRoot, ".env"), quiet: true });
dotenv.config({ path: path.join(serverRoot, ".env"), quiet: true });
const envSchema = z.object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().positive().default(5000),
    TRUST_PROXY_HOPS: z.coerce.number().int().nonnegative().default(0),
    MONGODB_URI: z.string().min(1, "MONGODB_URI is required"),
    JWT_SECRET: z.string().min(32, "JWT_SECRET must be at least 32 characters"),
    JWT_EXPIRES_IN: z.string().regex(/^\d+[smhd]$/, "JWT_EXPIRES_IN must look like 7d").default("7d"),
    CLIENT_ORIGIN: z.url().default("http://localhost:5173"),
});
const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
    const message = parsed.error.issues
        .map((issue) => `${issue.path.join(".") || "env"}: ${issue.message}`)
        .join("\n");
    throw new Error(`Invalid environment\n${message}`);
}
export const env = parsed.data;
//# sourceMappingURL=env.js.map
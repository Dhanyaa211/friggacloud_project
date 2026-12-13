import { app } from "./app.js";
import { connectDb } from "./config/db.js";
import { env } from "./config/env.js";
async function start() {
    await connectDb();
    app.listen(env.PORT, () => {
        console.log(`API listening on port ${env.PORT}`);
    });
}
start().catch((error) => {
    console.error("Failed to start server", error);
    process.exit(1);
});
//# sourceMappingURL=server.js.map
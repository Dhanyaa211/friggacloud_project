import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { authRouter } from "./authRoutes.js";
import { commentRouter } from "./commentRoutes.js";
import { projectRouter } from "./projectRoutes.js";
import { taskRouter } from "./taskRoutes.js";
import { workspaceRouter } from "./workspaceRoutes.js";
export const apiRouter = Router();
apiRouter.use("/auth", authRouter);
apiRouter.use("/workspaces", workspaceRouter);
apiRouter.use("/projects", projectRouter);
apiRouter.use("/tasks", taskRouter);
apiRouter.use("/comments", commentRouter);
apiRouter.get("/health", asyncHandler(async (_req, res) => {
    res.status(200).json({ data: { status: "ok" } });
}));
//# sourceMappingURL=index.js.map
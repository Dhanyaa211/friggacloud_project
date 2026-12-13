import { getProjectContext, getTaskContext, getWorkspaceForMember } from "../services/access.js";
import { Comment } from "../models/Comment.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
export function routeParam(value) {
    if (Array.isArray(value)) {
        return value[0] ?? "";
    }
    return value ?? "";
}
export const requireWorkspace = (level) => asyncHandler(async (req, _res, next) => {
    if (!req.user) {
        throw new ApiError(401, "UNAUTHENTICATED", "Sign in required");
    }
    const { workspace } = await getWorkspaceForMember(routeParam(req.params.workspaceId), req.user.id, level);
    req.workspace = workspace;
    next();
});
export const requireProject = (level) => asyncHandler(async (req, _res, next) => {
    if (!req.user) {
        throw new ApiError(401, "UNAUTHENTICATED", "Sign in required");
    }
    const context = await getProjectContext(routeParam(req.params.projectId), req.user.id);
    if (level === "contribute" && !context.canContribute) {
        throw new ApiError(403, "FORBIDDEN", "You have view-only access");
    }
    if (level === "manage" && !context.canManage) {
        throw new ApiError(403, "FORBIDDEN", "You do not have permission to manage this project");
    }
    if (level === "delete" && !context.canDelete) {
        throw new ApiError(403, "FORBIDDEN", "You do not have permission to delete this project");
    }
    req.projectContext = context;
    next();
});
export const requireTask = (level = "view") => asyncHandler(async (req, _res, next) => {
    if (!req.user) {
        throw new ApiError(401, "UNAUTHENTICATED", "Sign in required");
    }
    const context = await getTaskContext(routeParam(req.params.taskId), req.user.id);
    if (level === "contribute" && !context.canContribute) {
        throw new ApiError(403, "FORBIDDEN", "You have view-only access");
    }
    req.taskContext = context;
    next();
});
export const requireCommentEditor = () => asyncHandler(async (req, _res, next) => {
    if (!req.user) {
        throw new ApiError(401, "UNAUTHENTICATED", "Sign in required");
    }
    const comment = await Comment.findById(routeParam(req.params.commentId));
    if (!comment) {
        throw new ApiError(404, "NOT_FOUND", "Comment not found");
    }
    const context = await getTaskContext(String(comment.task), req.user.id);
    const isAuthor = String(comment.author) === req.user.id;
    if (!context.canManage && !(isAuthor && context.canContribute)) {
        throw new ApiError(403, "FORBIDDEN", "You do not have permission to change this comment");
    }
    req.comment = comment;
    req.taskContext = context;
    next();
});
//# sourceMappingURL=authorize.js.map
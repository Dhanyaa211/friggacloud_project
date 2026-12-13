import * as commentService from "../services/commentService.js";
import { listActivity } from "../services/activityService.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
function actorId(req) {
    if (!req.user) {
        throw new ApiError(401, "UNAUTHENTICATED", "Sign in required");
    }
    return req.user.id;
}
export const listComments = asyncHandler(async (req, res) => {
    if (!req.taskContext) {
        throw new ApiError(404, "NOT_FOUND", "Task not found");
    }
    // listCommentSchema coerces page/limit, so the values are already numbers.
    const result = await commentService.listComments(req.taskContext.task, req.query.page, req.query.limit);
    res.status(200).json(result);
});
export const createComment = asyncHandler(async (req, res) => {
    if (!req.taskContext) {
        throw new ApiError(404, "NOT_FOUND", "Task not found");
    }
    const comment = await commentService.createComment(req.taskContext, actorId(req), req.body.content);
    res.status(201).json({ data: comment });
});
export const updateComment = asyncHandler(async (req, res) => {
    if (!req.comment || !req.taskContext) {
        throw new ApiError(404, "NOT_FOUND", "Comment not found");
    }
    const comment = await commentService.updateComment(req.taskContext, req.comment.id, actorId(req), req.body.content);
    res.status(200).json({ data: comment });
});
export const deleteComment = asyncHandler(async (req, res) => {
    if (!req.comment || !req.taskContext) {
        throw new ApiError(404, "NOT_FOUND", "Comment not found");
    }
    await commentService.deleteComment(req.taskContext, req.comment.id, actorId(req));
    res.status(200).json({ data: { success: true } });
});
export const listTaskActivity = asyncHandler(async (req, res) => {
    if (!req.taskContext) {
        throw new ApiError(404, "NOT_FOUND", "Task not found");
    }
    // taskPageSchema coerces page/limit, so the values are already numbers.
    const result = await listActivity({
        taskId: req.taskContext.task.id,
        page: req.query.page,
        limit: req.query.limit,
    });
    res.status(200).json(result);
});
export const listProjectActivity = asyncHandler(async (req, res) => {
    if (!req.projectContext) {
        throw new ApiError(404, "NOT_FOUND", "Project not found");
    }
    // projectPageSchema coerces page/limit, so the values are already numbers.
    const result = await listActivity({
        projectId: req.projectContext.project.id,
        page: req.query.page,
        limit: req.query.limit,
    });
    res.status(200).json(result);
});
//# sourceMappingURL=commentController.js.map
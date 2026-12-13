import { Comment } from "../models/Comment.js";
import { User } from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";
import { paginationMeta, skipForPage } from "../utils/pagination.js";
import { recordActivity } from "./activityService.js";
import { presentPopulatedUser } from "./presenters.js";
async function presentComment(commentId) {
    const comment = await Comment.findById(commentId).populate({ path: "author", select: "name email avatar createdAt" });
    if (!comment) {
        return null;
    }
    return {
        id: comment.id,
        taskId: String(comment.task),
        content: comment.content,
        author: presentPopulatedUser(comment.author),
        createdAt: comment.createdAt.toISOString(),
        updatedAt: comment.updatedAt.toISOString(),
    };
}
export async function listComments(task, page, limit) {
    const [comments, total] = await Promise.all([
        Comment.find({ task: task.id })
            .sort({ createdAt: 1 })
            .skip(skipForPage(page, limit))
            .limit(limit)
            .populate({ path: "author", select: "name email avatar createdAt" }),
        Comment.countDocuments({ task: task.id }),
    ]);
    return {
        data: comments.map((comment) => ({
            id: comment.id,
            taskId: String(comment.task),
            content: comment.content,
            author: presentPopulatedUser(comment.author),
            createdAt: comment.createdAt.toISOString(),
            updatedAt: comment.updatedAt.toISOString(),
        })),
        pagination: paginationMeta(page, limit, total),
    };
}
export async function createComment(context, userId, content) {
    const author = await User.findById(userId).select("name");
    const comment = await Comment.create({
        task: context.task.id,
        author: userId,
        content,
    });
    await recordActivity({
        workspaceId: context.workspace.id,
        projectId: context.project.id,
        taskId: context.task.id,
        actorId: userId,
        action: "comment.created",
        summary: `${author?.name ?? "Someone"} commented on ${context.task.key}`,
    });
    return presentComment(comment.id);
}
export async function updateComment(context, commentId, userId, content) {
    const comment = await Comment.findById(commentId);
    if (!comment) {
        throw new ApiError(404, "NOT_FOUND", "Comment not found");
    }
    comment.content = content;
    await comment.save();
    await recordActivity({
        workspaceId: context.workspace.id,
        projectId: context.project.id,
        taskId: context.task.id,
        actorId: userId,
        action: "comment.updated",
        summary: `Edited a comment on ${context.task.key}`,
    });
    return presentComment(comment.id);
}
export async function deleteComment(context, commentId, userId) {
    const comment = await Comment.findById(commentId);
    if (!comment) {
        throw new ApiError(404, "NOT_FOUND", "Comment not found");
    }
    await comment.deleteOne();
    await recordActivity({
        workspaceId: context.workspace.id,
        projectId: context.project.id,
        taskId: context.task.id,
        actorId: userId,
        action: "comment.deleted",
        summary: `Deleted a comment on ${context.task.key}`,
    });
}
//# sourceMappingURL=commentService.js.map
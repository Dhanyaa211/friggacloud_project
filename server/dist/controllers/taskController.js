import * as taskService from "../services/taskService.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
function actorId(req) {
    if (!req.user) {
        throw new ApiError(401, "UNAUTHENTICATED", "Sign in required");
    }
    return req.user.id;
}
function taskQuery(req) {
    // The validate middleware has already coerced the query (page/limit are
    // numbers, dueBefore is a Date, sort/order fall back to schema defaults),
    // so read the values as-is instead of re-parsing raw strings here.
    return {
        page: req.query.page,
        limit: req.query.limit,
        search: req.query.search,
        status: req.query.status,
        excludeStatus: req.query.excludeStatus,
        priority: req.query.priority,
        assignee: req.query.assignee,
        label: req.query.label,
        dueBefore: req.query.dueBefore,
        sort: req.query.sort,
        order: req.query.order,
    };
}
export const listTasks = asyncHandler(async (req, res) => {
    if (!req.projectContext) {
        throw new ApiError(404, "NOT_FOUND", "Project not found");
    }
    const result = await taskService.listTasks(req.projectContext, taskQuery(req));
    res.status(200).json(result);
});
export const createTask = asyncHandler(async (req, res) => {
    if (!req.projectContext) {
        throw new ApiError(404, "NOT_FOUND", "Project not found");
    }
    const task = await taskService.createTask(req.projectContext, actorId(req), req.body);
    res.status(201).json({ data: task });
});
export const getTask = asyncHandler(async (req, res) => {
    if (!req.taskContext) {
        throw new ApiError(404, "NOT_FOUND", "Task not found");
    }
    const task = await taskService.getTask(req.taskContext.task.id);
    res.status(200).json({ data: task });
});
export const updateTask = asyncHandler(async (req, res) => {
    if (!req.taskContext) {
        throw new ApiError(404, "NOT_FOUND", "Task not found");
    }
    const task = await taskService.updateTask(req.taskContext, actorId(req), req.body);
    res.status(200).json({ data: task });
});
export const deleteTask = asyncHandler(async (req, res) => {
    if (!req.taskContext) {
        throw new ApiError(404, "NOT_FOUND", "Task not found");
    }
    await taskService.deleteTask(req.taskContext, actorId(req));
    res.status(200).json({ data: { success: true } });
});
//# sourceMappingURL=taskController.js.map
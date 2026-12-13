import { Comment } from "../models/Comment.js";
import { Project } from "../models/Project.js";
import { Task } from "../models/Task.js";
import { ApiError } from "../utils/ApiError.js";
import { escapeRegex } from "../utils/escapeRegex.js";
import { paginationMeta, skipForPage } from "../utils/pagination.js";
import { roleOf } from "./access.js";
import { recordActivity } from "./activityService.js";
import { presentPopulatedUser } from "./presenters.js";
const userPopulate = [
    { path: "assignee", select: "name email avatar createdAt" },
    { path: "reporter", select: "name email avatar createdAt" },
];
function taskFilter(projectId, query) {
    const filter = { project: projectId };
    if (query.status && query.excludeStatus) {
        filter.status = { $eq: query.status, $ne: query.excludeStatus };
    }
    else if (query.status) {
        filter.status = query.status;
    }
    else if (query.excludeStatus) {
        filter.status = { $ne: query.excludeStatus };
    }
    if (query.priority)
        filter.priority = query.priority;
    if (query.assignee === "unassigned")
        filter.assignee = null;
    else if (query.assignee)
        filter.assignee = query.assignee;
    if (query.label)
        filter.labels = query.label;
    if (query.dueBefore)
        filter.dueDate = { $lt: query.dueBefore };
    if (query.search) {
        const pattern = new RegExp(escapeRegex(query.search), "i");
        filter.$or = [{ title: pattern }, { description: pattern }];
    }
    return filter;
}
async function presentTask(task, commentCount) {
    return {
        id: task.id,
        projectId: String(task.project),
        key: task.key,
        title: task.title,
        description: task.description,
        status: task.status,
        priority: task.priority,
        labels: task.labels,
        assignee: presentPopulatedUser(task.assignee),
        reporter: presentPopulatedUser(task.reporter),
        dueDate: task.dueDate ? task.dueDate.toISOString() : null,
        position: task.position,
        ...(commentCount === undefined ? {} : { commentCount }),
        createdAt: task.createdAt.toISOString(),
        updatedAt: task.updatedAt.toISOString(),
    };
}
async function loadTask(taskId) {
    const task = await Task.findById(taskId).populate([...userPopulate]);
    if (!task) {
        throw new ApiError(404, "NOT_FOUND", "Task not found");
    }
    return task;
}
function assertAssignee(context, assigneeId) {
    if (!assigneeId)
        return;
    if (!roleOf(context.project.members, assigneeId)) {
        throw new ApiError(409, "ASSIGNEE_NOT_MEMBER", "Assignee must be a project member");
    }
}
async function placeTask(task, status, position) {
    const previousStatus = task.status;
    const siblings = await Task.find({
        project: task.project,
        status,
        _id: { $ne: task._id },
    }).sort({ position: 1, createdAt: 1 });
    const index = position === undefined ? siblings.length : Math.min(Math.max(position, 0), siblings.length);
    const ordered = [...siblings];
    ordered.splice(index, 0, task);
    await Promise.all(ordered.map((item, itemIndex) => Task.updateOne({ _id: item._id }, { status, position: itemIndex })));
    if (previousStatus !== status) {
        const previous = await Task.find({ project: task.project, status: previousStatus }).sort({ position: 1, createdAt: 1 });
        await Promise.all(previous.map((item, itemIndex) => Task.updateOne({ _id: item._id }, { position: itemIndex })));
    }
}
export async function listTasks(context, query) {
    const filter = taskFilter(context.project._id, query);
    const direction = query.order === "asc" ? 1 : -1;
    const total = await Task.countDocuments(filter);
    let tasks;
    if (query.sort === "priority") {
        const ranked = await Task.aggregate([
            { $match: filter },
            {
                $addFields: {
                    priorityWeight: {
                        $switch: {
                            branches: [
                                { case: { $eq: ["$priority", "low"] }, then: 1 },
                                { case: { $eq: ["$priority", "medium"] }, then: 2 },
                                { case: { $eq: ["$priority", "high"] }, then: 3 },
                                { case: { $eq: ["$priority", "urgent"] }, then: 4 },
                            ],
                            default: 2,
                        },
                    },
                },
            },
            { $sort: { priorityWeight: direction, createdAt: -1 } },
            { $skip: skipForPage(query.page, query.limit) },
            { $limit: query.limit },
            { $project: { _id: 1 } },
        ]);
        const ids = ranked.map((row) => row._id);
        const found = await Task.find({ _id: { $in: ids } }).populate([...userPopulate]);
        const order = new Map(ids.map((id, index) => [String(id), index]));
        tasks = found.sort((left, right) => (order.get(left.id) ?? 0) - (order.get(right.id) ?? 0));
    }
    else {
        const sortField = query.sort === "position" ? "position" : query.sort;
        tasks = await Task.find(filter)
            .populate([...userPopulate])
            .sort({ [sortField]: direction, createdAt: -1 })
            .skip(skipForPage(query.page, query.limit))
            .limit(query.limit);
    }
    return {
        data: await Promise.all(tasks.map((task) => presentTask(task))),
        pagination: paginationMeta(query.page, query.limit, total),
    };
}
export async function createTask(context, userId, input) {
    const status = input.status ?? "todo";
    assertAssignee(context, input.assigneeId);
    const sequence = await Project.findByIdAndUpdate(context.project.id, { $inc: { taskSequence: 1 } }, { returnDocument: "after" });
    if (!sequence) {
        throw new ApiError(404, "NOT_FOUND", "Project not found");
    }
    const position = await Task.countDocuments({ project: context.project.id, status });
    const task = await Task.create({
        title: input.title,
        description: input.description ?? "",
        key: `${sequence.key}-${sequence.taskSequence}`,
        project: context.project.id,
        status,
        priority: input.priority ?? "medium",
        assignee: input.assigneeId ?? null,
        reporter: userId,
        labels: input.labels ?? [],
        dueDate: input.dueDate ?? null,
        position,
    });
    await recordActivity({
        workspaceId: context.workspace.id,
        projectId: context.project.id,
        taskId: task.id,
        actorId: userId,
        action: "task.created",
        summary: `Created ${task.key}`,
    });
    return presentTask(await loadTask(task.id));
}
export async function getTask(taskId) {
    const task = await loadTask(taskId);
    const commentCount = await Comment.countDocuments({ task: task.id });
    return presentTask(task, commentCount);
}
export async function updateTask(context, userId, input) {
    const task = context.task;
    if (input.assigneeId !== undefined) {
        assertAssignee(context, input.assigneeId);
    }
    const changes = [];
    const previousStatus = task.status;
    const previousAssignee = task.assignee ? String(task.assignee) : null;
    const statusChanged = input.status !== undefined && input.status !== previousStatus;
    const assigneeChanged = input.assigneeId !== undefined && (input.assigneeId ?? null) !== previousAssignee;
    const positionChanged = input.position !== undefined && input.position !== task.position;
    if (input.title !== undefined && input.title !== task.title) {
        changes.push({ field: "title", from: task.title, to: input.title });
        task.title = input.title;
    }
    if (input.description !== undefined && input.description !== task.description) {
        changes.push({ field: "description", from: task.description, to: input.description });
        task.description = input.description;
    }
    if (input.priority !== undefined && input.priority !== task.priority) {
        changes.push({ field: "priority", from: task.priority, to: input.priority });
        task.priority = input.priority;
    }
    if (input.labels !== undefined) {
        const previousLabels = task.labels.join(", ");
        const nextLabels = input.labels.join(", ");
        if (previousLabels !== nextLabels) {
            changes.push({ field: "labels", from: previousLabels || null, to: nextLabels || null });
        }
        task.labels = input.labels;
    }
    if (input.dueDate !== undefined) {
        const previous = task.dueDate ? task.dueDate.toISOString() : null;
        const next = input.dueDate ? input.dueDate.toISOString() : null;
        if (previous !== next) {
            changes.push({ field: "dueDate", from: previous, to: next });
        }
        task.dueDate = input.dueDate;
    }
    if (input.assigneeId !== undefined) {
        task.set("assignee", input.assigneeId);
    }
    await task.save();
    if (statusChanged || positionChanged) {
        await placeTask(task, input.status ?? task.status, input.position);
    }
    if (statusChanged && input.status) {
        await recordActivity({
            workspaceId: context.workspace.id,
            projectId: context.project.id,
            taskId: task.id,
            actorId: userId,
            action: "task.status_changed",
            summary: `Moved ${task.key} to ${input.status}`,
            changes: [{ field: "status", from: previousStatus, to: input.status }],
        });
    }
    if (assigneeChanged) {
        await recordActivity({
            workspaceId: context.workspace.id,
            projectId: context.project.id,
            taskId: task.id,
            actorId: userId,
            action: "task.assigned",
            summary: input.assigneeId ? `Assigned ${task.key}` : `Cleared the assignee on ${task.key}`,
            changes: [{ field: "assignee", from: previousAssignee, to: input.assigneeId ?? null }],
        });
    }
    if (changes.length > 0) {
        await recordActivity({
            workspaceId: context.workspace.id,
            projectId: context.project.id,
            taskId: task.id,
            actorId: userId,
            action: "task.updated",
            summary: `Updated ${task.key}`,
            changes,
        });
    }
    return presentTask(await loadTask(task.id));
}
export async function deleteTask(context, userId) {
    const task = context.task;
    const isReporter = String(task.reporter) === userId;
    if (!context.canManage && !(isReporter && context.canContribute)) {
        throw new ApiError(403, "FORBIDDEN", "You do not have permission to delete this task");
    }
    const status = task.status;
    const projectId = task.project;
    await Comment.deleteMany({ task: task.id });
    await task.deleteOne();
    const remaining = await Task.find({ project: projectId, status }).sort({ position: 1, createdAt: 1 });
    await Promise.all(remaining.map((item, index) => Task.updateOne({ _id: item._id }, { position: index })));
    await recordActivity({
        workspaceId: context.workspace.id,
        projectId: context.project.id,
        taskId: task.id,
        actorId: userId,
        action: "task.deleted",
        summary: `Deleted ${task.key}`,
        changes: [{ field: "title", from: task.title, to: null }],
    });
}
//# sourceMappingURL=taskService.js.map
import { ActivityLog } from "../models/ActivityLog.js";
import { User } from "../models/User.js";
import { paginationMeta, skipForPage } from "../utils/pagination.js";
export async function recordActivity(input) {
    try {
        await ActivityLog.create({
            workspace: input.workspaceId,
            project: input.projectId ?? null,
            task: input.taskId ?? null,
            actor: input.actorId,
            action: input.action,
            details: {
                summary: input.summary,
                changes: input.changes ?? [],
            },
        });
    }
    catch (error) {
        console.error("Failed to record activity", error);
    }
}
export async function listActivity(filter) {
    const query = {};
    if (filter.workspaceId)
        query.workspace = filter.workspaceId;
    if (filter.projectId)
        query.project = filter.projectId;
    if (filter.taskId)
        query.task = filter.taskId;
    const [logs, total] = await Promise.all([
        ActivityLog.find(query)
            .sort({ createdAt: -1 })
            .skip(skipForPage(filter.page, filter.limit))
            .limit(filter.limit),
        ActivityLog.countDocuments(query),
    ]);
    const actorIds = logs.map((log) => log.actor);
    const actors = await User.find({ _id: { $in: actorIds } }).select("name email avatar createdAt");
    const actorsById = new Map(actors.map((actor) => [actor.id, actor]));
    return {
        data: logs.map((log) => {
            const actor = actorsById.get(String(log.actor));
            return {
                id: log.id,
                action: log.action,
                workspaceId: String(log.workspace),
                projectId: log.project ? String(log.project) : null,
                taskId: log.task ? String(log.task) : null,
                actor: actor
                    ? {
                        id: actor.id,
                        name: actor.name,
                        email: actor.email,
                        avatar: actor.avatar ?? null,
                        createdAt: actor.createdAt.toISOString(),
                    }
                    : null,
                details: {
                    summary: log.details.summary,
                    changes: log.details.changes.map((change) => ({
                        field: change.field,
                        from: change.from,
                        to: change.to,
                    })),
                },
                createdAt: log.createdAt.toISOString(),
            };
        }),
        pagination: paginationMeta(filter.page, filter.limit, total),
    };
}
//# sourceMappingURL=activityService.js.map
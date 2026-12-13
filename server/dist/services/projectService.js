import { Project } from "../models/Project.js";
import { Task } from "../models/Task.js";
import { Comment } from "../models/Comment.js";
import { User } from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";
import { escapeRegex } from "../utils/escapeRegex.js";
import { paginationMeta, skipForPage } from "../utils/pagination.js";
import { assertCanChange, assertCanRemove, isManager, ownerCount, roleOf, strongerRole, } from "./access.js";
import { recordActivity } from "./activityService.js";
import { mapMembers } from "./presenters.js";
const memberPopulate = { path: "members.user", select: "name email avatar" };
async function taskCounts(projectIds) {
    const rows = await Task.aggregate([
        { $match: { project: { $in: projectIds } } },
        { $group: { _id: "$project", count: { $sum: 1 } } },
    ]);
    return new Map(rows.map((row) => [String(row._id), row.count]));
}
function presentProject(project, userId, workspace, taskCount, includeMembers) {
    const projectRole = roleOf(project.members, userId);
    const workspaceRole = roleOf(workspace.members, userId);
    return {
        id: project.id,
        workspaceId: String(project.workspace),
        name: project.name,
        description: project.description,
        key: project.key,
        color: project.color,
        status: project.status,
        role: projectRole ?? (workspaceRole === "owner" || workspaceRole === "admin" ? workspaceRole : null),
        memberCount: project.members.length,
        taskCount,
        createdBy: String(project.createdBy),
        createdAt: project.createdAt.toISOString(),
        updatedAt: project.updatedAt.toISOString(),
        ...(includeMembers ? { members: mapMembers(project.members) } : {}),
    };
}
export async function listProjects(workspace, userId, query) {
    const filter = { workspace: workspace.id };
    if (!isManager(roleOf(workspace.members, userId))) {
        filter["members.user"] = userId;
    }
    if (query.search) {
        filter.name = new RegExp(escapeRegex(query.search), "i");
    }
    const direction = query.order === "asc" ? 1 : -1;
    const [projects, total] = await Promise.all([
        Project.find(filter)
            .sort({ [query.sort]: direction })
            .skip(skipForPage(query.page, query.limit))
            .limit(query.limit),
        Project.countDocuments(filter),
    ]);
    const counts = await taskCounts(projects.map((project) => project._id));
    return {
        data: projects.map((project) => presentProject(project, userId, workspace, counts.get(project.id) ?? 0, false)),
        pagination: paginationMeta(query.page, query.limit, total),
    };
}
export async function createProject(workspace, userId, input) {
    try {
        const project = await Project.create({
            name: input.name,
            description: input.description ?? "",
            key: input.key,
            color: input.color ?? "#475569",
            status: input.status ?? "active",
            workspace: workspace.id,
            createdBy: userId,
            members: [{ user: userId, role: "owner", joinedAt: new Date() }],
        });
        await recordActivity({
            workspaceId: workspace.id,
            projectId: project.id,
            actorId: userId,
            action: "project.created",
            summary: `Created project ${project.key}`,
        });
        return presentProject(project, userId, workspace, 0, false);
    }
    catch (error) {
        if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
            throw new ApiError(409, "DUPLICATE_PROJECT_KEY", "A project in this workspace already uses that key");
        }
        throw error;
    }
}
export async function getProject(context, userId) {
    await context.project.populate(memberPopulate);
    const taskCount = await Task.countDocuments({ project: context.project.id });
    return presentProject(context.project, userId, context.workspace, taskCount, true);
}
export async function updateProject(context, userId, input) {
    const project = context.project;
    const changes = [];
    if (input.name !== undefined && input.name !== project.name) {
        changes.push({ field: "name", from: project.name, to: input.name });
        project.name = input.name;
    }
    if (input.description !== undefined && input.description !== project.description) {
        changes.push({ field: "description", from: project.description, to: input.description });
        project.description = input.description;
    }
    if (input.color !== undefined && input.color !== project.color) {
        changes.push({ field: "color", from: project.color, to: input.color });
        project.color = input.color;
    }
    if (input.status !== undefined && input.status !== project.status) {
        changes.push({ field: "status", from: project.status, to: input.status });
        project.status = input.status;
    }
    if (input.key !== undefined && input.key !== project.key) {
        changes.push({ field: "key", from: project.key, to: input.key });
        project.key = input.key;
    }
    try {
        await project.save();
    }
    catch (error) {
        if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
            throw new ApiError(409, "DUPLICATE_PROJECT_KEY", "A project in this workspace already uses that key");
        }
        throw error;
    }
    if (changes.length > 0) {
        await recordActivity({
            workspaceId: context.workspace.id,
            projectId: project.id,
            actorId: userId,
            action: "project.updated",
            summary: `Updated project ${project.key}`,
            changes,
        });
    }
    const taskCount = await Task.countDocuments({ project: project.id });
    return presentProject(project, userId, context.workspace, taskCount, false);
}
export async function deleteProject(context, userId) {
    const project = context.project;
    const tasks = await Task.find({ project: project.id }).select("_id");
    await Comment.deleteMany({ task: { $in: tasks.map((task) => task.id) } });
    await Task.deleteMany({ project: project.id });
    await project.deleteOne();
    await recordActivity({
        workspaceId: context.workspace.id,
        projectId: project.id,
        actorId: userId,
        action: "project.deleted",
        summary: `Deleted project ${project.key}`,
    });
}
export async function listMembers(context) {
    await context.project.populate(memberPopulate);
    return mapMembers(context.project.members);
}
export async function addProjectMember(context, actorId, userId, role) {
    const user = await User.findById(userId).select("name email avatar");
    if (!user) {
        throw new ApiError(404, "NOT_FOUND", "User not found");
    }
    if (roleOf(context.project.members, userId)) {
        throw new ApiError(409, "DUPLICATE_MEMBER", "That user is already a project member");
    }
    assertCanChange(strongerRole(context.workspaceRole, context.projectRole), role, role);
    context.project.members.push({ user: user._id, role, joinedAt: new Date() });
    await context.project.save();
    if (!roleOf(context.workspace.members, userId)) {
        context.workspace.members.push({
            user: user._id,
            role: role === "viewer" ? "viewer" : "member",
            joinedAt: new Date(),
        });
        await context.workspace.save();
    }
    await recordActivity({
        workspaceId: context.workspace.id,
        projectId: context.project.id,
        actorId,
        action: "member.joined",
        summary: `Added ${user.name} to ${context.project.key}`,
        changes: [{ field: "role", from: null, to: role }],
    });
    await context.project.populate(memberPopulate);
    return mapMembers(context.project.members).find((member) => member.userId === userId);
}
export async function updateProjectMember(context, actorId, memberId, role) {
    const project = context.project;
    const member = project.members.find((item) => String(item.user) === memberId);
    if (!member) {
        throw new ApiError(404, "NOT_FOUND", "Member not found");
    }
    assertCanChange(strongerRole(context.workspaceRole, context.projectRole), member.role, role);
    if (member.role === "owner" && role !== "owner" && ownerCount(project.members) === 1) {
        throw new ApiError(409, "LAST_OWNER", "The project must keep an owner");
    }
    const previous = member.role;
    if (role === "owner") {
        const currentOwner = project.members.find((item) => item.role === "owner" && String(item.user) !== memberId);
        if (currentOwner) {
            currentOwner.role = "admin";
        }
    }
    member.role = role;
    await project.save();
    await recordActivity({
        workspaceId: context.workspace.id,
        projectId: project.id,
        actorId,
        action: "member.role_changed",
        summary: `Changed a project member role from ${previous} to ${role}`,
        changes: [{ field: "role", from: previous, to: role }],
    });
    await project.populate(memberPopulate);
    return mapMembers(project.members).find((item) => item.userId === memberId);
}
export async function removeProjectMember(context, actorId, memberId) {
    const project = context.project;
    const member = project.members.find((item) => String(item.user) === memberId);
    if (!member) {
        throw new ApiError(404, "NOT_FOUND", "Member not found");
    }
    assertCanRemove(strongerRole(context.workspaceRole, context.projectRole), member.role);
    if (member.role === "owner" && ownerCount(project.members) === 1) {
        throw new ApiError(409, "LAST_OWNER", "The project must keep an owner");
    }
    const memberIndex = project.members.findIndex((item) => String(item.user) === memberId);
    if (memberIndex >= 0) {
        project.members.splice(memberIndex, 1);
    }
    await project.save();
    await Task.updateMany({ project: project.id, assignee: memberId }, { assignee: null });
    await recordActivity({
        workspaceId: context.workspace.id,
        projectId: project.id,
        actorId,
        action: "member.removed",
        summary: "Removed a project member",
    });
}
//# sourceMappingURL=projectService.js.map
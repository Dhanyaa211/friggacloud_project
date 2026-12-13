import { Comment } from "../models/Comment.js";
import { Project } from "../models/Project.js";
import { Task } from "../models/Task.js";
import { ActivityLog } from "../models/ActivityLog.js";
import { User } from "../models/User.js";
import { Workspace } from "../models/Workspace.js";
import { ApiError } from "../utils/ApiError.js";
import { paginationMeta, skipForPage } from "../utils/pagination.js";
import { escapeRegex } from "../utils/escapeRegex.js";
import { slugify } from "../utils/slug.js";
import { assertCanChange, assertCanRemove, ownerCount, roleOf, sameId } from "./access.js";
import { recordActivity } from "./activityService.js";
import { mapMembers } from "./presenters.js";
const memberPopulate = { path: "members.user", select: "name email avatar" };
async function uniqueSlug(name, ignoreId) {
    const base = slugify(name);
    let candidate = base;
    for (let suffix = 2; suffix <= 50; suffix += 1) {
        const existing = await Workspace.findOne({ slug: candidate }).select("_id");
        if (!existing || existing.id === ignoreId) {
            return candidate;
        }
        candidate = `${base}-${suffix}`;
    }
    return `${base}-${Date.now().toString(36)}`;
}
function presentWorkspace(workspace, userId, includeMembers) {
    const role = roleOf(workspace.members, userId);
    return {
        id: workspace.id,
        name: workspace.name,
        slug: workspace.slug,
        ownerId: String(workspace.owner),
        role,
        memberCount: workspace.members.length,
        createdAt: workspace.createdAt.toISOString(),
        updatedAt: workspace.updatedAt.toISOString(),
        ...(includeMembers ? { members: mapMembers(workspace.members) } : {}),
    };
}
export async function createWorkspace(userId, name) {
    const workspace = await Workspace.create({
        name,
        slug: await uniqueSlug(name),
        owner: userId,
        members: [{ user: userId, role: "owner", joinedAt: new Date() }],
    });
    await recordActivity({
        workspaceId: workspace.id,
        actorId: userId,
        action: "workspace.created",
        summary: `Created workspace ${workspace.name}`,
    });
    return presentWorkspace(workspace, userId, false);
}
export async function listWorkspaces(userId, query) {
    const filter = { "members.user": userId };
    if (query.search) {
        filter.name = new RegExp(escapeRegex(query.search), "i");
    }
    const [workspaces, total] = await Promise.all([
        Workspace.find(filter)
            .sort({ createdAt: -1 })
            .skip(skipForPage(query.page, query.limit))
            .limit(query.limit),
        Workspace.countDocuments(filter),
    ]);
    return {
        data: workspaces.map((workspace) => presentWorkspace(workspace, userId, false)),
        pagination: paginationMeta(query.page, query.limit, total),
    };
}
export async function getWorkspace(workspace, userId) {
    await workspace.populate(memberPopulate);
    return presentWorkspace(workspace, userId, true);
}
export async function updateWorkspace(workspace, userId, name) {
    const previous = workspace.name;
    workspace.name = name;
    const nextSlug = slugify(name);
    if (nextSlug !== workspace.slug) {
        workspace.slug = await uniqueSlug(name, workspace.id);
    }
    await workspace.save();
    await recordActivity({
        workspaceId: workspace.id,
        actorId: userId,
        action: "workspace.updated",
        summary: `Renamed workspace to ${workspace.name}`,
        changes: [{ field: "name", from: previous, to: workspace.name }],
    });
    return presentWorkspace(workspace, userId, false);
}
export async function deleteWorkspace(workspace) {
    const projects = await Project.find({ workspace: workspace.id }).select("_id");
    const projectIds = projects.map((project) => project.id);
    const tasks = await Task.find({ project: { $in: projectIds } }).select("_id");
    const taskIds = tasks.map((task) => task.id);
    await Comment.deleteMany({ task: { $in: taskIds } });
    await Task.deleteMany({ project: { $in: projectIds } });
    await Project.deleteMany({ workspace: workspace.id });
    await ActivityLog.deleteMany({ workspace: workspace.id });
    await workspace.deleteOne();
}
export async function updateWorkspaceMember(workspace, actorId, memberId, role) {
    const member = workspace.members.find((item) => String(item.user) === memberId);
    if (!member) {
        throw new ApiError(404, "NOT_FOUND", "Member not found");
    }
    const actorRole = roleOf(workspace.members, actorId);
    if (!actorRole) {
        throw new ApiError(403, "FORBIDDEN", "You do not have permission to manage this workspace");
    }
    assertCanChange(actorRole, member.role, role);
    if (member.role === "owner" && role !== "owner" && ownerCount(workspace.members) === 1) {
        throw new ApiError(409, "LAST_OWNER", "The workspace must keep an owner");
    }
    const previous = member.role;
    if (role === "owner") {
        const currentOwner = workspace.members.find((item) => item.role === "owner");
        if (currentOwner && String(currentOwner.user) !== memberId) {
            currentOwner.role = "admin";
        }
        workspace.owner = member.user;
    }
    member.role = role;
    await workspace.save();
    await recordActivity({
        workspaceId: workspace.id,
        actorId,
        action: "member.role_changed",
        summary: `Changed a workspace member role from ${previous} to ${role}`,
        changes: [{ field: "role", from: previous, to: role }],
    });
    await workspace.populate(memberPopulate);
    return mapMembers(workspace.members).find((item) => item.userId === memberId);
}
export async function inviteWorkspaceMember(workspace, actorId, email, role) {
    const user = await User.findOne({ email: email.toLowerCase() }).select("name email avatar");
    if (!user) {
        throw new ApiError(404, "NOT_FOUND", "No DevTrack account exists for that email");
    }
    if (roleOf(workspace.members, user.id)) {
        throw new ApiError(409, "DUPLICATE_MEMBER", "That user is already a workspace member");
    }
    const actorRole = roleOf(workspace.members, actorId);
    if (!actorRole) {
        throw new ApiError(403, "FORBIDDEN", "You do not have permission to manage this workspace");
    }
    assertCanChange(actorRole, role, role);
    workspace.members.push({ user: user._id, role, joinedAt: new Date() });
    await workspace.save();
    await recordActivity({
        workspaceId: workspace.id,
        actorId,
        action: "member.joined",
        summary: `Added ${user.name} to the workspace`,
        changes: [{ field: "role", from: null, to: role }],
    });
    await workspace.populate(memberPopulate);
    return mapMembers(workspace.members).find((member) => member.userId === user.id);
}
export async function removeWorkspaceMember(workspace, actorId, memberId) {
    const member = workspace.members.find((item) => String(item.user) === memberId);
    if (!member) {
        throw new ApiError(404, "NOT_FOUND", "Member not found");
    }
    const actorRole = roleOf(workspace.members, actorId);
    if (!actorRole) {
        throw new ApiError(403, "FORBIDDEN", "You do not have permission to manage this workspace");
    }
    assertCanRemove(actorRole, member.role);
    if (member.role === "owner" && ownerCount(workspace.members) === 1) {
        throw new ApiError(409, "LAST_OWNER", "The workspace must keep an owner");
    }
    const projects = await Project.find({ workspace: workspace.id, "members.user": memberId });
    for (const project of projects) {
        const projectMember = project.members.find((item) => String(item.user) === memberId);
        if (projectMember?.role === "owner" && ownerCount(project.members) === 1) {
            throw new ApiError(409, "LAST_OWNER", "Transfer project ownership before removing this member");
        }
    }
    const memberIndex = workspace.members.findIndex((item) => String(item.user) === memberId);
    if (memberIndex >= 0) {
        workspace.members.splice(memberIndex, 1);
    }
    if (sameId(workspace.owner, memberId)) {
        const nextOwner = workspace.members.find((item) => item.role === "owner");
        if (nextOwner) {
            workspace.owner = nextOwner.user;
        }
    }
    await workspace.save();
    await Project.updateMany({ workspace: workspace.id }, { $pull: { members: { user: memberId } } });
    const projectIds = projects.map((project) => project.id);
    await Task.updateMany({ project: { $in: projectIds }, assignee: memberId }, { assignee: null });
    await recordActivity({
        workspaceId: workspace.id,
        actorId,
        action: "member.removed",
        summary: "Removed a workspace member",
    });
}
//# sourceMappingURL=workspaceService.js.map
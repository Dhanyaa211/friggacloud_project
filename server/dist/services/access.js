import { Project } from "../models/Project.js";
import { Task } from "../models/Task.js";
import { Workspace } from "../models/Workspace.js";
import { ApiError } from "../utils/ApiError.js";
export function refId(value) {
    if (value && typeof value === "object" && "_id" in value) {
        return String(value._id);
    }
    return String(value);
}
export function roleOf(members, userId) {
    return members.find((member) => refId(member.user) === userId)?.role ?? null;
}
const ROLE_RANK = { viewer: 1, member: 2, admin: 3, owner: 4 };
export function isManager(role) {
    return role === "owner" || role === "admin";
}
export function canWrite(role) {
    return role === "owner" || role === "admin" || role === "member";
}
export function strongerRole(left, right) {
    if (!right || ROLE_RANK[left] >= ROLE_RANK[right]) {
        return left;
    }
    return right;
}
export function assertCanChange(actorRole, currentRole, nextRole) {
    if (ROLE_RANK[currentRole] > ROLE_RANK[actorRole] || ROLE_RANK[nextRole] > ROLE_RANK[actorRole]) {
        throw new ApiError(403, "FORBIDDEN", "You cannot change a role above your own");
    }
}
export function assertCanRemove(actorRole, targetRole) {
    if (ROLE_RANK[targetRole] > ROLE_RANK[actorRole]) {
        throw new ApiError(403, "FORBIDDEN", "You cannot remove a member with a higher role than your own");
    }
}
export function ownerCount(members) {
    return members.filter((member) => member.role === "owner").length;
}
export async function getWorkspaceForMember(workspaceId, userId, level) {
    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) {
        throw new ApiError(404, "NOT_FOUND", "Workspace not found");
    }
    const role = roleOf(workspace.members, userId);
    if (!role) {
        throw new ApiError(403, "FORBIDDEN", "You do not have access to this workspace");
    }
    if (level === "owner" && role !== "owner") {
        throw new ApiError(403, "FORBIDDEN", "Only the workspace owner can do that");
    }
    if (level === "contribute" && !canWrite(role)) {
        throw new ApiError(403, "FORBIDDEN", "You have view-only access");
    }
    if (level === "manager" && !isManager(role)) {
        throw new ApiError(403, "FORBIDDEN", "You do not have permission to manage this workspace");
    }
    return { workspace, role };
}
export async function getProjectContext(projectId, userId) {
    const project = await Project.findById(projectId);
    if (!project) {
        throw new ApiError(404, "NOT_FOUND", "Project not found");
    }
    const workspace = await Workspace.findById(project.workspace);
    if (!workspace) {
        throw new ApiError(404, "NOT_FOUND", "Workspace not found");
    }
    const workspaceRole = roleOf(workspace.members, userId);
    if (!workspaceRole) {
        throw new ApiError(403, "FORBIDDEN", "You do not have access to this workspace");
    }
    const projectRole = roleOf(project.members, userId);
    const workspaceManager = isManager(workspaceRole);
    if (!projectRole && !workspaceManager) {
        throw new ApiError(403, "FORBIDDEN", "You do not have access to this project");
    }
    return {
        project,
        workspace,
        workspaceRole,
        projectRole,
        canManage: workspaceManager || isManager(projectRole),
        canDelete: workspaceManager || projectRole === "owner",
        canContribute: workspaceManager || canWrite(projectRole),
    };
}
export async function getTaskContext(taskId, userId) {
    const task = await Task.findById(taskId);
    if (!task) {
        throw new ApiError(404, "NOT_FOUND", "Task not found");
    }
    const context = await getProjectContext(String(task.project), userId);
    return { task, ...context };
}
export function assertManage(context, message) {
    if (!context.canManage) {
        throw new ApiError(403, "FORBIDDEN", message);
    }
}
export function sameId(left, right) {
    return String(left) === right;
}
//# sourceMappingURL=access.js.map
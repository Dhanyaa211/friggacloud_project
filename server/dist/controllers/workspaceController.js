import * as workspaceService from "../services/workspaceService.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { routeParam } from "../middleware/authorize.js";
function actorId(req) {
    if (!req.user) {
        throw new ApiError(401, "UNAUTHENTICATED", "Sign in required");
    }
    return req.user.id;
}
export const createWorkspace = asyncHandler(async (req, res) => {
    const workspace = await workspaceService.createWorkspace(actorId(req), req.body.name);
    res.status(201).json({ data: workspace });
});
export const listWorkspaces = asyncHandler(async (req, res) => {
    // listWorkspaceSchema coerces page/limit, so the values are already numbers.
    const result = await workspaceService.listWorkspaces(actorId(req), {
        page: req.query.page,
        limit: req.query.limit,
        search: req.query.search,
    });
    res.status(200).json(result);
});
export const getWorkspace = asyncHandler(async (req, res) => {
    if (!req.workspace) {
        throw new ApiError(404, "NOT_FOUND", "Workspace not found");
    }
    const workspace = await workspaceService.getWorkspace(req.workspace, actorId(req));
    res.status(200).json({ data: workspace });
});
export const updateWorkspace = asyncHandler(async (req, res) => {
    if (!req.workspace) {
        throw new ApiError(404, "NOT_FOUND", "Workspace not found");
    }
    const workspace = await workspaceService.updateWorkspace(req.workspace, actorId(req), req.body.name);
    res.status(200).json({ data: workspace });
});
export const deleteWorkspace = asyncHandler(async (req, res) => {
    if (!req.workspace) {
        throw new ApiError(404, "NOT_FOUND", "Workspace not found");
    }
    await workspaceService.deleteWorkspace(req.workspace);
    res.status(200).json({ data: { success: true } });
});
export const updateWorkspaceMember = asyncHandler(async (req, res) => {
    if (!req.workspace) {
        throw new ApiError(404, "NOT_FOUND", "Workspace not found");
    }
    const member = await workspaceService.updateWorkspaceMember(req.workspace, actorId(req), routeParam(req.params.userId), req.body.role);
    res.status(200).json({ data: member });
});
export const inviteWorkspaceMember = asyncHandler(async (req, res) => {
    if (!req.workspace) {
        throw new ApiError(404, "NOT_FOUND", "Workspace not found");
    }
    const member = await workspaceService.inviteWorkspaceMember(req.workspace, actorId(req), req.body.email, req.body.role);
    res.status(201).json({ data: member });
});
export const removeWorkspaceMember = asyncHandler(async (req, res) => {
    if (!req.workspace) {
        throw new ApiError(404, "NOT_FOUND", "Workspace not found");
    }
    await workspaceService.removeWorkspaceMember(req.workspace, actorId(req), routeParam(req.params.userId));
    res.status(200).json({ data: { success: true } });
});
//# sourceMappingURL=workspaceController.js.map
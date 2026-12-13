import * as projectService from "../services/projectService.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { routeParam } from "../middleware/authorize.js";
function actorId(req) {
    if (!req.user) {
        throw new ApiError(401, "UNAUTHENTICATED", "Sign in required");
    }
    return req.user.id;
}
export const listProjects = asyncHandler(async (req, res) => {
    if (!req.workspace) {
        throw new ApiError(404, "NOT_FOUND", "Workspace not found");
    }
    // listProjectSchema coerces page/limit and defaults sort/order, so the
    // values are already typed; read them instead of re-parsing raw strings.
    const result = await projectService.listProjects(req.workspace, actorId(req), {
        page: req.query.page,
        limit: req.query.limit,
        search: req.query.search,
        sort: req.query.sort,
        order: req.query.order,
    });
    res.status(200).json(result);
});
export const createProject = asyncHandler(async (req, res) => {
    if (!req.workspace) {
        throw new ApiError(404, "NOT_FOUND", "Workspace not found");
    }
    const project = await projectService.createProject(req.workspace, actorId(req), req.body);
    res.status(201).json({ data: project });
});
export const getProject = asyncHandler(async (req, res) => {
    if (!req.projectContext) {
        throw new ApiError(404, "NOT_FOUND", "Project not found");
    }
    const project = await projectService.getProject(req.projectContext, actorId(req));
    res.status(200).json({ data: project });
});
export const updateProject = asyncHandler(async (req, res) => {
    if (!req.projectContext) {
        throw new ApiError(404, "NOT_FOUND", "Project not found");
    }
    const project = await projectService.updateProject(req.projectContext, actorId(req), req.body);
    res.status(200).json({ data: project });
});
export const deleteProject = asyncHandler(async (req, res) => {
    if (!req.projectContext) {
        throw new ApiError(404, "NOT_FOUND", "Project not found");
    }
    await projectService.deleteProject(req.projectContext, actorId(req));
    res.status(200).json({ data: { success: true } });
});
export const listMembers = asyncHandler(async (req, res) => {
    if (!req.projectContext) {
        throw new ApiError(404, "NOT_FOUND", "Project not found");
    }
    const members = await projectService.listMembers(req.projectContext);
    res.status(200).json({ data: members });
});
export const addMember = asyncHandler(async (req, res) => {
    if (!req.projectContext) {
        throw new ApiError(404, "NOT_FOUND", "Project not found");
    }
    const member = await projectService.addProjectMember(req.projectContext, actorId(req), req.body.userId, req.body.role);
    res.status(201).json({ data: member });
});
export const updateMember = asyncHandler(async (req, res) => {
    if (!req.projectContext) {
        throw new ApiError(404, "NOT_FOUND", "Project not found");
    }
    const member = await projectService.updateProjectMember(req.projectContext, actorId(req), routeParam(req.params.userId), req.body.role);
    res.status(200).json({ data: member });
});
export const removeMember = asyncHandler(async (req, res) => {
    if (!req.projectContext) {
        throw new ApiError(404, "NOT_FOUND", "Project not found");
    }
    await projectService.removeProjectMember(req.projectContext, actorId(req), routeParam(req.params.userId));
    res.status(200).json({ data: { success: true } });
});
//# sourceMappingURL=projectController.js.map
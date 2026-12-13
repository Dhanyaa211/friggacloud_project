import { z } from "zod";
import { objectIdSchema, paginationQuerySchema } from "./common.js";
const nameSchema = z.string().trim().min(2, "Enter at least 2 characters").max(80, "Use at most 80 characters");
export const createWorkspaceSchema = z.object({
    body: z.object({
        name: nameSchema,
    }),
});
export const updateWorkspaceSchema = z.object({
    params: z.object({ workspaceId: objectIdSchema }),
    body: z.object({ name: nameSchema }),
});
export const workspaceIdSchema = z.object({
    params: z.object({ workspaceId: objectIdSchema }),
});
export const listWorkspaceSchema = z.object({
    query: paginationQuerySchema.extend({
        search: z.string().trim().max(100).optional(),
    }),
});
export const workspaceMemberSchema = z.object({
    params: z.object({
        workspaceId: objectIdSchema,
        userId: objectIdSchema,
    }),
    body: z.object({
        role: z.enum(["owner", "admin", "member", "viewer"]),
    }),
});
export const workspaceMemberParamsSchema = z.object({
    params: z.object({
        workspaceId: objectIdSchema,
        userId: objectIdSchema,
    }),
});
export const inviteWorkspaceMemberSchema = z.object({
    params: z.object({ workspaceId: objectIdSchema }),
    body: z.object({
        email: z.string().trim().email().max(254),
        role: z.enum(["admin", "member", "viewer"]),
    }),
});
//# sourceMappingURL=workspaceValidators.js.map
import { z } from "zod";
import { objectIdSchema, paginationQuerySchema } from "./common.js";
const keySchema = z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9]{2,6}$/, "Use 2 to 6 letters or numbers");
const colorSchema = z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Use a hex color like #336699");
export const listProjectSchema = z.object({
    params: z.object({ workspaceId: objectIdSchema }),
    query: paginationQuerySchema.extend({
        search: z.string().trim().max(100).optional(),
        sort: z.enum(["name", "createdAt"]).default("createdAt"),
        order: z.enum(["asc", "desc"]).default("desc"),
    }),
});
export const createProjectSchema = z.object({
    params: z.object({ workspaceId: objectIdSchema }),
    body: z.object({
        name: z.string().trim().min(2).max(80),
        key: keySchema,
        description: z.string().trim().max(500).optional(),
        color: colorSchema.optional(),
        status: z.enum(["active", "archived", "completed"]).optional(),
    }),
});
export const projectIdSchema = z.object({
    params: z.object({ projectId: objectIdSchema }),
});
export const projectPageSchema = z.object({
    params: z.object({ projectId: objectIdSchema }),
    query: paginationQuerySchema,
});
export const updateProjectSchema = z.object({
    params: z.object({ projectId: objectIdSchema }),
    body: z
        .object({
        name: z.string().trim().min(2).max(80).optional(),
        key: keySchema.optional(),
        description: z.string().trim().max(500).optional(),
        color: colorSchema.optional(),
        status: z.enum(["active", "archived", "completed"]).optional(),
    })
        .refine((value) => Object.values(value).some((item) => item !== undefined), {
        message: "Provide a field to update",
    }),
});
export const addProjectMemberSchema = z.object({
    params: z.object({ projectId: objectIdSchema }),
    body: z.object({
        userId: objectIdSchema,
        role: z.enum(["admin", "member", "viewer"]),
    }),
});
export const updateProjectMemberSchema = z.object({
    params: z.object({
        projectId: objectIdSchema,
        userId: objectIdSchema,
    }),
    body: z.object({
        role: z.enum(["owner", "admin", "member", "viewer"]),
    }),
});
export const projectMemberParamsSchema = z.object({
    params: z.object({
        projectId: objectIdSchema,
        userId: objectIdSchema,
    }),
});
//# sourceMappingURL=projectValidators.js.map
import { z } from "zod";
import { objectIdSchema, paginationQuerySchema } from "./common.js";
const labelSchema = z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]{1,24}$/, "Use short lowercase labels");
const dueDateSchema = z.union([z.null(), z.coerce.date()]);
const taskFields = {
    title: z.string().trim().min(1, "Enter a title").max(140, "Use at most 140 characters"),
    description: z.string().trim().max(10000).optional(),
    status: z.enum(["todo", "in_progress", "in_review", "completed"]).optional(),
    priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
    assigneeId: objectIdSchema.nullable().optional(),
    labels: z.array(labelSchema).max(8).optional(),
    dueDate: dueDateSchema.optional(),
};
export const listTaskSchema = z.object({
    params: z.object({ projectId: objectIdSchema }),
    query: paginationQuerySchema.extend({
        search: z.string().trim().max(100).optional(),
        status: z.enum(["todo", "in_progress", "in_review", "completed"]).optional(),
        excludeStatus: z.enum(["todo", "in_progress", "in_review", "completed"]).optional(),
        priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
        assignee: z.union([z.literal("unassigned"), objectIdSchema]).optional(),
        label: labelSchema.optional(),
        dueBefore: z.coerce.date().optional(),
        sort: z.enum(["position", "createdAt", "updatedAt", "dueDate", "priority"]).default("position"),
        order: z.enum(["asc", "desc"]).default("asc"),
    }),
});
export const createTaskSchema = z.object({
    params: z.object({ projectId: objectIdSchema }),
    body: z.object(taskFields),
});
export const taskIdSchema = z.object({
    params: z.object({ taskId: objectIdSchema }),
});
export const taskPageSchema = z.object({
    params: z.object({ taskId: objectIdSchema }),
    query: paginationQuerySchema,
});
export const updateTaskSchema = z.object({
    params: z.object({ taskId: objectIdSchema }),
    body: z
        .object({
        ...taskFields,
        title: taskFields.title.optional(),
        position: z.coerce.number().int().min(0).optional(),
    })
        .refine((value) => Object.values(value).some((item) => item !== undefined), {
        message: "Provide a field to update",
    }),
});
//# sourceMappingURL=taskValidators.js.map
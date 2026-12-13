import { z } from "zod";
import { objectIdSchema, paginationQuerySchema } from "./common.js";
const contentSchema = z.string().trim().min(1, "Enter a comment").max(5000, "Use at most 5000 characters");
export const listCommentSchema = z.object({
    params: z.object({ taskId: objectIdSchema }),
    query: paginationQuerySchema,
});
export const createCommentSchema = z.object({
    params: z.object({ taskId: objectIdSchema }),
    body: z.object({ content: contentSchema }),
});
export const updateCommentSchema = z.object({
    params: z.object({ commentId: objectIdSchema }),
    body: z.object({ content: contentSchema }),
});
export const commentIdSchema = z.object({
    params: z.object({ commentId: objectIdSchema }),
});
//# sourceMappingURL=commentValidators.js.map
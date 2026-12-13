import { Router } from "express";
import { createComment, listComments, listTaskActivity } from "../controllers/commentController.js";
import { deleteTask, getTask, updateTask } from "../controllers/taskController.js";
import { authenticate } from "../middleware/authenticate.js";
import { requireTask } from "../middleware/authorize.js";
import { validate } from "../middleware/validate.js";
import { createCommentSchema, listCommentSchema } from "../validators/commentValidators.js";
import { taskIdSchema, taskPageSchema, updateTaskSchema } from "../validators/taskValidators.js";
export const taskRouter = Router();
taskRouter.use(authenticate);
taskRouter.get("/:taskId", validate(taskIdSchema), requireTask(), getTask);
taskRouter.patch("/:taskId", validate(updateTaskSchema), requireTask("contribute"), updateTask);
taskRouter.delete("/:taskId", validate(taskIdSchema), requireTask(), deleteTask);
taskRouter.get("/:taskId/comments", validate(listCommentSchema), requireTask(), listComments);
taskRouter.post("/:taskId/comments", validate(createCommentSchema), requireTask("contribute"), createComment);
taskRouter.get("/:taskId/activity", validate(taskPageSchema), requireTask(), listTaskActivity);
//# sourceMappingURL=taskRoutes.js.map
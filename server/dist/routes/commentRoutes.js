import { Router } from "express";
import { deleteComment, updateComment } from "../controllers/commentController.js";
import { authenticate } from "../middleware/authenticate.js";
import { requireCommentEditor } from "../middleware/authorize.js";
import { validate } from "../middleware/validate.js";
import { commentIdSchema, updateCommentSchema } from "../validators/commentValidators.js";
export const commentRouter = Router();
commentRouter.use(authenticate);
commentRouter.patch("/:commentId", validate(updateCommentSchema), requireCommentEditor(), updateComment);
commentRouter.delete("/:commentId", validate(commentIdSchema), requireCommentEditor(), deleteComment);
//# sourceMappingURL=commentRoutes.js.map
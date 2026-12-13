import { Schema, model } from "mongoose";
const commentSchema = new Schema({
    task: { type: Schema.Types.ObjectId, ref: "Task", required: true },
    author: { type: Schema.Types.ObjectId, ref: "User", required: true },
    content: { type: String, required: true, trim: true, maxlength: 5000 },
}, { timestamps: true });
commentSchema.index({ task: 1, createdAt: 1 });
export const Comment = model("Comment", commentSchema);
//# sourceMappingURL=Comment.js.map
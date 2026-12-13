import { Schema, model } from "mongoose";
export const TASK_STATUSES = ["todo", "in_progress", "in_review", "completed"];
export const PRIORITIES = ["low", "medium", "high", "urgent"];
const taskSchema = new Schema({
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, default: "", maxlength: 10000 },
    key: { type: String, required: true, trim: true },
    project: { type: Schema.Types.ObjectId, ref: "Project", required: true },
    status: { type: String, required: true, enum: TASK_STATUSES, default: "todo" },
    priority: { type: String, required: true, enum: PRIORITIES, default: "medium" },
    assignee: { type: Schema.Types.ObjectId, ref: "User", default: null },
    reporter: { type: Schema.Types.ObjectId, ref: "User", required: true },
    labels: { type: [String], default: [] },
    dueDate: { type: Date, default: null },
    position: { type: Number, required: true, default: 0 },
}, { timestamps: true });
taskSchema.index({ project: 1, key: 1 }, { unique: true });
taskSchema.index({ project: 1, status: 1, position: 1 });
taskSchema.index({ project: 1, assignee: 1 });
taskSchema.index({ project: 1, dueDate: 1 });
export const Task = model("Task", taskSchema);
//# sourceMappingURL=Task.js.map
import { Schema, model } from "mongoose";
export const ACTIVITY_ACTIONS = [
    "workspace.created",
    "workspace.updated",
    "workspace.deleted",
    "project.created",
    "project.updated",
    "project.deleted",
    "member.joined",
    "member.role_changed",
    "member.removed",
    "task.created",
    "task.updated",
    "task.status_changed",
    "task.assigned",
    "task.deleted",
    "comment.created",
    "comment.updated",
    "comment.deleted",
];
const changeSchema = new Schema({
    field: { type: String, required: true },
    from: { type: String, default: null },
    to: { type: String, default: null },
}, { _id: false });
const activityLogSchema = new Schema({
    workspace: { type: Schema.Types.ObjectId, ref: "Workspace", required: true },
    project: { type: Schema.Types.ObjectId, ref: "Project", default: null },
    task: { type: Schema.Types.ObjectId, ref: "Task", default: null },
    actor: { type: Schema.Types.ObjectId, ref: "User", required: true },
    action: { type: String, required: true, enum: ACTIVITY_ACTIONS },
    details: {
        summary: { type: String, default: "" },
        changes: { type: [changeSchema], default: [] },
    },
}, { timestamps: { createdAt: true, updatedAt: false } });
activityLogSchema.index({ project: 1, createdAt: -1 });
activityLogSchema.index({ task: 1, createdAt: -1 });
activityLogSchema.index({ workspace: 1, createdAt: -1 });
export const ActivityLog = model("ActivityLog", activityLogSchema);
//# sourceMappingURL=ActivityLog.js.map
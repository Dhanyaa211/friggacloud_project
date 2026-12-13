import { Schema, model } from "mongoose";
import { memberSchema } from "./member.js";
export const PROJECT_STATUSES = ["active", "archived", "completed"];
const projectSchema = new Schema({
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    description: { type: String, default: "", maxlength: 500 },
    key: { type: String, required: true, uppercase: true, trim: true },
    workspace: { type: Schema.Types.ObjectId, ref: "Workspace", required: true },
    members: { type: [memberSchema], required: true },
    color: { type: String, required: true, default: "#475569" },
    status: { type: String, required: true, enum: PROJECT_STATUSES, default: "active" },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    taskSequence: { type: Number, required: true, default: 0 },
}, { timestamps: true });
projectSchema.index({ workspace: 1, key: 1 }, { unique: true });
projectSchema.index({ workspace: 1, createdAt: -1 });
projectSchema.index({ "members.user": 1 });
export const Project = model("Project", projectSchema);
//# sourceMappingURL=Project.js.map
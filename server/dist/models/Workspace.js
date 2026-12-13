import { Schema, model } from "mongoose";
import { memberSchema } from "./member.js";
const workspaceSchema = new Schema({
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    members: { type: [memberSchema], required: true },
}, { timestamps: true });
workspaceSchema.index({ "members.user": 1 });
export const Workspace = model("Workspace", workspaceSchema);
//# sourceMappingURL=Workspace.js.map
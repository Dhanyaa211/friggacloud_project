import { Schema } from "mongoose";
export const ROLES = ["owner", "admin", "member", "viewer"];
export const memberSchema = new Schema({
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    role: { type: String, required: true, enum: ROLES },
    joinedAt: { type: Date, required: true, default: () => new Date() },
}, { _id: false });
//# sourceMappingURL=member.js.map
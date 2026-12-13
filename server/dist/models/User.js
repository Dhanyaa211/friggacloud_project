import { Schema, model } from "mongoose";
const userSchema = new Schema({
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    avatar: { type: String, default: null, maxlength: 2048 },
    sessionVersion: { type: Number, required: true, default: 0 },
}, { timestamps: true });
export const User = model("User", userSchema);
//# sourceMappingURL=User.js.map
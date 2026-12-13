import { ApiError } from "../utils/ApiError.js";
import { hashPassword, verifyPassword } from "../utils/password.js";
import { signAccessToken, verifyAccessToken } from "../utils/token.js";
import { User } from "../models/User.js";
let dummyPasswordHash = null;
function getDummyPasswordHash() {
    dummyPasswordHash ??= hashPassword("dummy-password");
    return dummyPasswordHash;
}
export function toPublicUser(user) {
    return {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar ?? null,
        createdAt: user.createdAt.toISOString(),
    };
}
export async function register(input) {
    const existing = await User.exists({ email: input.email });
    if (existing) {
        throw new ApiError(409, "EMAIL_IN_USE", "Email is already registered");
    }
    const passwordHash = await hashPassword(input.password);
    try {
        const user = await User.create({
            name: input.name,
            email: input.email,
            passwordHash,
        });
        return { user: toPublicUser(user), token: signAccessToken(user.id, user.sessionVersion ?? 0) };
    }
    catch (error) {
        if (isDuplicateKey(error)) {
            throw new ApiError(409, "EMAIL_IN_USE", "Email is already registered");
        }
        throw error;
    }
}
export async function login(input) {
    const user = await User.findOne({ email: input.email }).select("+passwordHash");
    const passwordHash = user?.passwordHash ?? (await getDummyPasswordHash());
    const matches = await verifyPassword(input.password, passwordHash);
    if (!user || !matches) {
        throw new ApiError(401, "INVALID_CREDENTIALS", "Invalid email or password");
    }
    return { user: toPublicUser(user), token: signAccessToken(user.id, user.sessionVersion ?? 0) };
}
export async function updateProfile(userId, input) {
    const user = await User.findById(userId);
    if (!user) {
        throw new ApiError(401, "UNAUTHENTICATED", "Sign in required");
    }
    if (input.name !== undefined) {
        user.name = input.name;
    }
    if (input.avatar !== undefined) {
        user.avatar = input.avatar;
    }
    await user.save();
    return toPublicUser(user);
}
export async function getUserForSession(userId, sessionVersion) {
    const user = await User.findById(userId).select("name email avatar createdAt sessionVersion");
    if (!user || (user.sessionVersion ?? 0) !== sessionVersion) {
        throw new ApiError(401, "UNAUTHENTICATED", "Sign in required");
    }
    return toPublicUser(user);
}
export async function endSession(token) {
    if (!token) {
        return;
    }
    let identity;
    try {
        identity = verifyAccessToken(token);
    }
    catch {
        return;
    }
    const user = await User.findById(identity.sub).select("sessionVersion");
    if (!user || (user.sessionVersion ?? 0) !== identity.ver) {
        return;
    }
    user.sessionVersion = identity.ver + 1;
    await user.save();
}
function isDuplicateKey(error) {
    return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}
//# sourceMappingURL=authService.js.map
import { endSession, login as loginUser, register as registerUser, updateProfile } from "../services/authService.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AUTH_COOKIE, authCookieOptions, clearAuthCookieOptions, readRequestToken } from "../utils/token.js";
export const register = asyncHandler(async (req, res) => {
    const result = await registerUser(req.body);
    res.cookie(AUTH_COOKIE, result.token, authCookieOptions());
    res.status(201).json({ data: { user: result.user } });
});
export const login = asyncHandler(async (req, res) => {
    const result = await loginUser(req.body);
    res.cookie(AUTH_COOKIE, result.token, authCookieOptions());
    res.status(200).json({ data: { user: result.user } });
});
export const logout = asyncHandler(async (req, res) => {
    await endSession(readRequestToken(req.header("authorization"), req.cookies));
    res.clearCookie(AUTH_COOKIE, clearAuthCookieOptions());
    res.status(200).json({ data: { success: true } });
});
export const updateMe = asyncHandler(async (req, res) => {
    if (!req.user) {
        throw new ApiError(401, "UNAUTHENTICATED", "Sign in required");
    }
    const user = await updateProfile(req.user.id, req.body);
    res.status(200).json({ data: { user } });
});
export const me = asyncHandler(async (req, res) => {
    if (!req.user) {
        throw new ApiError(401, "UNAUTHENTICATED", "Sign in required");
    }
    res.status(200).json({ data: { user: req.user } });
});
//# sourceMappingURL=authController.js.map
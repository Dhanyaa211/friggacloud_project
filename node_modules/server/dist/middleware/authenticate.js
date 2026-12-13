import { getUserForSession } from "../services/authService.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { readRequestToken, verifyAccessToken } from "../utils/token.js";
export const authenticate = asyncHandler(async (req, _res, next) => {
    const token = readRequestToken(req.header("authorization"), req.cookies);
    if (!token) {
        throw new ApiError(401, "UNAUTHENTICATED", "Sign in required");
    }
    let identity;
    try {
        identity = verifyAccessToken(token);
    }
    catch (error) {
        if (error instanceof ApiError) {
            throw error;
        }
        throw new ApiError(401, "UNAUTHENTICATED", "Sign in required");
    }
    req.user = await getUserForSession(identity.sub, identity.ver);
    next();
});
//# sourceMappingURL=authenticate.js.map
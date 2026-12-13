import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { ApiError } from "./ApiError.js";
import { durationToMs } from "./duration.js";
export const AUTH_COOKIE = "devtrack_token";
export function signAccessToken(userId, sessionVersion) {
    const options = {
        expiresIn: env.JWT_EXPIRES_IN,
    };
    return jwt.sign({ sub: userId, ver: sessionVersion }, env.JWT_SECRET, options);
}
export function verifyAccessToken(token) {
    const payload = jwt.verify(token, env.JWT_SECRET);
    if (typeof payload === "string" || typeof payload.sub !== "string" || typeof payload.ver !== "number") {
        throw new ApiError(401, "UNAUTHENTICATED", "Sign in required");
    }
    return { sub: payload.sub, ver: payload.ver };
}
export function readRequestToken(authorizationHeader, cookies) {
    const bearer = authorizationHeader?.toLowerCase().startsWith("bearer ")
        ? authorizationHeader.slice(7).trim()
        : undefined;
    if (bearer) {
        return bearer;
    }
    if (typeof cookies !== "object" || cookies === null || !(AUTH_COOKIE in cookies)) {
        return undefined;
    }
    const value = cookies[AUTH_COOKIE];
    return typeof value === "string" && value.length > 0 ? value : undefined;
}
export function authCookieOptions() {
    return {
        httpOnly: true,
        sameSite: "lax",
        secure: env.NODE_ENV === "production",
        path: "/",
        maxAge: durationToMs(env.JWT_EXPIRES_IN),
    };
}
export function clearAuthCookieOptions() {
    return {
        httpOnly: true,
        sameSite: "lax",
        secure: env.NODE_ENV === "production",
        path: "/",
    };
}
//# sourceMappingURL=token.js.map
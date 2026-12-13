import mongoose from "mongoose";
import { ApiError } from "../utils/ApiError.js";
export const errorHandler = (err, _req, res, _next) => {
    void _next;
    if (err instanceof ApiError) {
        res.status(err.status).json({
            error: {
                code: err.code,
                message: err.message,
                ...(err.details ? { details: err.details } : {}),
            },
        });
        return;
    }
    if (err instanceof SyntaxError && "body" in err) {
        res.status(400).json({
            error: {
                code: "VALIDATION_ERROR",
                message: "Invalid JSON",
            },
        });
        return;
    }
    if (err instanceof mongoose.Error.CastError) {
        res.status(400).json({
            error: {
                code: "VALIDATION_ERROR",
                message: "Invalid id",
            },
        });
        return;
    }
    if (err instanceof mongoose.Error.ValidationError) {
        res.status(400).json({
            error: {
                code: "VALIDATION_ERROR",
                message: "Invalid request",
                details: Object.values(err.errors).map((subError) => ({
                    field: subError.path,
                    message: subError.message,
                })),
            },
        });
        return;
    }
    if (isDuplicateKey(err)) {
        res.status(409).json({
            error: {
                code: "CONFLICT",
                message: "That value is already in use",
            },
        });
        return;
    }
    console.error(err);
    res.status(500).json({
        error: {
            code: "INTERNAL_ERROR",
            message: "Something went wrong",
        },
    });
};
function isDuplicateKey(err) {
    return typeof err === "object" && err !== null && "code" in err && err.code === 11000;
}
//# sourceMappingURL=errorHandler.js.map
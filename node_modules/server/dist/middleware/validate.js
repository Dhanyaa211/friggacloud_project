import { ApiError } from "../utils/ApiError.js";
export const validate = (schema) => (req, _res, next) => {
    const parsed = schema.safeParse({
        body: req.body,
        query: req.query,
        params: req.params,
    });
    if (!parsed.success) {
        const details = parsed.error.issues.map((issue) => ({
            field: fieldName(issue.path),
            message: issue.message,
        }));
        next(new ApiError(400, "VALIDATION_ERROR", "Invalid request", details));
        return;
    }
    const data = parsed.data;
    if (data.body !== undefined) {
        req.body = data.body;
    }
    if (data.query) {
        // Express 4.22 defines req.query as a getter that re-parses the URL on
        // every access, so Object.assign(req.query, ...) would be discarded.
        // Shadow it with a plain value property holding the coerced query.
        Object.defineProperty(req, "query", {
            value: data.query,
            writable: true,
            configurable: true,
            enumerable: true,
        });
    }
    next();
};
function fieldName(path) {
    const parts = path.map(String);
    if (parts[0] === "body" || parts[0] === "query" || parts[0] === "params") {
        return parts.slice(1).join(".") || parts[0];
    }
    return parts.join(".");
}
//# sourceMappingURL=validate.js.map
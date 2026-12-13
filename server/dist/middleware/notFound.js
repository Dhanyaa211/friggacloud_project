export const notFound = (_req, res) => {
    res.status(404).json({
        error: {
            code: "NOT_FOUND",
            message: "Resource not found",
        },
    });
};
//# sourceMappingURL=notFound.js.map
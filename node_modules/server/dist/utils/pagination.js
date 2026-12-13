export function paginationMeta(page, limit, total) {
    return {
        page,
        limit,
        total,
        totalPages: total === 0 ? 0 : Math.ceil(total / limit),
    };
}
export function skipForPage(page, limit) {
    return (page - 1) * limit;
}
//# sourceMappingURL=pagination.js.map
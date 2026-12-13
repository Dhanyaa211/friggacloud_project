import { refId } from "./access.js";
export function mapMembers(members) {
    return members.map((member) => {
        const user = member.user;
        const populated = typeof user === "object" && user !== null && typeof user.name === "string";
        return {
            userId: refId(member.user),
            name: populated ? user.name ?? "" : "",
            email: populated ? user.email ?? "" : "",
            avatar: populated ? user.avatar ?? null : null,
            role: member.role,
            joinedAt: new Date(member.joinedAt).toISOString(),
        };
    });
}
export function presentPopulatedUser(value) {
    if (!value || typeof value !== "object" || !("email" in value)) {
        return null;
    }
    const user = value;
    return {
        id: String(user._id),
        name: user.name,
        email: user.email,
        avatar: user.avatar ?? null,
        createdAt: user.createdAt ? new Date(user.createdAt).toISOString() : "",
    };
}
//# sourceMappingURL=presenters.js.map
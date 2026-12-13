const UNIT_MS = {
    s: 1000,
    m: 60_000,
    h: 3_600_000,
    d: 86_400_000,
};
export function durationToMs(value) {
    const match = /^(\d+)([smhd])$/.exec(value);
    if (!match) {
        throw new Error(`Invalid duration: ${value}`);
    }
    const amount = Number(match[1]);
    const unit = match[2];
    return amount * UNIT_MS[unit];
}
//# sourceMappingURL=duration.js.map
// src/lib/format.ts
// Pure display formatters. No imports so they can be unit-tested with plain Node.

/** "Just started", "42m", "1h 12m". Invalid input renders as an em dash. */
export function formatElapsed(startIso: string, nowMs: number): string {
    const startMs = Date.parse(startIso);
    if (Number.isNaN(startMs)) return "\u2014";

    const mins = Math.max(0, Math.floor((nowMs - startMs) / 60000));
    if (mins < 1) return "Just started";

    const hours = Math.floor(mins / 60);
    const rest = mins % 60;
    return hours > 0 ? `${hours}h ${rest}m` : `${rest}m`;
}

/** Centavos (integer) -> "₱1,234.50". */
export function formatPeso(centavos: number): string {
    const pesos = (centavos / 100).toFixed(2);
    return `\u20B1${pesos.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
}

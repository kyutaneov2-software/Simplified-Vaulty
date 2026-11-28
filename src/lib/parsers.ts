// src/lib/parsers.ts
// Runtime checks for rows that come back from Supabase. TypeScript types do
// not validate network data, and PostgREST returns a joined row as either an
// object or a one-item array depending on the relationship, so we normalise.

export type ActiveRental = {
    id: string;
    startTime: string;
    vaultName: string;
    vaultLocation: string;
};

export type Vault = {
    id: string;
    name: string;
    location: string;
    /** Integer centavos, or null when no price has been set. */
    pricePerHour: number | null;
};

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseActiveRental(row: unknown): ActiveRental | null {
    if (!isRecord(row)) return null;
    if (typeof row.id !== "string" || typeof row.start_time !== "string") return null;

    const joined = Array.isArray(row.vaults) ? row.vaults[0] : row.vaults;
    if (!isRecord(joined) || typeof joined.name !== "string") return null;

    return {
        id: row.id,
        startTime: row.start_time,
        vaultName: joined.name,
        vaultLocation: typeof joined.location === "string" ? joined.location : "",
    };
}

export function parseVault(row: unknown): Vault | null {
    if (!isRecord(row)) return null;
    if (typeof row.id !== "string" || typeof row.name !== "string") return null;

    const price = row.price_per_hour;
    return {
        id: row.id,
        name: row.name,
        location: typeof row.location === "string" ? row.location : "",
        pricePerHour: typeof price === "number" && Number.isInteger(price) && price > 0 ? price : null,
    };
}

export function parseVaults(rows: unknown): Vault[] {
    if (!Array.isArray(rows)) return [];
    return rows.map(parseVault).filter((v): v is Vault => v !== null);
}

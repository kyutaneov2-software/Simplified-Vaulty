import { test } from "node:test";
import assert from "node:assert/strict";
import { parseActiveRental, parseVault, parseVaults } from "../src/lib/parsers.ts";

test("parseActiveRental: joined vault as object", () => {
    const r = parseActiveRental({
        id: "r1",
        start_time: "2026-11-28T10:00:00Z",
        vaults: { name: "Locker 4", location: "Ayala Mall" },
    });
    assert.deepEqual(r, {
        id: "r1",
        startTime: "2026-11-28T10:00:00Z",
        vaultName: "Locker 4",
        vaultLocation: "Ayala Mall",
    });
});
test("parseActiveRental: joined vault as one-item array", () => {
    const r = parseActiveRental({
        id: "r1",
        start_time: "2026-11-28T10:00:00Z",
        vaults: [{ name: "Locker 4", location: null }],
    });
    assert.equal(r?.vaultName, "Locker 4");
    assert.equal(r?.vaultLocation, "");
});
test("parseActiveRental: rejects malformed rows", () => {
    assert.equal(parseActiveRental(null), null);
    assert.equal(parseActiveRental({ id: 1 }), null);
    assert.equal(parseActiveRental({ id: "r", start_time: "x", vaults: null }), null);
});

test("parseVault: valid integer price", () => {
    assert.equal(parseVault({ id: "v", name: "A", location: "B", price_per_hour: 5000 })?.pricePerHour, 5000);
});
test("parseVault: missing, zero, negative or fractional price becomes null (not rentable)", () => {
    for (const price of [undefined, null, 0, -100, 12.5, "5000"]) {
        assert.equal(parseVault({ id: "v", name: "A", price_per_hour: price })?.pricePerHour, null);
    }
});
test("parseVaults: drops malformed rows and tolerates non-arrays", () => {
    assert.equal(parseVaults([{ id: "v", name: "A" }, { nope: true }]).length, 1);
    assert.deepEqual(parseVaults(null), []);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { formatElapsed, formatPeso } from "../src/lib/format.ts";

const START = "2026-11-28T10:00:00.000Z";
const at = (minutes: number) => Date.parse(START) + minutes * 60000;

test("formatElapsed: under a minute", () => {
    assert.equal(formatElapsed(START, at(0)), "Just started");
});
test("formatElapsed: minutes only", () => {
    assert.equal(formatElapsed(START, at(42)), "42m");
});
test("formatElapsed: hours and minutes", () => {
    assert.equal(formatElapsed(START, at(72)), "1h 12m");
});
test("formatElapsed: exact hour keeps zero minutes", () => {
    assert.equal(formatElapsed(START, at(120)), "2h 0m");
});
test("formatElapsed: clock skew (start in the future) does not go negative", () => {
    assert.equal(formatElapsed(START, at(-5)), "Just started");
});
test("formatElapsed: invalid date renders a dash", () => {
    assert.equal(formatElapsed("not a date", at(5)), "\u2014");
});

test("formatPeso: centavos to pesos", () => {
    assert.equal(formatPeso(5000), "\u20B150.00");
    assert.equal(formatPeso(5), "\u20B10.05");
});
test("formatPeso: thousands separator", () => {
    assert.equal(formatPeso(123456789), "\u20B11,234,567.89");
});

import { test } from "node:test";
import assert from "node:assert/strict";
import {
    isCompleteOtp,
    sanitizeOtp,
    validateEmail,
    validatePassword,
    validatePasswordConfirmation,
} from "../src/lib/validation.ts";
import { friendlyAuthError } from "../src/lib/errors.ts";

test("validateEmail: accepts a normal address and trims spaces", () => {
    assert.equal(validateEmail("  a@b.co "), null);
});
test("validateEmail: rejects empty and malformed input", () => {
    assert.notEqual(validateEmail(""), null);
    assert.notEqual(validateEmail("a@b"), null);
    assert.notEqual(validateEmail("a b@c.com"), null);
});

test("validatePassword: enforces the minimum length boundary", () => {
    assert.notEqual(validatePassword("12345"), null);
    assert.equal(validatePassword("123456"), null);
    assert.notEqual(validatePassword(""), null);
});

test("validatePasswordConfirmation: must match", () => {
    assert.equal(validatePasswordConfirmation("abcdef", "abcdef"), null);
    assert.notEqual(validatePasswordConfirmation("abcdef", "abcdeg"), null);
    assert.notEqual(validatePasswordConfirmation("abcdef", ""), null);
});

test("sanitizeOtp: keeps digits only and caps at 6", () => {
    assert.equal(sanitizeOtp("12 34-56789"), "123456");
    assert.equal(sanitizeOtp("abc"), "");
});
test("isCompleteOtp: exactly six digits", () => {
    assert.equal(isCompleteOtp("123456"), true);
    assert.equal(isCompleteOtp("12345"), false);
    assert.equal(isCompleteOtp("1234567"), false);
    assert.equal(isCompleteOtp("12345a"), false);
});

test("friendlyAuthError: known codes get plain language", () => {
    assert.match(friendlyAuthError({ code: "invalid_credentials" }), /don't match/);
    assert.match(friendlyAuthError({ code: "email_not_confirmed" }), /Confirm your email/);
});
test("friendlyAuthError: legacy message-only shape still maps", () => {
    assert.match(friendlyAuthError({ message: "Invalid login credentials" }), /don't match/);
});
test("friendlyAuthError: unknown errors never leak raw text", () => {
    const text = friendlyAuthError({ code: "weird", message: "pg: relation x does not exist" });
    assert.doesNotMatch(text, /pg:/);
});

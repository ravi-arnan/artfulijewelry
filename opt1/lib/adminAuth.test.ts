import { test } from "node:test";
import assert from "node:assert/strict";
import {
  verifyAdminPassword,
  createAdminToken,
  verifyAdminToken,
  isAdminEmail,
} from "./adminToken";

test("isAdminEmail matches ADMIN_EMAILS case-insensitively and fails closed", () => {
  const original = process.env.ADMIN_EMAILS;

  try {
    delete process.env.ADMIN_EMAILS;
    assert.equal(isAdminEmail("info@artfulijewelry.id"), false);
    assert.equal(isAdminEmail(""), false);
    assert.equal(isAdminEmail(null), false);

    process.env.ADMIN_EMAILS = "Admin@ArtfuliJewelry.id, owner@example.com";
    assert.equal(isAdminEmail("admin@artfulijewelry.id"), true);
    assert.equal(isAdminEmail(" OWNER@EXAMPLE.COM "), true);
    assert.equal(isAdminEmail("customer@example.com"), false);
  } finally {
    if (original === undefined) delete process.env.ADMIN_EMAILS;
    else process.env.ADMIN_EMAILS = original;
  }
});

test("verifyAdminPassword matches target password and fails closed when unset", () => {
  const original = process.env.ADMIN_PASSWORD;

  try {
    delete process.env.ADMIN_PASSWORD;
    assert.equal(verifyAdminPassword("artfuli2026"), false);
    assert.equal(verifyAdminPassword("anything"), false);

    process.env.ADMIN_PASSWORD = "super-secret-password-123";
    assert.equal(verifyAdminPassword("super-secret-password-123"), true);
    assert.equal(verifyAdminPassword("wrong-password"), false);
    assert.equal(verifyAdminPassword(""), false);
    assert.equal(verifyAdminPassword(null as unknown as string), false);
  } finally {
    if (original === undefined) delete process.env.ADMIN_PASSWORD;
    else process.env.ADMIN_PASSWORD = original;
  }
});

test("createAdminToken and verifyAdminToken use separate ADMIN_SESSION_SECRET and fail closed", () => {
  const originalSecret = process.env.ADMIN_SESSION_SECRET;
  const originalPassword = process.env.ADMIN_PASSWORD;

  try {
    delete process.env.ADMIN_SESSION_SECRET;
    process.env.ADMIN_PASSWORD = "password-only-not-signing-key";
    assert.throws(() => createAdminToken());
    assert.equal(verifyAdminToken("1700000000000.deadbeef"), false);

    process.env.ADMIN_SESSION_SECRET = "separate-signing-secret-at-least-32-bytes";
    const now = 1700000000000;
    const token = createAdminToken(now);

    assert.ok(token.includes("."));
    assert.equal(verifyAdminToken(token, now), true);
    assert.equal(verifyAdminToken(token, now + 3600 * 1000), true);
    assert.equal(verifyAdminToken(token, now + 9 * 3600 * 1000), false);
  } finally {
    if (originalSecret === undefined) delete process.env.ADMIN_SESSION_SECRET;
    else process.env.ADMIN_SESSION_SECRET = originalSecret;
    if (originalPassword === undefined) delete process.env.ADMIN_PASSWORD;
    else process.env.ADMIN_PASSWORD = originalPassword;
  }
});

test("verifyAdminToken rejects tampered or malformed tokens", () => {
  const original = process.env.ADMIN_SESSION_SECRET;
  process.env.ADMIN_SESSION_SECRET = "test-token-signing-secret-123456";

  try {
    const now = 1700000000000;
    const token = createAdminToken(now);
    const [expiryStr, sig] = token.split(".");

    assert.equal(verifyAdminToken(`${Number(expiryStr) + 1000}.${sig}`, now), false);
    assert.equal(verifyAdminToken(`${expiryStr}.${sig.slice(0, -1)}a`, now), false);
    assert.equal(verifyAdminToken("not-a-token"), false);
    assert.equal(verifyAdminToken(""), false);
    assert.equal(verifyAdminToken(null), false);
    assert.equal(verifyAdminToken(undefined), false);
  } finally {
    if (original === undefined) delete process.env.ADMIN_SESSION_SECRET;
    else process.env.ADMIN_SESSION_SECRET = original;
  }
});

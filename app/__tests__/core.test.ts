import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  createVaultEnvelope,
  decryptEnvelope,
  exportDerivationPaths,
  normalizeDerivationPath,
  parseEnvelope,
  recoverPassword,
  serializeEnvelope,
  summarizeEnvelope,
} from "../core/recovery.ts";
import { DEFAULT_CONFIG, formatDerivationPath } from "../config.ts";

test("vault envelope round trips through JSON and verifies checksum", () => {
  const payload = Buffer.from("yoroi vault payload", "utf8");
  const envelope = createVaultEnvelope(payload, "correct horse", DEFAULT_CONFIG);
  const restored = parseEnvelope(serializeEnvelope(envelope));
  const decrypted = decryptEnvelope(restored, "correct horse", DEFAULT_CONFIG);
  assert.notEqual(decrypted, null);
  assert.deepEqual(decrypted, payload);
  assert.equal(decryptEnvelope(restored, "wrong horse", DEFAULT_CONFIG), null);
  const summary = summarizeEnvelope(restored, DEFAULT_CONFIG);
  assert.equal(summary.payloadBytes, payload.length);
});

test("password recovery finds the matching candidate and rejects others", () => {
  const payload = Buffer.from("restore me", "utf8");
  const envelope = createVaultEnvelope(payload, "alpha-beta", DEFAULT_CONFIG);
  const result = recoverPassword(envelope, ["gamma", "delta", "alpha-beta"], DEFAULT_CONFIG);
  assert.equal(result.matched, "alpha-beta");
  assert.equal(result.attempts, 3);
  assert.deepEqual(result.payload, payload);
  const missed = recoverPassword(envelope, ["gamma", "delta"], DEFAULT_CONFIG);
  assert.equal(missed.matched, null);
  assert.equal(missed.payload, null);
});

test("derivation path normalization and export produce stable fingerprints", () => {
  const normalized = normalizeDerivationPath("1852'/0'/0");
  assert.equal(normalized, "1852'/0'/0");
  assert.equal(formatDerivationPath("1852'", 1, 2, DEFAULT_CONFIG), "1852'/1'/2");
  const exported = exportDerivationPaths("1852'", [0, 1], [0], DEFAULT_CONFIG);
  assert.equal(exported.length, 2);
  const expected = createHash("sha256").update("1852'/0'/0").digest("hex").slice(0, DEFAULT_CONFIG.checksumLength);
  assert.equal(exported[0].fingerprint, expected);
  assert.throws(() => normalizeDerivationPath("not-a-path"));
});

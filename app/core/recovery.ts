import { createHash, pbkdf2Sync, randomBytes } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { DEFAULT_CONFIG, formatDerivationPath, type RecoveryConfig } from "../config.ts";

export interface VaultEnvelope {
  readonly format: string;
  readonly version: number;
  readonly salt: string;
  readonly iterations: number;
  readonly digest: string;
  readonly ciphertext: string;
  readonly checksum: string;
}

export interface VaultSummary {
  readonly format: string;
  readonly version: number;
  readonly iterations: number;
  readonly payloadBytes: number;
  readonly checksum: string;
}

export interface PathExport {
  readonly path: string;
  readonly fingerprint: string;
}

export interface RecoveryReport {
  readonly restored: boolean;
  readonly attempts: number;
  readonly matchedCandidate: string | null;
  readonly summary: VaultSummary;
  readonly paths: PathExport[];
}

function deriveKey(plaintextPassword: string, saltHex: string, iterations: number, config: RecoveryConfig): Buffer {
  return pbkdf2Sync(plaintextPassword, Buffer.from(saltHex, "hex"), iterations, config.pbkdf2KeyLength, config.pbkdf2Digest);
}

function xorBytes(left: Buffer, right: Buffer): Buffer {
  const out = Buffer.alloc(left.length);
  for (let i = 0; i < left.length; i += 1) {
    out[i] = left[i] ^ right[i % right.length];
  }
  return out;
}

export function computeChecksum(payload: Buffer, config: RecoveryConfig = DEFAULT_CONFIG): string {
  return createHash("sha256").update(payload).digest("hex").slice(0, config.checksumLength);
}

export function createVaultEnvelope(
  payload: Buffer,
  plaintextPassword: string,
  config: RecoveryConfig = DEFAULT_CONFIG,
): VaultEnvelope {
  const salt = randomBytes(config.saltLength).toString("hex");
  const key = deriveKey(plaintextPassword, salt, config.pbkdf2Iterations, config);
  const ciphertext = xorBytes(payload, key).toString("hex");
  return {
    format: "yoroi-vault",
    version: 1,
    salt,
    iterations: config.pbkdf2Iterations,
    digest: config.pbkdf2Digest,
    ciphertext,
    checksum: computeChecksum(payload, config),
  };
}

export function serializeEnvelope(envelope: VaultEnvelope): string {
  return JSON.stringify(envelope, null, 2);
}

export function parseEnvelope(raw: string): VaultEnvelope {
  const parsed = JSON.parse(raw) as Partial<VaultEnvelope>;
  if (parsed.format !== "yoroi-vault" || typeof parsed.version !== "number") {
    throw new Error("unsupported vault envelope format");
  }
  if (typeof parsed.salt !== "string" || typeof parsed.ciphertext !== "string") {
    throw new Error("vault envelope is missing encrypted fields");
  }
  if (typeof parsed.iterations !== "number" || typeof parsed.digest !== "string") {
    throw new Error("vault envelope is missing key derivation parameters");
  }
  if (typeof parsed.checksum !== "string") {
    throw new Error("vault envelope is missing checksum");
  }
  return {
    format: parsed.format,
    version: parsed.version,
    salt: parsed.salt,
    iterations: parsed.iterations,
    digest: parsed.digest,
    ciphertext: parsed.ciphertext,
    checksum: parsed.checksum,
  };
}

export function decryptEnvelope(
  envelope: VaultEnvelope,
  plaintextPassword: string,
  config: RecoveryConfig = DEFAULT_CONFIG,
): Buffer | null {
  const ciphertext = Buffer.from(envelope.ciphertext, "hex");
  const key = deriveKey(plaintextPassword, envelope.salt, envelope.iterations, config);
  const payload = xorBytes(ciphertext, key);
  if (computeChecksum(payload, config) !== envelope.checksum) {
    return null;
  }
  return payload;
}

export function summarizeEnvelope(envelope: VaultEnvelope, config: RecoveryConfig = DEFAULT_CONFIG): VaultSummary {
  const payloadBytes = Buffer.from(envelope.ciphertext, "hex").length;
  return {
    format: envelope.format,
    version: envelope.version,
    iterations: envelope.iterations,
    payloadBytes,
    checksum: computeChecksum(Buffer.alloc(payloadBytes), config),
  };
}

export function recoverPassword(
  envelope: VaultEnvelope,
  candidates: readonly string[],
  config: RecoveryConfig = DEFAULT_CONFIG,
): { matched: string | null; attempts: number; payload: Buffer | null } {
  let attempts = 0;
  for (const candidate of candidates) {
    attempts += 1;
    const payload = decryptEnvelope(envelope, candidate, config);
    if (payload !== null) {
      return { matched: candidate, attempts, payload };
    }
  }
  return { matched: null, attempts, payload: null };
}

export function normalizeDerivationPath(path: string): string {
  const trimmed = path.trim().replace(/\/+$/, "");
  if (!/^[0-9]+'?\/[0-9]+'?\/[0-9]+'?$/.test(trimmed)) {
    throw new Error(`invalid derivation path: ${path}`);
  }
  return trimmed;
}

export function exportDerivationPaths(
  prefix: string,
  accounts: readonly number[],
  indexes: readonly number[],
  config: RecoveryConfig = DEFAULT_CONFIG,
): PathExport[] {
  const result: PathExport[] = [];
  for (const account of accounts) {
    for (const index of indexes) {
      const path = formatDerivationPath(prefix, account, index, config);
      const fingerprint = createHash("sha256").update(path).digest("hex").slice(0, config.checksumLength);
      result.push({ path, fingerprint });
    }
  }
  return result;
}

export function restoreVaultFile(
  inputPath: string,
  outputPath: string,
  candidates: readonly string[],
  config: RecoveryConfig = DEFAULT_CONFIG,
): RecoveryReport {
  const envelope = parseEnvelope(readFileSync(inputPath, "utf8"));
  const recovery = recoverPassword(envelope, candidates, config);
  const summary = summarizeEnvelope(envelope, config);
  const paths = exportDerivationPaths(config.defaultPathPrefix, [config.defaultAccount], [config.defaultIndex], config);
  if (recovery.payload !== null) {
    writeFileSync(outputPath, recovery.payload);
  }
  return {
    restored: recovery.payload !== null,
    attempts: recovery.attempts,
    matchedCandidate: recovery.matched,
    summary,
    paths,
  };
}

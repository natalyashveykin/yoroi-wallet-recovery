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

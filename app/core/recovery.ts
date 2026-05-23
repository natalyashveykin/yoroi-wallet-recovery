import { createHash, pbkdf2Sync, randomBytes } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { DEFAULT_CONFIG, formatDerivationPath, type RecoveryConfig } from "../config.ts";

export interface VaultEnvelope {
  readonly format: string;
  readonly version: number;

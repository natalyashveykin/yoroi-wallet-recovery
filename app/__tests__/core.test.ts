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

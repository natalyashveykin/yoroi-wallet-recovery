import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  createVaultEnvelope,
  decryptEnvelope,
  exportDerivationPaths,

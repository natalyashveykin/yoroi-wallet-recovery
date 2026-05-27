import { parseArgs } from "node:util";
import { DEFAULT_CONFIG } from "./config.ts";
import {
  exportDerivationPaths,
  parseEnvelope,
  recoverPassword,
  restoreVaultFile,

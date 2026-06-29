import { parseArgs } from "node:util";
import { DEFAULT_CONFIG } from "./config.ts";
import {
  exportDerivationPaths,
  parseEnvelope,
  recoverPassword,
  restoreVaultFile,
  serializeEnvelope,
  summarizeEnvelope,
} from "./core/recovery.ts";

const HELP = [
  "yoroi-wallet-recovery: offline vault restore, password search and path export",
  "",

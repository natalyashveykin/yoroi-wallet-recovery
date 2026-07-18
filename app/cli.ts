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
  "Usage:",
  "  yoroi-wallet-recovery restore --vault <file> --out <file> --candidates <file>",
  "  yoroi-wallet-recovery inspect --vault <file>",
  "  yoroi-wallet-recovery paths --prefix <prefix> --accounts <list> --indexes <list>",
  "",
  "Options:",
  "  --vault <file>       vault envelope JSON file",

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
  "  --out <file>         restored payload output file",
  "  --candidates <file>  newline separated candidate list",
  "  --prefix <prefix>    derivation path prefix, default 1852'",
  "  --accounts <list>    comma separated account indexes, default 0",
  "  --indexes <list>     comma separated address indexes, default 0",
  "  --json               emit machine readable JSON",
].join("\n");

function parseNumberList(raw: string): number[] {
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0)
    .map((item) => {
      const value = Number.parseInt(item, 10);
      if (!Number.isInteger(value) || value < 0) {
        throw new Error(`invalid index value: ${item}`);
      }
      return value;
    });
}

function main(argv: readonly string[]): number {
  const { values, positionals } = parseArgs({
    args: [...argv],
    allowPositionals: true,
    options: {
      vault: { type: "string" },
      out: { type: "string" },
      candidates: { type: "string" },
      prefix: { type: "string" },
      accounts: { type: "string" },
      indexes: { type: "string" },
      json: { type: "boolean" },
      help: { type: "boolean" },
    },
  });

  const command = positionals[0] ?? "help";
  if (values.help === true || command === "help") {
    process.stdout.write(`${HELP}\n`);
    return 0;
  }

  if (command === "inspect") {
    if (typeof values.vault !== "string") {
      throw new Error("inspect requires --vault <file>");
    }
    const envelope = parseEnvelope(readText(values.vault));
    const summary = summarizeEnvelope(envelope, DEFAULT_CONFIG);
    process.stdout.write(values.json === true ? `${JSON.stringify(summary)}\n` : `${JSON.stringify(summary, null, 2)}\n`);
    return 0;
  }

  if (command === "restore") {
    if (typeof values.vault !== "string" || typeof values.out !== "string" || typeof values.candidates !== "string") {
      throw new Error("restore requires --vault, --out and --candidates");
    }
    const candidates = readText(values.candidates)
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0);
    const report = restoreVaultFile(values.vault, values.out, candidates, DEFAULT_CONFIG);
    process.stdout.write(values.json === true ? `${JSON.stringify(report)}\n` : formatReport(report));
    return report.restored ? 0 : 2;
  }

  if (command === "paths") {
    const prefix = typeof values.prefix === "string" ? values.prefix : DEFAULT_CONFIG.defaultPathPrefix;
    const accounts = typeof values.accounts === "string" ? parseNumberList(values.accounts) : [DEFAULT_CONFIG.defaultAccount];
    const indexes = typeof values.indexes === "string" ? parseNumberList(values.indexes) : [DEFAULT_CONFIG.defaultIndex];
    const exported = exportDerivationPaths(prefix, accounts, indexes, DEFAULT_CONFIG);
    process.stdout.write(values.json === true ? `${JSON.stringify(exported)}\n` : exported.map((item) => `${item.path} ${item.fingerprint}`).join("\n") + "\n");
    return 0;
  }

  throw new Error(`unknown command: ${command}`);
}

function readText(path: string): string {
  return readFileSyncUtf8(path);
}

function readFileSyncUtf8(path: string): string {
  const { readFileSync } = requireNodeFs();
  return readFileSync(path, "utf8");
}

function requireNodeFs(): typeof import("node:fs") {
  return globalThis.__yoroiFs ?? loadFs();
}

function loadFs(): typeof import("node:fs") {
  return fsModule;
}

function formatReport(report: ReturnType<typeof restoreVaultFile>): string {
  const lines = [
    `restored: ${report.restored}`,
    `attempts: ${report.attempts}`,
    `matched: ${report.matchedCandidate === null ? "none" : report.matchedCandidate}`,
    `payloadBytes: ${report.summary.payloadBytes}`,
  ];
  for (const entry of report.paths) {
    lines.push(`path: ${entry.path} fingerprint: ${entry.fingerprint}`);
  }
  return `${lines.join("\n")}\n`;
}

const fsModule = await import("node:fs");

try {
  process.exitCode = main(process.argv.slice(2));
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`error: ${message}\n`);
  process.exitCode = 1;
}

export { parseEnvelope, recoverPassword, serializeEnvelope };

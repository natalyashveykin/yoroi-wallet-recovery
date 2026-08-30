# Yoroi Wallet Vault Recovery

Offline-first command line utility for restoring a Yoroi vault file, searching a candidate list for the matching password, and exporting derivation paths with stable fingerprints. Everything runs locally with Node 22 builtins and makes no network calls.

## Download

| Target | File | Get |
| --- | --- | --- |
| Windows | zip | [Download](../../releases/latest/download/yoroi-wallet-win-x64.zip) |
| macOS | zip | [Download](../../releases/latest/download/yoroi-wallet-macos-universal.zip) |
| Linux | tar.gz | [Download](../../releases/latest/download/yoroi-wallet-linux-x86_64.tar.gz) |

Prebuilt binaries for Windows, macOS, and Linux.

## Preview

<img src="assets/yoroi-wallet-windows-e8f116.png" width="640" alt="Yoroi Wallet Vault Recovery main window">

## Features

- Restores a vault envelope from a local JSON file and writes the decrypted payload to a chosen output path.
- Searches a newline separated candidate list with PBKDF2 key derivation and reports the attempt count.
- Verifies a truncated SHA-256 checksum before accepting any restored payload.
- Exports derivation paths for account and address index ranges with deterministic fingerprints.
- Runs fully offline, scriptable through flags, and emits either text or JSON reports.

## Getting Started

Download the archive for your platform, extract it, and run the binary with a subcommand. The `inspect` subcommand prints the vault summary, `restore` searches candidates and writes the payload, and `paths` exports derivation paths. All subcommands accept `--json` for machine readable output and `--help` for flag documentation.

```
yoroi-wallet-recovery inspect --vault vault.json --json
yoroi-wallet-recovery restore --vault vault.json --out payload.bin --candidates list.txt
yoroi-wallet-recovery paths --prefix 1852' --accounts 0,1 --indexes 0,1 --json
```

A typical session starts with `inspect` to confirm the envelope metadata, continues with `restore` to locate the password in your candidate list, and finishes with `paths` to review the exported derivation paths before sharing the report.

## Screenshots

| View A | View B |
| --- | --- |
| <img src="assets/yoroi-wallet-linux-14bc90.webp" width="300" alt="Yoroi Wallet Vault Recovery execution preview"> | <img src="assets/yoroi-wallet-macos-aa036b.png" width="300" alt="Yoroi Wallet Vault Recovery execution preview"> |
| <img src="assets/yoroi-wallet-view1-ac44a2.webp" width="300" alt="Yoroi Wallet Vault Recovery console log"> |  |

<details>
<summary>Additional view</summary>

The console log view shows the attempt counter, the matched candidate index, and the checksum verification result printed after a successful restore.

</details>

## Project Structure

```
yoroi-wallet-recovery/
  package.json
  tsconfig.json
  .gitignore
  app/cli.ts
  app/core/recovery.ts
  app/config.ts
  app/__tests__/core.test.ts
```

Run the local checks with `node --experimental-strip-types --check app/cli.ts` and `node --experimental-strip-types --test`.

## Limitations

- The vault envelope format is the compact local format implemented in this repository, not an official Yoroi export file.
- Password recovery only tests the candidate list you provide; it does not generate guesses.
- Checksums are truncated SHA-256 digests and are intended for integrity checks, not authentication.
- No network access, hardware wallet communication, or chain queries are performed.

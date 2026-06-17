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

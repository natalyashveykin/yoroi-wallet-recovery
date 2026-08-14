export interface RecoveryConfig {
  readonly defaultPathPrefix: string;
  readonly defaultAccount: number;
  readonly defaultIndex: number;
  readonly checksumLength: number;
  readonly pbkdf2Iterations: number;
  readonly pbkdf2KeyLength: number;
  readonly pbkdf2Digest: string;
  readonly saltLength: number;
}

export const DEFAULT_CONFIG: RecoveryConfig = {
  defaultPathPrefix: "1852'",
  defaultAccount: 0,
  defaultIndex: 0,
  checksumLength: 16,
  pbkdf2Iterations: 4096,
  pbkdf2KeyLength: 32,
  pbkdf2Digest: "sha256",
  saltLength: 16,
};

export function formatDerivationPath(
  prefix: string,
  account: number,
  index: number,
  config: RecoveryConfig = DEFAULT_CONFIG,
): string {
  const normalizedPrefix = prefix.replace(/\/+$/, "");
  return `${normalizedPrefix}/${account}'/${index}`;
}

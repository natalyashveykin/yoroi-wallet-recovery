export interface RecoveryConfig {
  readonly defaultPathPrefix: string;
  readonly defaultAccount: number;
  readonly defaultIndex: number;
  readonly checksumLength: number;
  readonly pbkdf2Iterations: number;
  readonly pbkdf2KeyLength: number;
  readonly pbkdf2Digest: string;

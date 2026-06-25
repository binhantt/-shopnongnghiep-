export class RefreshSessionCommand {
  constructor(
    readonly refreshToken: string,
    readonly fingerprint: string,
  ) {}
}

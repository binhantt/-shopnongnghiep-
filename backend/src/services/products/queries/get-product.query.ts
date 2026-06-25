export class GetProductQuery {
  constructor(
    readonly id: string,
    readonly include: string[],
  ) {}
}

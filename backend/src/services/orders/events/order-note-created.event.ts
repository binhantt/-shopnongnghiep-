export class OrderNoteCreatedEvent {
  constructor(
    readonly orderId: string,
    readonly type: string,
  ) {}
}

export const KafkaTopics = {
  outboxEvents: 'shopnongnghiep.outbox.events',
  products: 'shopnongnghiep.products',
  orders: 'shopnongnghiep.orders',
  pay: 'shopnongnghiep.pay',
  users: 'shopnongnghiep.users',
} as const;

export type KafkaTopicName = (typeof KafkaTopics)[keyof typeof KafkaTopics];

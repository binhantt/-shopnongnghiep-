import { getEnv } from '../../../shared/env';

export interface KafkaConfig {
  brokers: string[];
  clientId: string;
}

export function getKafkaConfig(): KafkaConfig {
  return {
    brokers: getEnv('KAFKA_BROKERS', 'localhost:9092')
      .split(',')
      .map((broker) => broker.trim())
      .filter(Boolean),
    clientId: getEnv('KAFKA_CLIENT_ID', 'shopnongnghiep-api'),
  };
}

export type AbacAction = 'create' | 'read' | 'update' | 'delete' | 'search';

export interface AbacSubject {
  userId: string;
  roleCodes: string[];
  attributes: Record<string, unknown>;
}

export interface AbacRequest {
  action: AbacAction;
  resource: string;
  context?: Record<string, unknown>;
}

export interface AbacPolicy {
  id: string;
  effect: 'allow' | 'deny';
  action: AbacAction | '*';
  resource: string;
  condition: Record<string, unknown>;
}

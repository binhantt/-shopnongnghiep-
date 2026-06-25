export interface RoleEntity {
  id: string;
  code: string;
  name: string;
  attributes: Record<string, unknown>;
  createdAt: Date;
}

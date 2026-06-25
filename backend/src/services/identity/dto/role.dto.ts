export interface CreateRoleDto {
  code: string;
  name: string;
  inheritsRoleCode?: string;
  policyIds?: string[];
}

export interface UpdateUserRolesDto {
  roleIds: string[];
}

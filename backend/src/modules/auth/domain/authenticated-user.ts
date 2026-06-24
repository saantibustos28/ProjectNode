export interface AuthenticatedUser {
  id: string;
  tenantId: string;
  roleId: string;
  roleCode: string;
  email: string;
}

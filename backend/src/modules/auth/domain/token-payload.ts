export interface AccessTokenPayload {
  sub: string;
  tenantId: string;
  roleId: string;
  roleCode: string;
  email: string;
}

export interface RefreshTokenPayload {
  sub: string;
  tokenId: string;
}

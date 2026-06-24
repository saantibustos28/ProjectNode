export interface AuthUserResponseDto {
  id: string;
  tenantId: string;
  role: {
    id: string;
    code: string;
    name: string;
  };
  firstName: string;
  lastName: string;
  email: string;
  status: string;
}

export interface AuthResponseDto {
  accessToken: string;
  refreshToken: string;
  user: AuthUserResponseDto;
}

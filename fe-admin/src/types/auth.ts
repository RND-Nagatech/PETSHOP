export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: {
    access: string;
    refresh: string;
  };
}

export interface AuthUser {
  id: string;
  fullName: string;
  username: string;
  email: string;
  roles: string[];
  permissions?: Record<string, boolean>;
}

export type LoginRequest = {
  username: string;
  password: string;
  captchaId?: string;
  captchaCode?: string;
  tenantId?: number;
  remember?: boolean;
};

export type LoginResponse = {
  accessToken: string;
  refreshToken?: string;
  tokenType?: string;
  expiresIn?: number;
};

export type CaptchaInfo = {
  captchaId: string;
  captchaBase64: string;
};

export type CurrentUser = {
  userId?: string | number;
  username?: string;
  displayName?: string;
  nickname?: string;
  roles?: string[];
  perms?: string[];
  permissions?: string[];
};

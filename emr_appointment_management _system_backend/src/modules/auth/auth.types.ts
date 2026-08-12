export interface RegisterDTO {
  email: string;
  password?: string;
  name: string;
  role?: 'superadmin' | 'receptionist' | 'doctor';
}

export interface LoginDTO {
  email: string;
  password: string;
}

export interface RefreshTokenDTO {
  refreshToken: string;
}

export interface AuthResponseDTO {
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
    createdAt: string;
  };
  accessToken: string;
  refreshToken: string;
}

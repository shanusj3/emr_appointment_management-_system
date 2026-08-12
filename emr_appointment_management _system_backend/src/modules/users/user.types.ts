export interface CreateUserDTO {
  email: string;
  password: string;
  name: string;
  role: 'receptionist' | 'doctor';
  phone?: string;
  doctorId?: string;
}

export interface UpdateUserDTO {
  name?: string;
  role?: 'receptionist' | 'doctor';
  phone?: string;
  password?: string;
  doctorId?: string;
}

export interface UserResponseDTO {
  _id: string;
  email: string;
  name: string;
  role: 'superadmin' | 'receptionist' | 'doctor';
  phone?: string;
  createdAt: string;
  updatedAt: string;
}

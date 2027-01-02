export type Rol = 'ADMIN' | 'RECEPCIONISTA' | 'LIMPIEZA';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  id: number;
  nombres: string;
  apellidos: string;
  username: string;
  rol: Rol;
  mensaje: string;
  token: string;
}

export interface RestablecerPasswordRequest {
  tipoDocumento: string;
  numeroDocumento: string;
  fechaNacimiento: string; // Formato 'YYYY-MM-DD'
  email: string;
  nuevaPassword: string;
}

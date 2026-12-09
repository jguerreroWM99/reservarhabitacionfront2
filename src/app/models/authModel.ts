export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  id: number;
  nombres: string;
  apellidos: string;
  username: string;
  rol: string;
  mensaje: string;
}

export interface RestablecerPasswordRequest {
  tipoDocumento: string;
  numeroDocumento: string;
  fechaNacimiento: string; // Formato 'YYYY-MM-DD'
  email: string;
  nuevaPassword: string;
}

export interface UsuarioRequest {
  tipoDocumento: string;
  numeroDocumento: string;
  nombres: string;
  apellidos: string;
  fechaNacimiento: string;
  email: string;
  username?: string; // Solo al crear
  password?: string | null;
  rol: string; // 'ADMIN' | 'RECEPCIONISTA'
}

export interface UsuarioResponse {
  id: number;
  tipoDocumento: string;
  numeroDocumento: string;
  nombres: string;
  apellidos: string;
  fechaNacimiento: string;
  email: string;
  username: string;
  rol: string;
  activo: boolean;
}

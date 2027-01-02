export interface Notificacion {
  id: number;
  // 'HABITACION_POR_LIMPIAR' | 'HABITACION_DISPONIBLE' | 'TIEMPO_POR_TERMINAR' | 'TIEMPO_TERMINADO'
  tipo: string;
  mensaje: string;
  fechaCreacion: string;
}

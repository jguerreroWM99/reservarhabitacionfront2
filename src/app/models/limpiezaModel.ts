export interface LimpiezaPendiente {
  habitacionId: number;
  numeroHabitacion: string;
  tipoHabitacion: string;
  asignadoA: string | null;
  fechaInicio: string | null;
}

export interface LimpiezaHistorial {
  id: number;
  numeroHabitacion: string;
  asignadoA: string | null;
  finalizadoPor: string | null;
  estado: string; // 'EN_PROCESO' | 'TERMINADA' | 'INTERRUMPIDA'
  fechaInicio: string | null;
  fechaFin: string | null;
}

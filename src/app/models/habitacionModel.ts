export interface HabitacionRequest {
  numero: string;
  tipo: string;
  precioBloqueHoras: number;
  horasBase: number;
  precioHoraAdicional: number;
  precioNoche: number;
  estado?: string;
}

export interface HabitacionResponse {
  id: number;
  numero: string;
  tipo: string;
  precioBloqueHoras: number;
  horasBase: number;
  precioHoraAdicional: number;
  precioNoche: number;
  estado: string; // 'DISPONIBLE' | 'OCUPADA' | 'LIMPIEZA'
}

export interface ConteoEstados {
  todas: number;
  disponibles: number;
  ocupadas: number;
  limpieza: number;
  mantenimiento: number;
}

import { ClienteRequest, ClienteResponse } from './clienteModel';

export interface ReservaRequest {
  habitacionId: number;
  clienteTitular: ClienteRequest;
  acompanantes: ClienteRequest[];
  modalidad: string; // 'POR_HORAS' | 'POR_NOCHE'
  cantidadTiempo: number;
  metodoPago: string; // 'EFECTIVO' | 'YAPE' | 'PLIN' | 'TARJETA'
}

export interface ReservaResponse {
  id: number;
  numeroHabitacion: string;
  tipoHabitacion: string;
  nombreRecepcionista: string;
  clienteTitular: ClienteResponse;
  acompanantes: ClienteResponse[];
  modalidad: string;
  cantidadTiempo: number;
  fechaHoraEntrada: string;
  fechaHoraSalidaProgramada: string;
  fechaHoraSalidaReal?: string | null;
  montoBase: number;
  montoExtra: number;
  totalPagar: number;
  metodoPago: string;
  estado: string; // 'EN_CURSO' | 'FINALIZADA' | 'CANCELADA'
}

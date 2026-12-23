import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { HabitacionRequest, HabitacionResponse } from '../../models/habitacionModel';
import { PageResponse } from '../../models/pagemodel';

@Injectable({
  providedIn: 'root'
})
export class HabitacionService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/habitaciones`;

  listarTodas(): Observable<HabitacionResponse[]> {
    return this.http.get<HabitacionResponse[]>(this.apiUrl);
  }

  listarPaginado(page: number, size: number, estado?: string): Observable<PageResponse<HabitacionResponse>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (estado && estado !== 'TODAS') {
      params = params.set('estado', estado);
    }

    return this.http.get<PageResponse<HabitacionResponse>>(`${this.apiUrl}/paginado`, { params });
  }

  listarPorEstado(estado: string): Observable<HabitacionResponse[]> {
    return this.http.get<HabitacionResponse[]>(`${this.apiUrl}/estado/${estado}`);
  }

  crear(request: HabitacionRequest): Observable<HabitacionResponse> {
    return this.http.post<HabitacionResponse>(this.apiUrl, request);
  }

  actualizar(id: number, request: HabitacionRequest): Observable<HabitacionResponse> {
    return this.http.put<HabitacionResponse>(`${this.apiUrl}/${id}`, request);
  }

  cambiarEstado(id: number, estado: string): Observable<HabitacionResponse> {
    const params = new HttpParams().set('estado', estado);
    return this.http.patch<HabitacionResponse>(`${this.apiUrl}/${id}/estado`, {}, { params });
  }
  obtenerConteoEstados(): Observable<{ todas: number; disponibles: number; ocupadas: number; limpieza: number }> {
  return this.http.get<{ todas: number; disponibles: number; ocupadas: number; limpieza: number }>(
    `${this.apiUrl}/conteo-estados`
  );
}
}

import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { HabitacionRequest, HabitacionResponse } from '../../models/habitacionModel';

@Injectable({
  providedIn: 'root'
})
export class HabitacionService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/habitaciones`;

  listarTodas(): Observable<HabitacionResponse[]> {
    return this.http.get<HabitacionResponse[]>(this.apiUrl);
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
}

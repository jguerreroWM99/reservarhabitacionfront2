import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LimpiezaHistorial, LimpiezaPendiente } from '../../models/limpiezaModel';
import { PageResponse } from '../../models/pagemodel';

@Injectable({
  providedIn: 'root'
})
export class LimpiezaService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/limpiezas`;

  listarPendientes(): Observable<LimpiezaPendiente[]> {
    return this.http.get<LimpiezaPendiente[]>(`${this.apiUrl}/pendientes`);
  }

  tomar(habitacionId: number): Observable<unknown> {
    return this.http.patch(`${this.apiUrl}/habitaciones/${habitacionId}/tomar`, {});
  }

  terminar(habitacionId: number): Observable<unknown> {
    return this.http.patch(`${this.apiUrl}/habitaciones/${habitacionId}/terminar`, {});
  }

  listarHistorial(page: number, size: number): Observable<PageResponse<LimpiezaHistorial>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    return this.http.get<PageResponse<LimpiezaHistorial>>(`${this.apiUrl}/historial`, { params });
  }
}

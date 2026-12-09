import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ReservaRequest, ReservaResponse } from '../../models/reservaModel';

@Injectable({
  providedIn: 'root'
})
export class ReservaService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/reservas`;

  listarTodas(): Observable<ReservaResponse[]> {
    return this.http.get<ReservaResponse[]>(this.apiUrl);
  }

  listarEnCurso(): Observable<ReservaResponse[]> {
    return this.http.get<ReservaResponse[]>(`${this.apiUrl}/en-curso`);
  }

  registrarIngreso(request: ReservaRequest): Observable<ReservaResponse> {
    return this.http.post<ReservaResponse>(`${this.apiUrl}/ingreso`, request);
  }

  finalizarEstadia(id: number, montoExtraManual?: number): Observable<ReservaResponse> {
    let params = new HttpParams();
    if (montoExtraManual !== undefined && montoExtraManual !== null) {
      params = params.set('montoExtraManual', montoExtraManual.toString());
    }
    return this.http.patch<ReservaResponse>(`${this.apiUrl}/${id}/finalizar`, {}, { params });
  }
}

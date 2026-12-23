import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ReservaRequest, ReservaResponse } from '../../models/reservaModel';
import { PageResponse } from '../../models/pagemodel';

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

  listarPaginado(
    page: number,
    size: number,
    estado?: string,
    buscar?: string
  ): Observable<PageResponse<ReservaResponse>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (estado && estado !== 'TODAS') {
      params = params.set('estado', estado);
    }

    if (buscar && buscar.trim().length > 0) {
      params = params.set('buscar', buscar.trim());
    }

    return this.http.get<PageResponse<ReservaResponse>>(`${this.apiUrl}/paginado`, { params });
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

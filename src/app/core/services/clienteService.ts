import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ClienteResponse } from '../../models/clienteModel';
import { PageResponse } from '../../models/pagemodel';

@Injectable({
  providedIn: 'root'
})
export class ClienteService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/clientes`;

  listarTodos(): Observable<ClienteResponse[]> {
    return this.http.get<ClienteResponse[]>(this.apiUrl);
  }

  listarPaginado(
    page: number,
    size: number,
    buscar?: string
  ): Observable<PageResponse<ClienteResponse>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (buscar && buscar.trim().length > 0) {
      params = params.set('buscar', buscar.trim());
    }

    return this.http.get<PageResponse<ClienteResponse>>(`${this.apiUrl}/paginado`, { params });
  }

  buscarPorDocumento(numeroDocumento: string): Observable<ClienteResponse> {
    return this.http.get<ClienteResponse>(`${this.apiUrl}/documento/${numeroDocumento}`);
  }
}

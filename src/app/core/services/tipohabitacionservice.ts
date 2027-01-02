import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { TipoHabitacionModel } from '../../models/tipohabitacionmodel';

@Injectable({ providedIn: 'root' })
export class TipoHabitacionService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/tipos-habitacion`;

  listarActivos(): Observable<TipoHabitacionModel[]> {
    return this.http.get<TipoHabitacionModel[]>(this.apiUrl);
  }

  crear(nombre: string): Observable<TipoHabitacionModel> {
       return this.http.post<TipoHabitacionModel>(this.apiUrl, { nombre, activo: true });
  }

  actualizar(id: number, nombre: string, activo = true): Observable<TipoHabitacionModel> {
    return this.http.put<TipoHabitacionModel>(`${this.apiUrl}/${id}`, { nombre, activo });
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}

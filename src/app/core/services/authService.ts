import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoginRequest, LoginResponse, RestablecerPasswordRequest } from '../../models/authModel';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/auth`;
  private readonly STORAGE_KEY = 'hotel_usuario';

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, request).pipe(
      tap(response => {
        sessionStorage.setItem(this.STORAGE_KEY, JSON.stringify(response));
      })
    );
  }

  restablecerPassword(request: RestablecerPasswordRequest): Observable<{ mensaje: string }> {
    return this.http.post<{ mensaje: string }>(`${this.apiUrl}/restablecer-password`, request);
  }

  obtenerUsuarioActual(): LoginResponse | null {
    const data = sessionStorage.getItem(this.STORAGE_KEY);
    return data ? JSON.parse(data) : null;
  }

  obtenerRol(): string {
    return this.obtenerUsuarioActual()?.rol || '';
  }

  estaAutenticado(): boolean {
    return this.obtenerUsuarioActual() !== null;
  }

  esAdmin(): boolean {
    return this.obtenerRol() === 'ADMIN';
  }

  cerrarSesion(): void {
    sessionStorage.removeItem(this.STORAGE_KEY);
  }
}

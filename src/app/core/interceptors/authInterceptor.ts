import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { EMPTY, catchError, throwError } from 'rxjs';
import Swal from 'sweetalert2';
import { environment } from '../../../environments/environment';
import { AuthService } from '../services/authService';

const RUTAS_PUBLICAS = [
  `${environment.apiUrl}/auth/login`,
  `${environment.apiUrl}/auth/restablecer-password`
];

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // El token solo se envía a nuestra API y nunca a las rutas públicas
  if (!req.url.startsWith(environment.apiUrl) || RUTAS_PUBLICAS.includes(req.url)) {
    return next(req);
  }

  const authService = inject(AuthService);
  const router = inject(Router);
  const token = authService.obtenerToken();

  const peticion = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(peticion).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401) {
        // Si fallan varias peticiones a la vez, solo la primera cierra la sesión y avisa
        if (token && authService.obtenerToken() === token) {
          authService.cerrarSesion();
          router.navigate(['/login']);
          Swal.fire({
            icon: 'warning',
            title: 'Sesión finalizada',
            text: err.error?.mensaje || 'Tu sesión venció. Vuelve a iniciar sesión.'
          });
        }
        return EMPTY;
      }

      if (err.status === 403) {
        Swal.fire({
          icon: 'error',
          title: 'Sin permiso',
          text: err.error?.mensaje || 'No tienes permiso para realizar esta acción.'
        });
      }

      return throwError(() => err);
    })
  );
};

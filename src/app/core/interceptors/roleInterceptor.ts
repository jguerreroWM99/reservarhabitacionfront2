import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/authService';

export const roleInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const rol = authService.obtenerRol();

  if (rol) {
    const reqConRol = req.clone({
      setHeaders: {
        'X-Rol': rol
      }
    });
    return next(reqConRol);
  }

  return next(req);
};

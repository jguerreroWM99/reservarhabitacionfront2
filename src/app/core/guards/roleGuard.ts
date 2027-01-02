import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import Swal from 'sweetalert2';
import { AuthService } from '../services/authService';
import { Rol } from '../../models/authModel';

export const roleGuard = (...rolesPermitidos: Rol[]): CanActivateFn => () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.tieneRol(...rolesPermitidos)) {
    return true;
  }

  Swal.fire({
    icon: 'error',
    title: 'Acceso restringido',
    text: 'No tienes permiso para entrar a esta sección.'
  });

  return router.createUrlTree([authService.rutaInicio()]);
};

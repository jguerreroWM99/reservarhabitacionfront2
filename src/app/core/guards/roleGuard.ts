import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import Swal from 'sweetalert2';
import { AuthService } from '../services/authService';

export const roleGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.esAdmin()) {
    return true;
  }

  Swal.fire({
    icon: 'error',
    title: 'Acceso restringido',
    text: 'Esta sección es exclusiva para administradores.'
  });

  router.navigate(['/panel-habitaciones']);
  return false;
};

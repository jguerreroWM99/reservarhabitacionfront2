import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { authGuard } from './core/guards/authGuard';
import { roleGuard } from './core/guards/roleGuard';
import { AuthService } from './core/services/authService';
import { LoginComponent } from './features/auth/login/loginComponent';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: 'restablecer-password',
    loadComponent: () =>
      import('./features/auth/restablecerPassword/restablecerPasswordComponent')
        .then(m => m.RestablecerPasswordComponent)
  },
  {
    path: '',
    loadComponent: () =>
      import('./layout/mainLayout/mainLayoutComponent').then(m => m.MainLayoutComponent),
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: () => inject(AuthService).rutaInicio(), pathMatch: 'full' },
      {
        path: 'panel-habitaciones',
        loadComponent: () =>
          import('./features/dashboard/panelHabitaciones/panelHabitacionesComponent')
            .then(m => m.PanelHabitacionesComponent),
        canActivate: [roleGuard('ADMIN', 'RECEPCIONISTA')]
      },
      {
        path: 'reservas/nueva',
        loadComponent: () =>
          import('./features/reservas/nuevaReserva/nuevaReservaComponent')
            .then(m => m.NuevaReservaComponent),
        canActivate: [roleGuard('ADMIN', 'RECEPCIONISTA')]
      },
      {
        path: 'reservas/lista',
        loadComponent: () =>
          import('./features/reservas/listaReservas/listaReservasComponent')
            .then(m => m.ListaReservasComponent),
        canActivate: [roleGuard('ADMIN', 'RECEPCIONISTA')]
      },
      {
        path: 'clientes',
        loadComponent: () =>
          import('./features/clientes/listaClientes/listaClientesComponent')
            .then(m => m.ListaClientesComponent),
        canActivate: [roleGuard('ADMIN', 'RECEPCIONISTA')]
      },
      {
        path: 'limpieza',
        loadComponent: () =>
          import('./features/limpieza/panelLimpieza/panelLimpiezaComponent')
            .then(m => m.PanelLimpiezaComponent),
        canActivate: [roleGuard('ADMIN', 'RECEPCIONISTA', 'LIMPIEZA')]
      },
      {
        path: 'limpieza/historial',
        loadComponent: () =>
          import('./features/limpieza/historialLimpieza/historialLimpiezaComponent')
            .then(m => m.HistorialLimpiezaComponent),
        canActivate: [roleGuard('ADMIN')]
      },
      {
        path: 'habitaciones/gestion',
        loadComponent: () =>
          import('./features/habitaciones/gestionHabitaciones/gestionHabitacionesComponent')
            .then(m => m.GestionHabitacionesComponent),
        canActivate: [roleGuard('ADMIN')]
      },
      {
        path: 'usuarios/gestion',
        loadComponent: () =>
          import('./features/usuarios/gestionUsuarios/gestionUsuariosComponent')
            .then(m => m.GestionUsuariosComponent),
        canActivate: [roleGuard('ADMIN')]
      }
    ]
  },
  { path: '**', redirectTo: 'login' }
];

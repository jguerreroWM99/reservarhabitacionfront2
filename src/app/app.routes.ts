import { Routes } from '@angular/router';
import { authGuard } from './core/guards/authGuard';
import { roleGuard } from './core/guards/roleGuard';
import { MainLayoutComponent } from './layout/mainLayout/mainLayoutComponent';
import { LoginComponent } from './features/auth/login/loginComponent';
import { RestablecerPasswordComponent } from './features/auth/restablecerPassword/restablecerPasswordComponent';
import { PanelHabitacionesComponent } from './features/dashboard/panelHabitaciones/panelHabitacionesComponent';
import { NuevaReservaComponent } from './features/reservas/nuevaReserva/nuevaReservaComponent';
import { ListaReservasComponent } from './features/reservas/listaReservas/listaReservasComponent';
import { GestionHabitacionesComponent } from './features/habitaciones/gestionHabitaciones/gestionHabitacionesComponent';
import { ListaClientesComponent } from './features/clientes/listaClientes/listaClientesComponent';
import { GestionUsuariosComponent } from './features/usuarios/gestionUsuarios/gestionUsuariosComponent';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'restablecer-password', component: RestablecerPasswordComponent },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'panel-habitaciones', pathMatch: 'full' },
      { path: 'panel-habitaciones', component: PanelHabitacionesComponent },
      { path: 'reservas/nueva', component: NuevaReservaComponent },
      { path: 'reservas/lista', component: ListaReservasComponent },
      { path: 'clientes', component: ListaClientesComponent },
      {
        path: 'habitaciones/gestion',
        component: GestionHabitacionesComponent,
        canActivate: [roleGuard]
      },
      {
        path: 'usuarios/gestion',
        component: GestionUsuariosComponent,
        canActivate: [roleGuard]
      }
    ]
  },
  { path: '**', redirectTo: 'login' }
];

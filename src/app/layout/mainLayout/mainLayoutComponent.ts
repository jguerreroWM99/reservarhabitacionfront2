import { OnDestroy, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from '../../core/services/authService';
import { LoginResponse } from '../../models/authModel';
import { CampanaNotificacionesComponent } from '../campanaNotificaciones/campanaNotificacionesComponent';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatSidenavModule,
    MatToolbarModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatDividerModule,
    CampanaNotificacionesComponent
  ],
  templateUrl: './mainLayoutComponent.html',
  styleUrl: './mainLayoutComponent.css'
})
export class MainLayoutComponent implements OnInit, OnDestroy  {
  private authService = inject(AuthService);
  private router = inject(Router);

  usuario: LoginResponse | null = null;
  colapsado = window.innerWidth <= 768;
  modoOscuro = false;

  ngOnInit(): void {
    this.usuario = this.authService.obtenerUsuarioActual();

    const temaGuardado = localStorage.getItem('tema');
    if (temaGuardado === 'oscuro') {
      this.modoOscuro = true;
      document.body.classList.add('dark-theme');
    }
  }
  ngOnDestroy(): void {
    document.body.classList.remove('dark-theme');
    localStorage.removeItem('tema');
  }

  toggleSidebar(): void {
    this.colapsado = !this.colapsado;
  }

  alternarModoOscuro(): void {
    this.modoOscuro = !this.modoOscuro;
    if (this.modoOscuro) {
      document.body.classList.add('dark-theme');
      localStorage.setItem('tema', 'oscuro');
    } else {
      document.body.classList.remove('dark-theme');
      localStorage.setItem('tema', 'claro');
    }
  }

  get esRecepcion(): boolean {
    return this.authService.tieneRol('ADMIN', 'RECEPCIONISTA');
  }

  get esAdmin(): boolean {
    return this.authService.esAdmin();
  }

  cerrarSesion(): void {
    this.authService.cerrarSesion();
    this.router.navigate(['/login']);
  }
}

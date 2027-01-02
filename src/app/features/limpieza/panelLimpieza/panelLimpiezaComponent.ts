import { ChangeDetectorRef, Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NotificacionService } from '../../../core/services/notificacionService';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Observable } from 'rxjs';
import Swal from 'sweetalert2';
import { AuthService } from '../../../core/services/authService';
import { LimpiezaService } from '../../../core/services/limpiezaService';
import { LimpiezaPendiente } from '../../../models/limpiezaModel';

@Component({
  selector: 'app-panel-limpieza',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule],
  templateUrl: './panelLimpiezaComponent.html',
  styleUrl: './panelLimpiezaComponent.css'
})
export class PanelLimpiezaComponent implements OnInit {
  private authService = inject(AuthService);
  private limpiezaService = inject(LimpiezaService);
  private cdr = inject(ChangeDetectorRef);
  private notificacionService = inject(NotificacionService);
  private destroyRef = inject(DestroyRef);

  pendientes: LimpiezaPendiente[] = [];
  cargando = true;
  procesando = false;

  private usuario = this.authService.obtenerUsuarioActual();
  private nombreCompleto = `${this.usuario?.nombres} ${this.usuario?.apellidos}`;
  private esLimpieza = this.authService.tieneRol('LIMPIEZA');

   ngOnInit(): void {
    this.cargarPendientes();

    this.notificacionService.nuevas$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.cargarPendientes());
  }

  cargarPendientes(): void {
    this.limpiezaService.listarPendientes().subscribe({
      next: (data) => {
        this.pendientes = data;
        this.cargando = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.cargando = false;
        this.cdr.markForCheck();
        Swal.fire('Error', err.error?.mensaje || 'No se pudo cargar la lista', 'error');
      }
    });
  }

  esMia(p: LimpiezaPendiente): boolean {
    return this.esLimpieza && p.asignadoA === this.nombreCompleto;
  }

  puedeTomar(p: LimpiezaPendiente): boolean {
    return this.esLimpieza && !p.asignadoA;
  }

  puedeTerminar(p: LimpiezaPendiente): boolean {
    return !this.esLimpieza || this.esMia(p);
  }

  tomar(p: LimpiezaPendiente): void {
    this.ejecutar(
      this.limpiezaService.tomar(p.habitacionId),
      `Habitación ${p.numeroHabitacion} asignada a ti`
    );
  }

  terminar(p: LimpiezaPendiente): void {
    Swal.fire({
      title: `¿Terminar limpieza de la Habitacion ${p.numeroHabitacion}?`,
      text: 'La habitación quedará disponible.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#16a34a',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Sí, terminar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (!result.isConfirmed) return;
      this.ejecutar(
        this.limpiezaService.terminar(p.habitacionId),
        `Habitación ${p.numeroHabitacion} lista`
      );
    });
  }

  private ejecutar(accion: Observable<unknown>, mensajeExito: string): void {
    this.procesando = true;
    accion.subscribe({
      next: () => {
        this.procesando = false;
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: mensajeExito,
          timer: 2000,
          showConfirmButton: false
        });
        this.cargarPendientes();
      },
      error: (err) => {
        this.procesando = false;
        this.cdr.markForCheck();
        Swal.fire('Error', err.error?.mensaje || 'No se pudo completar la acción', 'error');
        // Otra persona pudo tomarla primero: se muestra la lista actual
        this.cargarPendientes();
      }
    });
  }
}

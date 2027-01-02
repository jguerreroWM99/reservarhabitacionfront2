import { ChangeDetectorRef, Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NotificacionService } from '../../../core/services/notificacionService';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatDividerModule } from '@angular/material/divider';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import Swal from 'sweetalert2';
import { HabitacionService } from '../../../core/services/habitacionService';
import { ReservaService } from '../../../core/services/reservaService';
import { ConteoEstados, HabitacionResponse } from '../../../models/habitacionModel';
import { ReservaResponse } from '../../../models/reservaModel';

@Component({
  selector: 'app-panel-habitaciones',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatButtonToggleModule,
    MatDividerModule,
    MatPaginatorModule
  ],
  templateUrl: './panelHabitacionesComponent.html',
  styleUrl: './panelHabitacionesComponent.css'
})
export class PanelHabitacionesComponent implements OnInit {
  private habitacionService = inject(HabitacionService);
  private reservaService = inject(ReservaService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private notificacionService = inject(NotificacionService);
  private destroyRef = inject(DestroyRef);

  habitaciones: HabitacionResponse[] = [];
  reservasEnCurso: ReservaResponse[] = [];
  habitacionSeleccionada: HabitacionResponse | null = null;
  reservaActivaSeleccionada: ReservaResponse | null = null;
  filtroEstado: string = 'TODAS';

  // Paginación 3x4 = 12 habitaciones por página
  pageIndex = 0;
  pageSize = 12;
  totalElements = 0;

    conteoEstados: ConteoEstados = {
    todas: 0,
    disponibles: 0,
    ocupadas: 0,
    limpieza: 0,
    mantenimiento: 0
  };

    ngOnInit(): void {
    this.cargarDatos();

    this.notificacionService.nuevas$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.cargarDatos());
  }

  cargarDatos(): void {
    this.habitacionService.listarPaginado(this.pageIndex, this.pageSize, this.filtroEstado).subscribe({
      next: (res) => {
        this.habitaciones = res.content;
        this.totalElements = res.totalElements;
        if (this.habitacionSeleccionada) {
          const actualizada = res.content.find(h => h.id === this.habitacionSeleccionada?.id);
          if (actualizada) this.seleccionarHabitacion(actualizada);
        }
        this.cdr.detectChanges();
      }
    });

    this.habitacionService.obtenerConteoEstados().subscribe({
      next: (res) => {
        this.conteoEstados = res;
        this.cdr.detectChanges();
      }
    });

    this.reservaService.listarEnCurso().subscribe({
      next: (data) => {
        this.reservasEnCurso = data;
        if (this.habitacionSeleccionada) {
          this.buscarReservaActiva(this.habitacionSeleccionada.numero);
        }
        this.cdr.detectChanges();
      }
    });
  }

  cambiarFiltro(nuevoEstado: string): void {
    this.filtroEstado = nuevoEstado;
    this.pageIndex = 0;
    this.cargarDatos();
  }

  cambiarPagina(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.cargarDatos();
  }

  seleccionarHabitacion(habitacion: HabitacionResponse): void {
    this.habitacionSeleccionada = habitacion;
    this.buscarReservaActiva(habitacion.numero);
  }

  private buscarReservaActiva(numeroHabitacion: string): void {
    this.reservaActivaSeleccionada =
      this.reservasEnCurso.find(r => r.numeroHabitacion === numeroHabitacion) || null;
  }

  irANuevoIngreso(habitacionId: number): void {
    this.router.navigate(['/reservas/nueva'], { queryParams: { habitacionId } });
  }

   cambiarEstado(
    habitacion: HabitacionResponse,
    estado: 'DISPONIBLE' | 'LIMPIEZA' | 'MANTENIMIENTO'
  ): void {
    Swal.fire({
      title: `Habitación ${habitacion.numero}`,
      text: `¿Cambiar de ${habitacion.estado} a ${estado}?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#16a34a',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Sí, cambiar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (!result.isConfirmed) return;

      this.habitacionService.cambiarEstado(habitacion.id, estado).subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Estado actualizado',
            timer: 1300,
            showConfirmButton: false
          });
          // El filtro activo puede ocultar la habitación: se actualiza también el detalle
          this.seleccionarHabitacion({ ...habitacion, estado });
          this.cargarDatos();
        },
        error: (err) => {
          Swal.fire('Error', err.error?.mensaje || 'No se pudo actualizar', 'error');
        }
      });
    });
  }

    finalizarEstadia(reserva: ReservaResponse): void {
    Swal.fire({
      title: `Check-out Hab. ${reserva.numeroHabitacion}`,
      text: 'El recargo por tiempo excedido se suma automáticamente. La habitación pasará a LIMPIEZA.',
      input: 'number',
      inputLabel: 'Monto extra, por ejemplo por daños (opcional, S/)',
      inputPlaceholder: '0.00',
      inputAttributes: { min: '0', step: '0.01' },
      inputValidator: (valor) =>
        valor && Number(valor) < 0 ? 'El monto no puede ser negativo' : null,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Finalizar y Cobrar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (!result.isConfirmed) return;

      const extra = result.value ? Number(result.value) : undefined;
      this.reservaService.finalizarEstadia(reserva.id, extra).subscribe({
        next: (res) => {
          Swal.fire({
            icon: 'success',
            title: 'Estadía finalizada',
            html: `Monto base: S/ ${res.montoBase.toFixed(2)}<br>
                   Extra: S/ ${res.montoExtra.toFixed(2)}<br>
                   Total: <strong>S/ ${res.totalPagar.toFixed(2)}</strong>`
          });
                    if (this.habitacionSeleccionada) {
            this.habitacionSeleccionada = { ...this.habitacionSeleccionada, estado: 'LIMPIEZA' };
          }
          this.cargarDatos();
        },
        error: (err) => {
          Swal.fire('Error', err.error?.mensaje || 'No se pudo finalizar', 'error');
        }
      });
    });
  }


}

import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatDividerModule } from '@angular/material/divider';
import Swal from 'sweetalert2';
import { HabitacionService } from '../../../core/services/habitacionService';
import { ReservaService } from '../../../core/services/reservaService';
import { HabitacionResponse } from '../../../models/habitacionModel';
import { ReservaResponse } from '../../../models/reservaModel';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';

@Component({
  selector: 'app-panel-habitaciones',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatButtonToggleModule,
    MatDividerModule
  ],
  templateUrl: './panelHabitacionesComponent.html',
  styleUrl: './panelHabitacionesComponent.css'
})
export class PanelHabitacionesComponent implements OnInit {
  private habitacionService = inject(HabitacionService);
  private reservaService = inject(ReservaService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  habitaciones: HabitacionResponse[] = [];
  reservasEnCurso: ReservaResponse[] = [];
  habitacionSeleccionada: HabitacionResponse | null = null;
  reservaActivaSeleccionada: ReservaResponse | null = null;
  filtroEstado: string = 'TODAS';

  ngOnInit(): void {
    this.cargarDatos();
  }

 cargarDatos(): void {
    this.habitacionService.listarTodas().subscribe({
      next: (data) => {
        this.habitaciones = data;
        if (this.habitacionSeleccionada) {
          const actualizada = data.find(h => h.id === this.habitacionSeleccionada?.id);
          if (actualizada) this.seleccionarHabitacion(actualizada);
        }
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

  get habitacionesFiltradas(): HabitacionResponse[] {
    if (this.filtroEstado === 'TODAS') return this.habitaciones;
    return this.habitaciones.filter(h => h.estado === this.filtroEstado);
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

  marcarDisponible(habitacion: HabitacionResponse): void {
    Swal.fire({
      title: `¿Habilitar Habitación ${habitacion.numero}?`,
      text: 'Pasará de estado LIMPIEZA a DISPONIBLE.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#16a34a',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Sí, habilitar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.habitacionService.cambiarEstado(habitacion.id, 'DISPONIBLE').subscribe({
          next: () => {
            Swal.fire({
              icon: 'success',
              title: 'Habitación lista',
              timer: 1300,
              showConfirmButton: false
            });
            this.cargarDatos();
          },
          error: (err) => {
            Swal.fire('Error', err.error?.mensaje || 'No se pudo actualizar', 'error');
          }
        });
      }
    });
  }

  finalizarEstadia(reserva: ReservaResponse): void {
    Swal.fire({
      title: `Check-out Hab. ${reserva.numeroHabitacion}`,
      text: 'Se calcularán horas extra si excedió la tolerancia y la habitación pasará a LIMPIEZA.',
      input: 'number',
      inputLabel: 'Monto extra manual por consumos/daños (opcional, S/)',
      inputPlaceholder: '0.00',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Finalizar y Cobrar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        const extra = result.value ? Number(result.value) : 0;
        this.reservaService.finalizarEstadia(reserva.id, extra).subscribe({
          next: (resFinal) => {
            Swal.fire({
              icon: 'success',
              title: 'Estadía finalizada',
              html: `Total final pagado: <strong>S/ ${resFinal.totalPagar.toFixed(2)}</strong><br>Habitación enviada a limpieza.`
            });
            this.cargarDatos();
          },
          error: (err) => {
            Swal.fire('Error', err.error?.mensaje || 'No se pudo finalizar', 'error');
          }
        });
      }
    });
  }
}

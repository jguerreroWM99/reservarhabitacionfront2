import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import Swal from 'sweetalert2';
import { ReservaService } from '../../../core/services/reservaService';
import { ReservaResponse } from '../../../models/reservaModel';

@Component({
  selector: 'app-lista-reservas',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './listaReservasComponent.html',
  styleUrl: './listaReservasComponent.css'
})
export class ListaReservasComponent implements OnInit {
  private reservaService = inject(ReservaService);

  reservas: ReservaResponse[] = [];
  soloEnCurso = true;

  ngOnInit(): void {
    this.cargarReservas();
  }

  cargarReservas(): void {
    const obs = this.soloEnCurso
      ? this.reservaService.listarEnCurso()
      : this.reservaService.listarTodas();

    obs.subscribe({
      next: (data) => (this.reservas = data)
    });
  }

  cambiarVista(enCurso: boolean): void {
    this.soloEnCurso = enCurso;
    this.cargarReservas();
  }

  finalizar(reserva: ReservaResponse): void {
    Swal.fire({
      title: `Finalizar Hab. ${reserva.numeroHabitacion}`,
      input: 'number',
      inputLabel: 'Monto extra manual (opcional, S/)',
      inputPlaceholder: '0.00',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Finalizar y Cobrar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        const extra = result.value ? Number(result.value) : 0;
        this.reservaService.finalizarEstadia(reserva.id, extra).subscribe({
          next: (res) => {
            Swal.fire('Check-out listo', `Total final: S/ ${res.totalPagar.toFixed(2)}`, 'success');
            this.cargarReservas();
          },
          error: (err) => {
            Swal.fire('Error', err.error?.mensaje || 'No se pudo finalizar', 'error');
          }
        });
      }
    });
  }
}

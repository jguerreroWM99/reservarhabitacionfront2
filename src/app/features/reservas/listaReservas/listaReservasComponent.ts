import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import Swal from 'sweetalert2';
import { ReservaService } from '../../../core/services/reservaService';
import { ReservaResponse } from '../../../models/reservaModel';

@Component({
  selector: 'app-lista-reservas',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatTableModule,
    MatPaginatorModule,
    MatButtonToggleModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './listaReservasComponent.html',
  styleUrl: './listaReservasComponent.css'
})
export class ListaReservasComponent implements OnInit {
  private reservaService = inject(ReservaService);
  private cdr = inject(ChangeDetectorRef);

  reservas: ReservaResponse[] = [];
  soloEnCurso = true;
  filtroTexto = '';

  // Paginación (10 por página)
  pageIndex = 0;
  pageSize = 10;
  totalElements = 0;

  displayedColumns: string[] = [
    'habitacion',
    'huesped',
    'modalidad',
    'entrada',
    'salida',
    'total',
    'pago',
    'estado',
    'accion'
  ];

  ngOnInit(): void {
    this.cargarReservas();
  }

  cargarReservas(): void {
    const estado = this.soloEnCurso ? 'EN_CURSO' : 'TODAS';
    this.reservaService
      .listarPaginado(this.pageIndex, this.pageSize, estado, this.filtroTexto)
      .subscribe({
        next: (res) => {
          this.reservas = res.content;
          this.totalElements = res.totalElements;
          this.cdr.detectChanges();
        }
      });
  }

  buscar(): void {
    this.pageIndex = 0;
    this.cargarReservas();
  }

  cambiarVista(enCurso: boolean): void {
    this.soloEnCurso = enCurso;
    this.pageIndex = 0;
    this.cargarReservas();
  }

  cambiarPagina(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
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
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#64748b',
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

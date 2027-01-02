import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import Swal from 'sweetalert2';
import { LimpiezaService } from '../../../core/services/limpiezaService';
import { LimpiezaHistorial } from '../../../models/limpiezaModel';

@Component({
  selector: 'app-historial-limpieza',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatTableModule, MatPaginatorModule],
  templateUrl: './historialLimpiezaComponent.html',
  styleUrl: './historialLimpiezaComponent.css'
})
export class HistorialLimpiezaComponent implements OnInit {
  private limpiezaService = inject(LimpiezaService);
  private cdr = inject(ChangeDetectorRef);

  registros: LimpiezaHistorial[] = [];
  displayedColumns = ['habitacion', 'asignadoA', 'finalizadoPor', 'estado', 'inicio', 'fin'];

  pageIndex = 0;
  pageSize = 10;
  totalElements = 0;

  ngOnInit(): void {
    this.cargarHistorial();
  }

  cargarHistorial(): void {
    this.limpiezaService.listarHistorial(this.pageIndex, this.pageSize).subscribe({
      next: (res) => {
        this.registros = res.content;
        this.totalElements = res.totalElements;
        this.cdr.markForCheck();
      },
      error: (err) => {
        Swal.fire('Error', err.error?.mensaje || 'No se pudo cargar el historial', 'error');
      }
    });
  }

  cambiarPagina(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.cargarHistorial();
  }
}

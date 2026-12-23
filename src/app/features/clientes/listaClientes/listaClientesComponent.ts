import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { ClienteService } from '../../../core/services/clienteService';
import { ClienteResponse } from '../../../models/clienteModel';

@Component({
  selector: 'app-lista-clientes',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatTableModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule
  ],
  templateUrl: './listaClientesComponent.html',
  styleUrl: './listaClientesComponent.css'
})
export class ListaClientesComponent implements OnInit {
  private clienteService = inject(ClienteService);
  private cdr = inject(ChangeDetectorRef);

  clientes: ClienteResponse[] = [];
  filtro = '';
  displayedColumns: string[] = ['tipoDocumento', 'numeroDocumento', 'nombreCompleto', 'telefono', 'email'];

  // Paginación (10 por página)
  pageIndex = 0;
  pageSize = 10;
  totalElements = 0;

  ngOnInit(): void {
    this.cargarClientes();
  }

  cargarClientes(): void {
    this.clienteService
      .listarPaginado(this.pageIndex, this.pageSize, this.filtro)
      .subscribe({
        next: (res) => {
          this.clientes = res.content;
          this.totalElements = res.totalElements;
          this.cdr.detectChanges();
        }
      });
  }

  buscar(): void {
    this.pageIndex = 0;
    this.cargarClientes();
  }

  limpiarBusqueda(): void {
    this.filtro = '';
    this.pageIndex = 0;
    this.cargarClientes();
  }

  cambiarPagina(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.cargarClientes();
  }
}

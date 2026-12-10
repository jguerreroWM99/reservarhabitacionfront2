import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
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

  ngOnInit(): void {
    this.clienteService.listarTodos().subscribe({
  next: (data) => {
    this.clientes = data;
    this.cdr.detectChanges();
  }
});
  }

  get clientesFiltrados(): ClienteResponse[] {
    const q = this.filtro.toLowerCase().trim();
    if (!q) return this.clientes;
    return this.clientes.filter(
      (c) =>
        c.numeroDocumento.toLowerCase().includes(q) ||
        c.nombres.toLowerCase().includes(q) ||
        c.apellidos.toLowerCase().includes(q) ||
        (c.email && c.email.toLowerCase().includes(q))
    );
  }
}

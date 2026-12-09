import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClienteService } from '../../../core/services/clienteService';
import { ClienteResponse } from '../../../models/clienteModel';

@Component({
  selector: 'app-lista-clientes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './listaClientesComponent.html',
  styleUrl: './listaClientesComponent.css'
})
export class ListaClientesComponent implements OnInit {
  private clienteService = inject(ClienteService);

  clientes: ClienteResponse[] = [];
  filtro = '';

  ngOnInit(): void {
    this.clienteService.listarTodos().subscribe({
      next: (data) => (this.clientes = data)
    });
  }

  get clientesFiltrados(): ClienteResponse[] {
    const q = this.filtro.toLowerCase().trim();
    if (!q) return this.clientes;
    return this.clientes.filter(c =>
      c.numeroDocumento.toLowerCase().includes(q) ||
      c.nombres.toLowerCase().includes(q) ||
      c.apellidos.toLowerCase().includes(q)
    );
  }
}

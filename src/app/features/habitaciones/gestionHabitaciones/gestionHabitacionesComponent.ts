import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import Swal from 'sweetalert2';
import { HabitacionService } from '../../../core/services/habitacionService';
import { HabitacionResponse } from '../../../models/habitacionModel';

@Component({
  selector: 'app-gestion-habitaciones',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './gestionHabitacionesComponent.html',
  styleUrl: './gestionHabitacionesComponent.css'
})
export class GestionHabitacionesComponent implements OnInit {
  private fb = inject(FormBuilder);
  private habitacionService = inject(HabitacionService);

  habitaciones: HabitacionResponse[] = [];
  editandoId: number | null = null;

  habForm: FormGroup = this.fb.group({
    numero: ['', [Validators.required]],
    tipo: ['MATRIMONIAL', [Validators.required]],
    precioBloqueHoras: [30, [Validators.required, Validators.min(1)]],
    horasBase: [3, [Validators.required, Validators.min(1)]],
    precioHoraAdicional: [10, [Validators.required, Validators.min(0)]],
    precioNoche: [100, [Validators.required, Validators.min(1)]],
    estado: ['DISPONIBLE']
  });

  ngOnInit(): void {
    this.cargarHabitaciones();
  }

  cargarHabitaciones(): void {
    this.habitacionService.listarTodas().subscribe({
      next: (data) => (this.habitaciones = data)
    });
  }

  guardar(): void {
    if (this.habForm.invalid) {
      this.habForm.markAllAsTouched();
      return;
    }

    const req = this.habForm.value;
    if (this.editandoId) {
      this.habitacionService.actualizar(this.editandoId, req).subscribe({
        next: () => {
          Swal.fire('Actualizada', 'Tarifas y datos guardados', 'success');
          this.cancelarEdicion();
          this.cargarHabitaciones();
        },
        error: (err) => Swal.fire('Error', err.error?.mensaje || 'No se pudo actualizar', 'error')
      });
    } else {
      this.habitacionService.crear(req).subscribe({
        next: () => {
          Swal.fire('Creada', 'Habitación registrada correctamente', 'success');
          this.cancelarEdicion();
          this.cargarHabitaciones();
        },
        error: (err) => Swal.fire('Error', err.error?.mensaje || 'No se pudo crear', 'error')
      });
    }
  }

  editar(hab: HabitacionResponse): void {
    this.editandoId = hab.id;
    this.habForm.patchValue({
      numero: hab.numero,
      tipo: hab.tipo,
      precioBloqueHoras: hab.precioBloqueHoras,
      horasBase: hab.horasBase,
      precioHoraAdicional: hab.precioHoraAdicional,
      precioNoche: hab.precioNoche,
      estado: hab.estado
    });
  }

  cancelarEdicion(): void {
    this.editandoId = null;
    this.habForm.reset({
      tipo: 'MATRIMONIAL',
      precioBloqueHoras: 30,
      horasBase: 3,
      precioHoraAdicional: 10,
      precioNoche: 100,
      estado: 'DISPONIBLE'
    });
  }
}

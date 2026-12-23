import { ChangeDetectorRef, Component, inject, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormGroupDirective, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import Swal from 'sweetalert2';
import { TipoHabitacionService } from '../../../core/services/tipohabitacionservice';
import { TipoHabitacionModel } from '../../../models/tipohabitacionmodel';

@Component({
  selector: 'app-modal-tipos-habitacion',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule
  ],
  templateUrl: './modal-tipos-habitacion.html',
  styleUrl: './modal-tipos-habitacion.css'
})
export class ModalTiposHabitacionComponent implements OnInit {
  private fb = inject(FormBuilder);
  private tipoHabService = inject(TipoHabitacionService);
  private dialogRef = inject(MatDialogRef<ModalTiposHabitacionComponent>);
  private cdr = inject(ChangeDetectorRef);

  @ViewChild(FormGroupDirective) formDirective?: FormGroupDirective;

  tipos: TipoHabitacionModel[] = [];
  editandoId: number | null = null;
  ultimoCreadoNombre: string | null = null;
  displayedColumns: string[] = ['nombre', 'acciones'];

  tipoForm: FormGroup = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]]
  });

  ngOnInit(): void {
    this.cargarTipos();
  }

  cargarTipos(): void {
    this.tipoHabService.listarActivos().subscribe({
      next: (data) => {
        this.tipos = data;
        this.cdr.detectChanges();
      }
    });
  }

  guardar(): void {
    if (this.tipoForm.invalid) {
      this.tipoForm.markAllAsTouched();
      return;
    }

    const nombre = this.tipoForm.get('nombre')?.value.trim();

    if (this.editandoId) {
      this.tipoHabService.actualizar(this.editandoId, nombre).subscribe({
        next: (actualizado) => {
          this.ultimoCreadoNombre = actualizado.nombre;
          this.cancelarEdicion();
          this.cargarTipos();
        },
        error: (err) => Swal.fire('Error', err.error?.mensaje || 'No se pudo actualizar', 'error')
      });
    } else {
      this.tipoHabService.crear(nombre).subscribe({
        next: (nuevo) => {
          this.ultimoCreadoNombre = nuevo.nombre;
          this.cancelarEdicion();
          this.cargarTipos();
        },
        error: (err) => Swal.fire('Error', err.error?.mensaje || 'No se pudo registrar', 'error')
      });
    }
  }

  editar(tipo: TipoHabitacionModel): void {
    this.editandoId = tipo.id;
    this.tipoForm.patchValue({ nombre: tipo.nombre });
  }

  eliminar(tipo: TipoHabitacionModel): void {
    this.tipoHabService.eliminar(tipo.id).subscribe({
      next: () => {
        if (this.editandoId === tipo.id) {
          this.cancelarEdicion();
        }
        this.cargarTipos();
      },
      error: (err) => Swal.fire('Error', err.error?.mensaje || 'No se pudo eliminar', 'error')
    });
  }

  cancelarEdicion(): void {
    this.editandoId = null;
    if (this.formDirective) {
      this.formDirective.resetForm({ nombre: '' });
    } else {
      this.tipoForm.reset({ nombre: '' });
    }
  }

  cerrar(): void {
    this.dialogRef.close(this.ultimoCreadoNombre);
  }
}

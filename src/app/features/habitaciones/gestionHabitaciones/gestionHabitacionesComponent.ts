import { ChangeDetectorRef, Component, inject, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormGroupDirective, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import Swal from 'sweetalert2';
import { HabitacionService } from '../../../core/services/habitacionService';
import { TipoHabitacionService } from '../../../core/services/tipohabitacionservice';
import { HabitacionResponse } from '../../../models/habitacionModel';
import { TipoHabitacionModel } from '../../../models/tipohabitacionmodel';
import { ModalTiposHabitacionComponent } from '../modal-tipos-habitacion/modal-tipos-habitacion';

@Component({
  selector: 'app-gestion-habitaciones',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatPaginatorModule,
    MatDialogModule
  ],
  templateUrl: './gestionHabitacionesComponent.html',
  styleUrl: './gestionHabitacionesComponent.css'
})
export class GestionHabitacionesComponent implements OnInit {
  private fb = inject(FormBuilder);
  private habitacionService = inject(HabitacionService);
  private tipoHabService = inject(TipoHabitacionService);
  private dialog = inject(MatDialog);
  private cdr = inject(ChangeDetectorRef);
  @ViewChild(FormGroupDirective) formDirective?: FormGroupDirective;

  habitaciones: HabitacionResponse[] = [];
  tiposHabitacion: TipoHabitacionModel[] = [];
  editandoId: number | null = null;
    estadoOriginal: string | null = null;

  get estadosPermitidos(): string[] {
    switch (this.estadoOriginal) {
      case 'OCUPADA':
        return ['OCUPADA'];
      case 'MANTENIMIENTO':
        return ['MANTENIMIENTO', 'LIMPIEZA'];
      default:
        return ['DISPONIBLE', 'LIMPIEZA', 'MANTENIMIENTO'];
    }
  }
  displayedColumns: string[] = ['numero', 'tipo', 'bloque', 'horaExtra', 'noche', 'estado', 'acciones'];

  // Paginación (10 por página)
  pageIndex = 0;
  pageSize = 10;
  totalElements = 0;

  habForm: FormGroup = this.fb.group({
    numero: ['', [Validators.required]],
    tipo: ['', [Validators.required]],
    precioBloqueHoras: [30, [Validators.required, Validators.min(1)]],
    horasBase: [3, [Validators.required, Validators.min(1)]],
    precioHoraAdicional: [10, [Validators.required, Validators.min(0)]],
    precioNoche: [100, [Validators.required, Validators.min(1)]],
    estado: ['DISPONIBLE']
  });

  ngOnInit(): void {
    this.cargarHabitaciones();
    this.cargarTipos();
  }

  cargarHabitaciones(): void {
    this.habitacionService.listarPaginado(this.pageIndex, this.pageSize).subscribe({
      next: (res) => {
        this.habitaciones = res.content;
        this.totalElements = res.totalElements;
        this.cdr.detectChanges();
      }
    });
  }

  cambiarPagina(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.cargarHabitaciones();
  }

  cargarTipos(seleccionarNombre?: string): void {
    this.tipoHabService.listarActivos().subscribe({
      next: (data) => {
        this.tiposHabitacion = data;

        const actual = this.habForm.get('tipo')?.value;
        const existeActual = data.some(t => t.nombre === actual);

        if (seleccionarNombre && data.some(t => t.nombre === seleccionarNombre)) {
          this.habForm.patchValue({ tipo: seleccionarNombre });
        } else if ((!actual || !existeActual) && data.length > 0) {
          this.habForm.patchValue({ tipo: data[0].nombre });
        } else if (data.length === 0) {
          this.habForm.patchValue({ tipo: '' });
        }

        this.cdr.detectChanges();
      }
    });
  }

  abrirModalTipos(): void {
    const dialogRef = this.dialog.open(ModalTiposHabitacionComponent, {
      width: '500px',
      maxWidth: '95vw',
      disableClose: false
    });

    dialogRef.afterClosed().subscribe((ultimoNombre: string | null) => {
      this.cargarTipos(ultimoNombre || undefined);
    });
  }

  guardar(): void {
    if (this.habForm.invalid) {
      this.habForm.markAllAsTouched();
      Swal.fire('Revisa los datos', 'Corrige los campos marcados en rojo antes de guardar.', 'warning');
      return;
    }

    const raw = this.habForm.value;
    const req = {
      ...raw,
      numero: raw.numero.trim(),
      precioBloqueHoras: Number(raw.precioBloqueHoras),
      horasBase: Number(raw.horasBase),
      precioHoraAdicional: Number(raw.precioHoraAdicional),
            precioNoche: Number(raw.precioNoche),
      estado: this.editandoId && raw.estado === this.estadoOriginal ? undefined : raw.estado
    };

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
    this.estadoOriginal = hab.estado;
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
    this.estadoOriginal = null;
    const valoresIniciales = {
      numero: '',
      tipo: this.tiposHabitacion.length > 0 ? this.tiposHabitacion[0].nombre : '',
      precioBloqueHoras: 30,
      horasBase: 3,
      precioHoraAdicional: 10,
      precioNoche: 100,
      estado: 'DISPONIBLE'
    };

    if (this.formDirective) {
      this.formDirective.resetForm(valoresIniciales);
    } else {
      this.habForm.reset(valoresIniciales);
    }
  }
}

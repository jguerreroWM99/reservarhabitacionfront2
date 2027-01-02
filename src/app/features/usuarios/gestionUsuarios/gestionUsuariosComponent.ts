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
import { MatDatepickerModule } from '@angular/material/datepicker';
import Swal from 'sweetalert2';
import { UsuarioService } from '../../../core/services/usuarioService';
import { UsuarioResponse } from '../../../models/usuarioModel';

@Component({
  selector: 'app-gestion-usuarios',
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
    MatDatepickerModule
  ],
  templateUrl: './gestionUsuariosComponent.html',
  styleUrl: './gestionUsuariosComponent.css'
})
export class GestionUsuariosComponent implements OnInit {
  private fb = inject(FormBuilder);
  private usuarioService = inject(UsuarioService);
  private cdr = inject(ChangeDetectorRef);
  @ViewChild(FormGroupDirective) formDirective?: FormGroupDirective;

  usuarios: UsuarioResponse[] = [];
  editandoId: number | null = null;
  ocultarPassword = true;
  fechaMaxima = new Date();
  displayedColumns: string[] = ['empleado', 'documento', 'username', 'rol', 'estado', 'acciones'];

  // Paginación (10 por página)
  pageIndex = 0;
  pageSize = 10;
  totalElements = 0;

  userForm: FormGroup = this.fb.group({
    tipoDocumento: ['DNI', [Validators.required]],
    numeroDocumento: ['', [Validators.required, Validators.pattern(/^[a-zA-Z0-9]{8,12}$/)]],
    nombres: ['', [Validators.required]],
    apellidos: ['', [Validators.required]],
    fechaNacimiento: [null, [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    username: ['', [Validators.required]],
      password: ['', [Validators.maxLength(50)]],
    rol: ['RECEPCIONISTA', [Validators.required]]
  });

  ngOnInit(): void {
    this.cargarUsuarios();
  }

  cargarUsuarios(): void {
    this.usuarioService.listarPaginado(this.pageIndex, this.pageSize).subscribe({
      next: (res) => {
        this.usuarios = res.content;
        this.totalElements = res.totalElements;
        this.cdr.detectChanges();
      }
    });
  }

  cambiarPagina(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.cargarUsuarios();
  }

  guardar(): void {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      Swal.fire('Revisa los datos', 'Corrige los campos marcados en rojo antes de guardar.', 'warning');
      return;
    }

    const raw = this.userForm.value;
    let fechaFormateada = raw.fechaNacimiento;
    if (raw.fechaNacimiento instanceof Date) {
      const yyyy = raw.fechaNacimiento.getFullYear();
      const mm = String(raw.fechaNacimiento.getMonth() + 1).padStart(2, '0');
      const dd = String(raw.fechaNacimiento.getDate()).padStart(2, '0');
      fechaFormateada = `${yyyy}-${mm}-${dd}`;
    }

    const req = {
      ...raw,
      numeroDocumento: raw.numeroDocumento.trim(),
      nombres: raw.nombres.trim(),
      apellidos: raw.apellidos.trim(),
      fechaNacimiento: fechaFormateada,
      email: raw.email.trim().toLowerCase(),
      username: raw.username.trim(),
      password: raw.password?.trim() || null
    };

    if (this.editandoId) {
           const { username, ...datos } = req;
      this.usuarioService.actualizar(this.editandoId, datos).subscribe({
        next: () => {
          Swal.fire('Actualizado', 'Datos del usuario actualizados', 'success');
          this.cancelar();
          this.cargarUsuarios();
        },
        error: (err) => Swal.fire('Error', err.error?.mensaje || 'No se pudo actualizar', 'error')
      });
    } else {
      if (!req.password || req.password.length < 4) {
        Swal.fire('Contraseña requerida', 'Asigna una clave inicial (mínimo 4 caracteres) al nuevo empleado.', 'warning');
        return;
      }
      this.usuarioService.crear(req).subscribe({
        next: () => {
          Swal.fire('Creado', 'Usuario registrado correctamente', 'success');
          this.cancelar();
          this.cargarUsuarios();
        },
        error: (err) => Swal.fire('Error', err.error?.mensaje || 'No se pudo registrar', 'error')
      });
    }
  }

  editar(u: UsuarioResponse): void {
    this.editandoId = u.id;
    let fechaDate: Date | null = null;
    if (u.fechaNacimiento) {
      const [y, m, d] = u.fechaNacimiento.split('-').map(Number);
      fechaDate = new Date(y, m - 1, d);
    }

    this.userForm.patchValue({
      tipoDocumento: u.tipoDocumento,
      numeroDocumento: u.numeroDocumento,
      nombres: u.nombres,
      apellidos: u.apellidos,
      fechaNacimiento: fechaDate,
      email: u.email,
      username: u.username,
      password: '',
      rol: u.rol
    });
  }

  cambiarEstado(u: UsuarioResponse): void {
    const nuevoEstado = !u.activo;
    this.usuarioService.cambiarEstado(u.id, nuevoEstado).subscribe({
      next: () => {
        Swal.fire('Estado actualizado', `Usuario ${nuevoEstado ? 'activado' : 'desactivado'}`, 'success');
        this.cargarUsuarios();
      },
      error: (err) => Swal.fire('Error', err.error?.mensaje || 'Error al cambiar estado', 'error')
    });
  }

  cancelar(): void {
    this.editandoId = null;
    this.ocultarPassword = true;
    const valoresIniciales = {
      tipoDocumento: 'DNI',
      numeroDocumento: '',
      nombres: '',
      apellidos: '',
      fechaNacimiento: null,
      email: '',
      username: '',
      password: '',
      rol: 'RECEPCIONISTA'
    };

    if (this.formDirective) {
      this.formDirective.resetForm(valoresIniciales);
    } else {
      this.userForm.reset(valoresIniciales);
    }
  }
}

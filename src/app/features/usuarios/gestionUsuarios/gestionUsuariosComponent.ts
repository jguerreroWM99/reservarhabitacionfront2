import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import Swal from 'sweetalert2';
import { UsuarioService } from '../../../core/services/usuarioService';
import { UsuarioResponse } from '../../../models/usuarioModel';

@Component({
  selector: 'app-gestion-usuarios',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './gestionUsuariosComponent.html',
  styleUrl: './gestionUsuariosComponent.css'
})
export class GestionUsuariosComponent implements OnInit {
  private fb = inject(FormBuilder);
  private usuarioService = inject(UsuarioService);

  usuarios: UsuarioResponse[] = [];
  editandoId: number | null = null;

  userForm: FormGroup = this.fb.group({
    tipoDocumento: ['DNI', [Validators.required]],
    numeroDocumento: ['', [Validators.required]],
    nombres: ['', [Validators.required]],
    apellidos: ['', [Validators.required]],
    fechaNacimiento: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    username: ['', [Validators.required]],
    password: [''],
    rol: ['RECEPCIONISTA', [Validators.required]]
  });

  ngOnInit(): void {
    this.cargarUsuarios();
  }

  cargarUsuarios(): void {
    this.usuarioService.listarTodos().subscribe({
      next: (data) => (this.usuarios = data)
    });
  }

  guardar(): void {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    const req = this.userForm.value;
    if (this.editandoId) {
      this.usuarioService.actualizar(this.editandoId, req).subscribe({
        next: () => {
          Swal.fire('Actualizado', 'Datos del usuario actualizados', 'success');
          this.cancelar();
          this.cargarUsuarios();
        },
        error: (err) => Swal.fire('Error', err.error?.mensaje || 'No se pudo actualizar', 'error')
      });
    } else {
      if (!req.password) {
        Swal.fire('Contraseña requerida', 'Asigna una clave inicial al nuevo empleado.', 'warning');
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
    this.userForm.patchValue({
      tipoDocumento: u.tipoDocumento,
      numeroDocumento: u.numeroDocumento,
      nombres: u.nombres,
      apellidos: u.apellidos,
      fechaNacimiento: u.fechaNacimiento,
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
    this.userForm.reset({ tipoDocumento: 'DNI', rol: 'RECEPCIONISTA' });
  }
}

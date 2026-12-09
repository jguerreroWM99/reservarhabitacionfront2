import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import Swal from 'sweetalert2';
import { HabitacionService } from '../../../core/services/habitacionService';
import { ClienteService } from '../../../core/services/clienteService';
import { ReservaService } from '../../../core/services/reservaService';
import { AuthService } from '../../../core/services/authService';
import { HabitacionResponse } from '../../../models/habitacionModel';
import { ReservaRequest } from '../../../models/reservaModel';

@Component({
  selector: 'app-nueva-reserva',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './nuevaReservaComponent.html',
  styleUrl: './nuevaReservaComponent.css'
})
export class NuevaReservaComponent implements OnInit {
  private fb = inject(FormBuilder);
  private habitacionService = inject(HabitacionService);
  private clienteService = inject(ClienteService);
  private reservaService = inject(ReservaService);
  private authService = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  habitacionesDisponibles: HabitacionResponse[] = [];
  incluirAcompanante = false;
  guardando = false;

  reservaForm: FormGroup = this.fb.group({
    habitacionId: ['', [Validators.required]],
    modalidad: ['POR_HORAS', [Validators.required]],
    cantidadTiempo: [3, [Validators.required, Validators.min(1)]],
    metodoPago: ['EFECTIVO', [Validators.required]],
    clienteTitular: this.fb.group({
      tipoDocumento: ['DNI', [Validators.required]],
      numeroDocumento: ['', [Validators.required]],
      nombres: ['', [Validators.required]],
      apellidos: ['', [Validators.required]],
      nacionalidad: ['PERUANA', [Validators.required]],
      telefono: ['']
    }),
    acompanante: this.fb.group({
      tipoDocumento: ['DNI'],
      numeroDocumento: [''],
      nombres: [''],
      apellidos: [''],
      nacionalidad: ['PERUANA'],
      telefono: ['']
    })
  });

  ngOnInit(): void {
    this.cargarHabitacionesDisponibles();

    this.reservaForm.get('modalidad')?.valueChanges.subscribe((mod) => {
      if (mod === 'POR_HORAS') {
        const hab = this.habitacionSeleccionada;
        this.reservaForm.patchValue({ cantidadTiempo: hab ? hab.horasBase : 3 });
      } else {
        this.reservaForm.patchValue({ cantidadTiempo: 1 });
      }
    });
  }

  cargarHabitacionesDisponibles(): void {
    this.habitacionService.listarPorEstado('DISPONIBLE').subscribe({
      next: (data) => {
        this.habitacionesDisponibles = data;
        const idParam = this.route.snapshot.queryParamMap.get('habitacionId');
        if (idParam && data.some(h => h.id === Number(idParam))) {
          this.reservaForm.patchValue({ habitacionId: Number(idParam) });
        }
      }
    });
  }

  get habitacionSeleccionada(): HabitacionResponse | undefined {
    const id = Number(this.reservaForm.get('habitacionId')?.value);
    return this.habitacionesDisponibles.find(h => h.id === id);
  }

  get totalEstimado(): number {
    const hab = this.habitacionSeleccionada;
    if (!hab) return 0;

    const modalidad = this.reservaForm.get('modalidad')?.value;
    const tiempo = Number(this.reservaForm.get('cantidadTiempo')?.value) || 1;

    if (modalidad === 'POR_HORAS') {
      const horasTotales = Math.max(tiempo, hab.horasBase);
      const extra = Math.max(0, horasTotales - hab.horasBase) * hab.precioHoraAdicional;
      return hab.precioBloqueHoras + extra;
    }
    return hab.precioNoche * tiempo;
  }

  buscarCliente(grupo: 'clienteTitular' | 'acompanante'): void {
    const doc = this.reservaForm.get(`${grupo}.numeroDocumento`)?.value?.trim();
    if (!doc) return;

    this.clienteService.buscarPorDocumento(doc).subscribe({
      next: (cliente) => {
        this.reservaForm.get(grupo)?.patchValue({
          tipoDocumento: cliente.tipoDocumento,
          nombres: cliente.nombres,
          apellidos: cliente.apellidos,
          nacionalidad: cliente.nacionalidad,
          telefono: cliente.telefono
        });
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'info',
          title: 'Cliente frecuente encontrado',
          timer: 1500,
          showConfirmButton: false
        });
      },
      error: () => {
        // Si no existe en BD, se registrará automáticamente al guardar
      }
    });
  }

  registrarIngreso(): void {
    if (this.reservaForm.invalid) {
      this.reservaForm.markAllAsTouched();
      Swal.fire('Campos incompletos', 'Completa la habitación y los datos del huésped titular.', 'warning');
      return;
    }

    const usuario = this.authService.obtenerUsuarioActual();
    if (!usuario) return;

    const raw = this.reservaForm.value;
    const payload: ReservaRequest = {
      usuarioRegistroId: usuario.id,
      habitacionId: Number(raw.habitacionId),
      modalidad: raw.modalidad,
      cantidadTiempo: Number(raw.cantidadTiempo),
      metodoPago: raw.metodoPago,
      clienteTitular: raw.clienteTitular,
      acompanante: this.incluirAcompanante && raw.acompanante.numeroDocumento ? raw.acompanante : null
    };

    this.guardando = true;
    this.reservaService.registrarIngreso(payload).subscribe({
      next: (res) => {
        this.guardando = false;
        Swal.fire({
          icon: 'success',
          title: `Ingreso Registrado - Hab. ${res.numeroHabitacion}`,
          html: `Total cobrado: <strong>S/ ${res.totalPagar.toFixed(2)}</strong>`
        }).then(() => {
          this.router.navigate(['/panel-habitaciones']);
        });
      },
      error: (err) => {
        this.guardando = false;
        Swal.fire('Error', err.error?.mensaje || 'No se pudo registrar el ingreso', 'error');
      }
    });
  }
}

import { ChangeDetectorRef, Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { catchError, distinctUntilChanged, map, of, switchMap, tap, timer } from 'rxjs';
import Swal from 'sweetalert2';
import { HabitacionService } from '../../../core/services/habitacionService';
import { ClienteService } from '../../../core/services/clienteService';
import { ReservaService } from '../../../core/services/reservaService';
import { HabitacionResponse } from '../../../models/habitacionModel';
import { ClienteRequest } from '../../../models/clienteModel';
import { ReservaRequest } from '../../../models/reservaModel';

const PATRON_DOCUMENTO = /^[a-zA-Z0-9]{8,15}$/;

function normalizarDocumento(valor: string | null | undefined): string {
  return (valor ?? '').trim().toUpperCase();
}

function documentosUnicos(control: AbstractControl): ValidationErrors | null {
  const documentos = (control as FormArray).controls
    .map(h => normalizarDocumento(h.get('numeroDocumento')?.value))
    .filter(doc => doc.length > 0);

  return new Set(documentos).size === documentos.length ? null : { documentoRepetido: true };
}

@Component({
  selector: 'app-nueva-reserva',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './nuevaReservaComponent.html',
  styleUrl: './nuevaReservaComponent.css'
})
export class NuevaReservaComponent implements OnInit {
  private fb = inject(FormBuilder);
  private habitacionService = inject(HabitacionService);
  private clienteService = inject(ClienteService);
  private reservaService = inject(ReservaService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private destroyRef = inject(DestroyRef);

  habitacionesDisponibles: HabitacionResponse[] = [];
  guardando = false;

  reservaForm: FormGroup = this.fb.group({
    habitacionId: ['', [Validators.required]],
    modalidad: ['POR_HORAS', [Validators.required]],
    cantidadTiempo: [3, [Validators.required, Validators.min(1)]],
    metodoPago: ['EFECTIVO', [Validators.required]],
    // La posición 0 es siempre el titular
    huespedes: this.fb.array([this.crearHuesped()], { validators: documentosUnicos })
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

  get huespedes(): FormArray {
    return this.reservaForm.get('huespedes') as FormArray;
  }

  agregarHuesped(): void {
    this.huespedes.push(this.crearHuesped());
  }

  quitarHuesped(indice: number): void {
    if (indice > 0) {
      this.huespedes.removeAt(indice);
    }
  }

  documentoRepetido(indice: number): boolean {
    const documentos = this.huespedes.controls.map(h =>
      normalizarDocumento(h.get('numeroDocumento')?.value)
    );
    const actual = documentos[indice];
    return actual.length > 0 && documentos.filter(doc => doc === actual).length > 1;
  }

  private crearHuesped(): FormGroup {
    const huesped = this.fb.group({
      tipoDocumento: ['DNI', [Validators.required]],
      numeroDocumento: ['', [Validators.required, Validators.pattern(PATRON_DOCUMENTO)]],
      nombres: ['', [Validators.required]],
      apellidos: ['', [Validators.required]],
      telefono: ['', [Validators.pattern(/^[0-9+\s-]{7,15}$/)]],
      email: ['', [Validators.email]]
    });

    this.autocompletarPorDocumento(huesped);
    return huesped;
  }

  private autocompletarPorDocumento(huesped: FormGroup): void {
    let autocompletado = false;

    huesped.get('numeroDocumento')!.valueChanges.pipe(
      map((valor: string | null) => (valor ?? '').trim()),
      distinctUntilChanged(),
      tap(() => {
        // Si cambia el documento, no deben quedar los datos del cliente anterior
        if (autocompletado) {
          autocompletado = false;
          huesped.patchValue({ nombres: '', apellidos: '', telefono: '', email: '' });
        }
      }),
      switchMap(doc => {
        if (!PATRON_DOCUMENTO.test(doc)) return of(null);

        // Espera a que se deje de escribir; otro cambio cancela esta búsqueda
        return timer(400).pipe(
          switchMap(() => this.clienteService.buscarPorDocumento(doc)),
          catchError((err) => {
            // 404 = cliente nuevo. El 403 ya lo avisa el interceptor.
            if (err.status !== 404 && err.status !== 403) {
              this.mostrarToast('error', err.error?.mensaje || 'No se pudo buscar el cliente');
            }
            return of(null);
          })
        );
      }),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe((cliente) => {
      if (!cliente) return;

      huesped.patchValue({
        tipoDocumento: cliente.tipoDocumento,
        nombres: cliente.nombres,
        apellidos: cliente.apellidos,
        telefono: cliente.telefono || '',
        email: cliente.email || ''
      });
      autocompletado = true;
      this.mostrarToast('info', 'Cliente frecuente encontrado');
      this.cdr.markForCheck();
    });
  }

  private mostrarToast(icon: 'info' | 'error', title: string): void {
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon,
      title,
      timer: 2000,
      showConfirmButton: false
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
        this.cdr.markForCheck();
      },
      error: (err) => {
        Swal.fire('Error', err.error?.mensaje || 'No se pudieron cargar las habitaciones', 'error');
      }
    });
  }

  get habitacionSeleccionada(): HabitacionResponse | undefined {
    const id = Number(this.reservaForm.get('habitacionId')?.value);
    return this.habitacionesDisponibles.find(h => h.id === id);
  }

  // El precio no depende de la cantidad de huéspedes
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

  private limpiarCliente(huesped: any): ClienteRequest {
    return {
      tipoDocumento: huesped.tipoDocumento,
      numeroDocumento: huesped.numeroDocumento.trim(),
      nombres: huesped.nombres.trim(),
      apellidos: huesped.apellidos.trim(),
      telefono: huesped.telefono?.trim() || null,
      email: huesped.email?.trim() || null
    };
  }

  registrarIngreso(): void {
    if (this.reservaForm.invalid) {
      this.reservaForm.markAllAsTouched();
      const repetido = this.huespedes.hasError('documentoRepetido');
      Swal.fire(
        repetido ? 'Documento repetido' : 'Campos incompletos',
        repetido
          ? 'Cada huésped debe tener un número de documento distinto.'
          : 'Revisa los campos marcados en rojo antes de confirmar.',
        'warning'
      );
      return;
    }

    const raw = this.reservaForm.value;
    const [clienteTitular, ...acompanantes] = (raw.huespedes as any[]).map(h =>
      this.limpiarCliente(h)
    );

    const payload: ReservaRequest = {
      habitacionId: Number(raw.habitacionId),
      clienteTitular,
      acompanantes,
      modalidad: raw.modalidad,
      cantidadTiempo: Number(raw.cantidadTiempo),
      metodoPago: raw.metodoPago
    };

    this.guardando = true;
    this.reservaService.registrarIngreso(payload).subscribe({
      next: (res) => {
        this.guardando = false;
        this.cdr.markForCheck();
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
        this.cdr.markForCheck();
        Swal.fire('Error', err.error?.mensaje || 'No se pudo registrar el ingreso', 'error');
      }
    });
  }
}

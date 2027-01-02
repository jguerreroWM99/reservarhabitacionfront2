import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import Swal from 'sweetalert2';
import { AuthService } from '../../../core/services/authService';

@Component({
  selector: 'app-restablecer-password',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatDatepickerModule
  ],
  templateUrl: './restablecerPasswordComponent.html',
  styleUrl: './restablecerPasswordComponent.css'
})
export class RestablecerPasswordComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  cargando = false;
  ocultarPassword = true;
  fechaMaxima = new Date();

  resetForm: FormGroup = this.fb.group({
    tipoDocumento: ['DNI', [Validators.required]],
    numeroDocumento: ['', [Validators.required, Validators.pattern(/^[a-zA-Z0-9]{8,12}$/)]],
    fechaNacimiento: [null, [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    nuevaPassword: ['', [Validators.required, Validators.minLength(6)]]
  });

    get requisitos(): { texto: string; cumple: boolean }[] {
    const clave: string = this.resetForm.get('nuevaPassword')?.value ?? '';
    return [
      { texto: '8 caracteres o más', cumple: clave.length >= 8 },
      { texto: 'Mayúsculas y minúsculas', cumple: /\p{Lu}/u.test(clave) && /\p{Ll}/u.test(clave) },
      { texto: 'Un número', cumple: /\d/.test(clave) },
      { texto: 'Un símbolo (! @ # $)', cumple: /[^\p{L}\d\s]/u.test(clave) }
    ];
  }

  // De 0 (vacía) a 4 (fuerte)
  get nivelPassword(): number {
    const clave: string = this.resetForm.get('nuevaPassword')?.value ?? '';
    if (!clave) return 0;
    if (clave.length < 8) return 1; // Una clave corta siempre es débil
    return this.requisitos.filter(r => r.cumple).length;
  }

  get textoNivel(): string {
    return ['', 'Débil', 'Regular', 'Buena', 'Fuerte'][this.nivelPassword];
  }

  restablecer(): void {
    if (this.resetForm.invalid) {
      this.resetForm.markAllAsTouched();
      Swal.fire({
        icon: 'warning',
        title: 'Revisa los campos',
        text: 'Corrige los campos marcados en rojo antes de continuar.'
      });
      return;
    }

    const raw = this.resetForm.value;
    const fecha: Date = raw.fechaNacimiento;
    let fechaFormateada = raw.fechaNacimiento;

    if (fecha instanceof Date) {
      const yyyy = fecha.getFullYear();
      const mm = String(fecha.getMonth() + 1).padStart(2, '0');
      const dd = String(fecha.getDate()).padStart(2, '0');
      fechaFormateada = `${yyyy}-${mm}-${dd}`;
    }

    const payload = {
      tipoDocumento: raw.tipoDocumento,
      numeroDocumento: raw.numeroDocumento.trim(),
      fechaNacimiento: fechaFormateada,
      email: raw.email.trim().toLowerCase(),
      nuevaPassword: raw.nuevaPassword
    };

    this.cargando = true;
    this.authService.restablecerPassword(payload).subscribe({
      next: (res) => {
        this.cargando = false;
        Swal.fire({
          icon: 'success',
          title: 'Contraseña actualizada',
          text: res.mensaje || 'Ya puedes iniciar sesión con tu nueva clave.'
        }).then(() => {
          this.router.navigate(['/login']);
        });
      },
      error: (err) => {
        this.cargando = false;
        this.cdr.markForCheck();
        Swal.fire({
          icon: 'error',
          title: 'Datos incorrectos',
          text: err.error?.mensaje || 'Los datos ingresados no coinciden con ningún usuario registrado.'
        });
      }
    });
  }
}

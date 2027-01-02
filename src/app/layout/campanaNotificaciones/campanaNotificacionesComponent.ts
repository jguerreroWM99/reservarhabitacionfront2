import { Component, DestroyRef, inject, OnDestroy, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSnackBar } from '@angular/material/snack-bar';
import { NotificacionService } from '../../core/services/notificacionService';

@Component({
  selector: 'app-campana-notificaciones',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, MatMenuModule],
  templateUrl: './campanaNotificacionesComponent.html',
  styleUrl: './campanaNotificacionesComponent.css'
})
export class CampanaNotificacionesComponent implements OnInit, OnDestroy {
  private snackBar = inject(MatSnackBar);
  private destroyRef = inject(DestroyRef);
  private audio?: AudioContext;

  servicio = inject(NotificacionService);

  ngOnInit(): void {
    this.servicio.nuevas$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(nuevas => {
      const texto = nuevas.length === 1
        ? nuevas[0].mensaje
        : `Tienes ${nuevas.length} notificaciones nuevas`;

      // Se usa MatSnackBar porque un aviso de Swal cerraría el cuadro de cobro abierto
      this.snackBar.open(texto, 'Cerrar', {
        duration: 6000,
        horizontalPosition: 'right',
        verticalPosition: 'top'
      });
      this.sonar();
    });

    this.servicio.iniciar();
  }

  // Esta pantalla desaparece al cerrar sesión o al recibir un 401
  ngOnDestroy(): void {
    this.servicio.detener();
    this.audio?.close().catch(() => {});
  }

  private async sonar(): Promise<void> {
    try {
      this.audio ??= new AudioContext();
      const pedido = Date.now();
      await this.audio.resume();
      // Si el navegador lo tuvo bloqueado, no suena tarde
      if (Date.now() - pedido > 1000) return;

      const inicio = this.audio.currentTime;
      const tono = this.audio.createOscillator();
      const volumen = this.audio.createGain();
      tono.frequency.value = 880;
      volumen.gain.setValueAtTime(0.2, inicio);
      volumen.gain.exponentialRampToValueAtTime(0.001, inicio + 0.4);
      tono.connect(volumen).connect(this.audio.destination);
      tono.start(inicio);
      tono.stop(inicio + 0.4);
    } catch {
      // Sonido bloqueado o no disponible: el aviso en pantalla ya se mostró
    }
  }
}

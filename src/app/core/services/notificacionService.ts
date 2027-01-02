import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { EMPTY, Subject, Subscription, catchError, exhaustMap, timer } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Notificacion } from '../../models/notificacionModel';
import { AuthService } from './authService';

const INTERVALO_MS = 15000;

@Injectable({
  providedIn: 'root'
})
export class NotificacionService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private apiUrl = `${environment.apiUrl}/notificaciones`;

  private consulta?: Subscription;
  private claveVisto = '';
  private ultimoIdRecibido: number | null = null; // null = aún no hubo primera carga
  private ultimoIdVisto = signal(0);

  readonly notificaciones = signal<Notificacion[]>([]);
  readonly noLeidas = computed(
    () => this.notificaciones().filter(n => n.id > this.ultimoIdVisto()).length
  );

  private nuevasSubject = new Subject<Notificacion[]>();
  /** Emite solo las que llegan después de la primera carga. */
  readonly nuevas$ = this.nuevasSubject.asObservable();

  iniciar(): void {
    this.detener();

    const usuario = this.authService.obtenerUsuarioActual();
    if (!usuario) return;

    this.claveVisto = `hotel_notificacion_vista_${usuario.id}`;
    this.ultimoIdVisto.set(Number(localStorage.getItem(this.claveVisto)) || 0);

    this.consulta = timer(0, INTERVALO_MS).pipe(
      // Si una consulta tarda, no se acumulan otras. Un fallo no detiene las siguientes.
      exhaustMap(() => this.http.get<Notificacion[]>(this.apiUrl).pipe(catchError(() => EMPTY)))
    ).subscribe(lista => this.procesar(lista));
  }

  detener(): void {
    this.consulta?.unsubscribe();
    this.consulta = undefined;
    this.ultimoIdRecibido = null;
    this.notificaciones.set([]);
  }

  esNueva(n: Notificacion): boolean {
    return n.id > this.ultimoIdVisto();
  }

  marcarVistas(): void {
    const masAlto = this.idMasAlto(this.notificaciones());
    if (masAlto > this.ultimoIdVisto()) {
      this.ultimoIdVisto.set(masAlto);
      localStorage.setItem(this.claveVisto, String(masAlto));
    }
  }

  private procesar(lista: Notificacion[]): void {
    const anterior = this.ultimoIdRecibido;
    this.ultimoIdRecibido = Math.max(anterior ?? 0, this.idMasAlto(lista));
    this.notificaciones.set(lista);

    if (anterior === null) return; // Primera carga: sin sonido ni aviso

    const nuevas = lista.filter(n => n.id > anterior);
    if (nuevas.length > 0) {
      this.nuevasSubject.next(nuevas);
    }
  }

  private idMasAlto(lista: Notificacion[]): number {
    return Math.max(0, ...lista.map(n => n.id));
  }
}

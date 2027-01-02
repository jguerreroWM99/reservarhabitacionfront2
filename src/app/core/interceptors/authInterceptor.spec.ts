import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import Swal from 'sweetalert2';
import { vi } from 'vitest';
import { environment } from '../../../environments/environment';
import { routes } from '../../app.routes';
import { Rol } from '../../models/authModel';
import { AuthService } from '../services/authService';
import { authInterceptor } from './authInterceptor';

const api = environment.apiUrl;

function guardarSesion(rol: Rol, token: string | undefined = 'abc'): void {
  sessionStorage.setItem('hotel_usuario', JSON.stringify({ id: 1, nombres: 'A', apellidos: 'B', rol, token }));
}

describe('Sesión y roles', () => {
  let http: HttpClient;
  let mock: HttpTestingController;
  let router: Router;
  let auth: AuthService;
  let aviso: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    sessionStorage.clear();
    aviso = vi.spyOn(Swal, 'fire').mockResolvedValue({} as never);
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting()
      ]
    });
    http = TestBed.inject(HttpClient);
    mock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    auth = TestBed.inject(AuthService);
  });

  afterEach(() => {
    mock.verify();
    vi.restoreAllMocks();
  });

  it('envía el token y no envía X-Rol', () => {
    guardarSesion('ADMIN');
    http.get(`${api}/habitaciones`).subscribe();
    const req = mock.expectOne(`${api}/habitaciones`);
    expect(req.request.headers.get('Authorization')).toBe('Bearer abc');
    expect(req.request.headers.has('X-Rol')).toBe(false);
    req.flush([]);
  });

  it('un error de login llega al componente sin redirigir', () => {
    const navegar = vi.spyOn(router, 'navigate');
    const error = vi.fn();
    auth.login({ username: 'a', password: 'b' }).subscribe({ error });
    const req = mock.expectOne(`${api}/auth/login`);
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({ mensaje: 'Credenciales incorrectas' }, { status: 400, statusText: 'Bad Request' });
    expect(error).toHaveBeenCalledOnce();
    expect(navegar).not.toHaveBeenCalled();
  });

  it('varios 401 cierran la sesión y avisan una sola vez', () => {
    guardarSesion('ADMIN');
    const navegar = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    http.get(`${api}/a`).subscribe();
    http.get(`${api}/b`).subscribe();
    for (const r of ['a', 'b']) {
      mock.expectOne(`${api}/${r}`).flush({}, { status: 401, statusText: 'Unauthorized' });
    }
    expect(auth.estaAutenticado()).toBe(false);
    expect(navegar).toHaveBeenCalledExactlyOnceWith(['/login']);
    expect(aviso).toHaveBeenCalledOnce();
  });

  it('un 403 muestra el mensaje y mantiene la sesión', () => {
    guardarSesion('RECEPCIONISTA');
    const error = vi.fn();
    http.get(`${api}/usuarios`).subscribe({ error });
    mock.expectOne(`${api}/usuarios`).flush({ mensaje: 'Prohibido' }, { status: 403, statusText: 'Forbidden' });
    expect(aviso).toHaveBeenCalledWith(expect.objectContaining({ text: 'Prohibido' }));
    expect(auth.estaAutenticado()).toBe(true);
    expect(error).toHaveBeenCalledOnce();
  });

  it('una sesión antigua sin token no es válida', () => {
    sessionStorage.setItem('hotel_usuario', JSON.stringify({ id: 1, rol: 'ADMIN' }));
    expect(auth.estaAutenticado()).toBe(false);
  });

  it.each([
    ['ADMIN', '/', '/panel-habitaciones'],
    ['LIMPIEZA', '/', '/limpieza'],
    ['LIMPIEZA', '/panel-habitaciones', '/limpieza'],
    ['RECEPCIONISTA', '/usuarios/gestion', '/panel-habitaciones'],
    ['ADMIN', '/usuarios/gestion', '/usuarios/gestion'],
    [null, '/', '/login'],
    [null, '/clientes', '/login']
  ] as [Rol | null, string, string][])('rol %s en %s termina en %s', async (rol, origen, destino) => {
    if (rol) guardarSesion(rol);
    await router.navigateByUrl(origen);
    expect(router.url).toBe(destino);
  });
});

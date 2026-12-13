import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { SesionUsuario } from '../../../../shared/components/sesion-usuario/sesion-usuario';
import { TipoUsuario, UsuarioService } from '../../../../shared/services/usuario.service';
import { PanelPage } from './panel-page';

describe('PanelPage', () => {
  let fixture: ComponentFixture<PanelPage>;
  let datosRuta: { titulo: string; tipo: TipoUsuario };
  let usuarioService: jasmine.SpyObj<UsuarioService>;
  let router: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    datosRuta = { titulo: 'Panel de usuario', tipo: 'normal' };
    usuarioService = jasmine.createSpyObj<UsuarioService>(
      'UsuarioService',
      ['obtenerSesion', 'obtenerRuta', 'cerrarSesion']
    );
    router = jasmine.createSpyObj<Router>('Router', ['navigate']);
    usuarioService.obtenerSesion.and.returnValue({ usuario: 'prueba', tipo: 'normal' });

    await TestBed.configureTestingModule({
      declarations: [PanelPage, SesionUsuario],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { data: datosRuta } }
        },
        { provide: UsuarioService, useValue: usuarioService },
        { provide: Router, useValue: router }
      ]
    }).compileComponents();
  });

  function crearPanel(): void {
    fixture = TestBed.createComponent(PanelPage);
    fixture.detectChanges();
  }

  it('redirects to login when there is no session', () => {
    usuarioService.obtenerSesion.and.returnValue(null);

    crearPanel();

    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('redirects to the panel matching the session role', () => {
    datosRuta.tipo = 'admin';
    usuarioService.obtenerRuta.and.returnValue('/index_usuario');

    crearPanel();

    expect(router.navigate).toHaveBeenCalledWith(['/index_usuario']);
  });

  it('shows the signed-in user when the session role matches the route', () => {
    crearPanel();

    expect(fixture.componentInstance.usuario).toBe('prueba');
    expect(router.navigate).not.toHaveBeenCalled();
  });
});

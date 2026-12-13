import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { SesionUsuario } from '../../../../shared/components/sesion-usuario/sesion-usuario';
import { PartidoService } from '../../../../shared/services/partido.service';
import { TipoUsuario, UsuarioService } from '../../../../shared/services/usuario.service';
import { PanelPage } from './panel-page';

describe('PanelPage', () => {
  let fixture: ComponentFixture<PanelPage>;
  let datosRuta: { titulo: string; tipo: TipoUsuario };
  let usuarioService: jasmine.SpyObj<UsuarioService>;
  let partidoService: jasmine.SpyObj<PartidoService>;
  let router: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    datosRuta = { titulo: 'Panel de usuario', tipo: 'normal' };
    usuarioService = jasmine.createSpyObj<UsuarioService>(
      'UsuarioService',
      ['obtenerSesion', 'obtenerRuta', 'cerrarSesion', 'revocarSesion']
    );
    partidoService = jasmine.createSpyObj<PartidoService>('PartidoService', [
      'listar',
      'crear',
      'modificar',
      'enviarResultado',
      'revisar'
    ]);
    router = jasmine.createSpyObj<Router>('Router', ['navigate']);
    usuarioService.obtenerSesion.and.returnValue({
      usuario: 'prueba',
      tipo: 'normal',
      token: 'token-prueba'
    });
    partidoService.listar.and.returnValue(of([]));

    await TestBed.configureTestingModule({
      declarations: [PanelPage, SesionUsuario],
      imports: [CommonModule, FormsModule],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { data: datosRuta } }
        },
        { provide: UsuarioService, useValue: usuarioService },
        { provide: PartidoService, useValue: partidoService },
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
    expect(partidoService.listar).toHaveBeenCalledWith('token-prueba');
    expect(router.navigate).not.toHaveBeenCalled();
  });
});

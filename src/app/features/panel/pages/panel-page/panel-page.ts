import { HttpErrorResponse } from '@angular/common/http';
import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  EQUIPOS_LIGA,
  Partido,
  PartidoDatos,
  PartidoService,
  ResultadoPartido
} from '../../../../shared/services/partido.service';
import { TipoUsuario, UsuarioService } from '../../../../shared/services/usuario.service';

@Component({
  selector: 'app-panel-page',
  standalone: false,
  templateUrl: './panel-page.html',
  styleUrl: './panel-page.scss'
})
export class PanelPage {
  titulo: string;
  usuario = '';
  tipo: TipoUsuario = 'normal';
  equipos = EQUIPOS_LIGA;
  deportes = ['fútbol', 'baloncesto', 'balonmano', 'voleibol'];
  token = '';
  partidos: Partido[] = [];
  cargando = false;
  error = '';
  mensaje = '';
  editarId: string | null = null;
  datosPartido: PartidoDatos = this.nuevoPartido();
  resultados: Record<string, ResultadoPartido> = {};
  revisiones: Record<string, ResultadoPartido> = {};

  constructor(
    route: ActivatedRoute,
    private usuarioService: UsuarioService,
    private router: Router,
    private partidoService: PartidoService
  ) {
    this.titulo = String(route.snapshot.data['titulo'] ?? '');
    const sesion = this.usuarioService.obtenerSesion();

    if (!sesion) {
      this.router.navigate(['/login']);
      return;
    }

    const tipoRuta = route.snapshot.data['tipo'];
    if (tipoRuta !== sesion.tipo) {
      this.router.navigate([this.usuarioService.obtenerRuta(sesion.tipo)]);
      return;
    }

    this.usuario = sesion.usuario;
    this.tipo = sesion.tipo;
    this.token = sesion.token;
    this.cargarPartidos();
  }

  cerrarSesion(): void {
    this.error = '';
    this.usuarioService.revocarSesion(this.token).subscribe({
      next: () => {
        this.usuarioService.cerrarSesion();
        this.router.navigate(['/login']);
      },
      error: (error: HttpErrorResponse) => {
        if (error.status === 401) {
          this.usuarioService.cerrarSesion();
          this.router.navigate(['/login']);
          return;
        }
        this.error = 'No se pudo cerrar la sesión. Inténtalo de nuevo.';
      }
    });
  }

  guardarPartido(): void {
    this.error = '';
    this.mensaje = '';
    const peticion = this.editarId
      ? this.partidoService.modificar(this.token, this.editarId, this.datosPartido)
      : this.partidoService.crear(this.token, this.datosPartido);

    peticion.subscribe({
      next: () => {
        this.mensaje = this.editarId ? 'Partido modificado.' : 'Partido creado.';
        this.cancelarEdicion();
        this.cargarPartidos();
      },
      error: error => this.mostrarError(error, 'No se pudo guardar el partido.')
    });
  }

  editarPartido(partido: Partido): void {
    this.editarId = partido.id;
    this.datosPartido = {
      deporte: partido.deporte,
      equipoLocal: partido.equipoLocal,
      equipoVisitante: partido.equipoVisitante,
      arbitro: partido.arbitro,
      fecha: partido.fecha,
      ubicacion: partido.ubicacion
    };
  }

  cancelarEdicion(): void {
    this.editarId = null;
    this.datosPartido = this.nuevoPartido();
  }

  enviarResultado(partido: Partido): void {
    this.error = '';
    this.partidoService.enviarResultado(
      this.token,
      partido.id,
      this.resultados[partido.id]
    ).subscribe({
      next: () => {
        this.mensaje = 'Resultado enviado.';
        this.cargarPartidos();
      },
      error: error => this.mostrarError(error, 'No se pudo enviar el resultado.')
    });
  }

  confirmarRevision(partido: Partido): void {
    this.error = '';
    this.partidoService.revisar(
      this.token,
      partido.id,
      this.revisiones[partido.id]
    ).subscribe({
      next: () => {
        this.mensaje = 'Resultado confirmado.';
        this.cargarPartidos();
      },
      error: error => this.mostrarError(error, 'No se pudo confirmar el resultado.')
    });
  }

  fechaPasada(partido: Partido): boolean {
    return new Date(`${partido.fecha}T23:59:59`) < new Date();
  }

  private cargarPartidos(): void {
    this.cargando = true;
    this.partidoService.listar(this.token).subscribe({
      next: partidos => {
        this.partidos = partidos;
        this.partidos.forEach(partido => {
          this.resultados[partido.id] = this.resultados[partido.id] || {
            golesLocal: 0,
            golesVisitante: 0
          };
          this.revisiones[partido.id] = this.revisiones[partido.id] || {
            golesLocal: 0,
            golesVisitante: 0
          };
        });
        this.cargando = false;
      },
      error: error => {
        this.cargando = false;
        this.mostrarError(error, 'No se pudieron cargar los partidos.');
      }
    });
  }

  private mostrarError(error: HttpErrorResponse, mensajePredeterminado: string): void {
    this.error = error.error?.mensaje || mensajePredeterminado;
  }

  private nuevoPartido(): PartidoDatos {
    return {
      deporte: '',
      equipoLocal: '',
      equipoVisitante: '',
      arbitro: '',
      fecha: '',
      ubicacion: ''
    };
  }
}

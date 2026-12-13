import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UsuarioService } from '../../../../shared/services/usuario.service';

@Component({
  selector: 'app-panel-page',
  standalone: false,
  templateUrl: './panel-page.html',
  styleUrl: './panel-page.scss'
})
export class PanelPage {
  titulo: string;
  usuario = '';

  constructor(
    route: ActivatedRoute,
    private usuarioService: UsuarioService,
    private router: Router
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
  }

  cerrarSesion(): void {
    this.usuarioService.cerrarSesion();
    this.router.navigate(['/login']);
  }
}

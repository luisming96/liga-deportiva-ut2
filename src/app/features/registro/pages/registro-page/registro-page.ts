import { HttpErrorResponse } from '@angular/common/http';
import { Component } from '@angular/core';
import { UsuarioService } from '../../../../shared/services/usuario.service';
import { EQUIPOS_LIGA } from '../../../../shared/services/partido.service';

@Component({
  selector: 'app-registro-page',
  standalone: false,
  templateUrl: './registro-page.html',
  styleUrl: './registro-page.scss'
})
export class RegistroPage {
  usuario = '';
  password = '';
  equipo = '';
  equipos = EQUIPOS_LIGA;
  mensaje = '';
  error = '';

  constructor(private usuarioService: UsuarioService) {}

  registrar(): void {
    this.mensaje = '';
    this.error = '';

    this.usuarioService.registrar(this.usuario, this.password, this.equipo).subscribe({
      next: respuesta => {
        this.mensaje = respuesta.mensaje;
        this.usuario = '';
        this.password = '';
        this.equipo = '';
      },
      error: (error: HttpErrorResponse) => {
        this.error = error.status === 409
          ? 'Ese usuario ya está registrado.'
          : 'No se pudo completar el registro.';
      }
    });
  }
}

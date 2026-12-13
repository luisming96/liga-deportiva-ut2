import { HttpErrorResponse } from '@angular/common/http';
import { Component } from '@angular/core';
import { UsuarioService } from '../../../../shared/services/usuario.service';

@Component({
  selector: 'app-registro-page',
  standalone: false,
  templateUrl: './registro-page.html',
  styleUrl: './registro-page.scss'
})
export class RegistroPage {
  usuario = '';
  password = '';
  mensaje = '';
  error = '';

  constructor(private usuarioService: UsuarioService) {}

  registrar(): void {
    this.mensaje = '';
    this.error = '';

    this.usuarioService.registrar(this.usuario, this.password).subscribe({
      next: respuesta => {
        this.mensaje = respuesta.mensaje;
        this.usuario = '';
        this.password = '';
      },
      error: (error: HttpErrorResponse) => {
        this.error = error.status === 409
          ? 'Ese usuario ya está registrado.'
          : 'No se pudo completar el registro.';
      }
    });
  }
}

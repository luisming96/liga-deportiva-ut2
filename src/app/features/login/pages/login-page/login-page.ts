import { HttpErrorResponse } from '@angular/common/http';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { UsuarioService } from '../../../../shared/services/usuario.service';

@Component({
  selector: 'app-login-page',
  standalone: false,
  templateUrl: './login-page.html',
  styleUrl: './login-page.scss'
})
export class LoginPage {
  usuario = '';
  password = '';
  error = '';

  constructor(
    private usuarioService: UsuarioService,
    private router: Router
  ) {}

  iniciarSesion(): void {
    this.error = '';

    this.usuarioService.iniciarSesion(this.usuario, this.password).subscribe({
      next: usuario => {
        this.usuarioService.guardarSesion(usuario);
        this.router.navigate([this.usuarioService.obtenerRuta(usuario.tipo)]);
      },
      error: (error: HttpErrorResponse) => {
        this.error = error.status === 401
          ? 'El usuario o la contraseña no son correctos.'
          : 'No se pudo conectar con el servidor.';
      }
    });
  }
}

import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-sesion-usuario',
  standalone: false,
  templateUrl: './sesion-usuario.html',
  styleUrl: './sesion-usuario.scss'
})
export class SesionUsuario {
  @Input() usuario = '';
  @Output() cerrarSesion = new EventEmitter<void>();
}

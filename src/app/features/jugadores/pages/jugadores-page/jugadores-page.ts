import { Component } from '@angular/core';

@Component({
  selector: 'app-jugadores-page',
  standalone: false,
  templateUrl: './jugadores-page.html',
  styleUrl: './jugadores-page.scss',
})
export class JugadoresPage {
  jugadores = [
    {
      nombre: 'Pablo García',
      equipo: 'Los Halcones',
      posicion: 'Portero',
      dorsal: 1
    },
    {
      nombre: 'Hugo Pérez',
      equipo: 'Canasta Java',
      posicion: 'Base',
      dorsal: 3
    },
    {
      nombre: 'Iván Moreno',
      equipo: 'Pívot Python',
      posicion: 'Portero',
      dorsal: 1
    },
    {
      nombre: 'Adrián Torres',
      equipo: 'Remate Web',
      posicion: 'Colocador',
      dorsal: 2
    }
  ];
}

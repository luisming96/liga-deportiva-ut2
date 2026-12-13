import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export const EQUIPOS_LIGA = [
  'Los Halcones',
  'Canasta Java',
  'Pívot Python',
  'Remate Web'
];

export interface ResultadoPartido {
  golesLocal: number;
  golesVisitante: number;
}

export interface PartidoDatos {
  deporte: string;
  equipoLocal: string;
  equipoVisitante: string;
  arbitro: string;
  fecha: string;
  ubicacion: string;
}

export interface Partido extends PartidoDatos {
  id: string;
  resultadosCapitanes: Record<string, ResultadoPartido>;
  resultadoFinal: ResultadoPartido | null;
  estado: 'programado' | 'pendiente' | 'revision' | 'confirmado';
}

@Injectable({
  providedIn: 'root'
})
export class PartidoService {
  private readonly apiUrl = '/partidos';

  constructor(private http: HttpClient) {}

  listar(token: string): Observable<Partido[]> {
    return this.http.get<Partido[]>(this.apiUrl, { headers: this.headers(token) });
  }

  crear(token: string, datos: PartidoDatos): Observable<Partido> {
    return this.http.post<Partido>(this.apiUrl, datos, { headers: this.headers(token) });
  }

  modificar(token: string, id: string, datos: PartidoDatos): Observable<Partido> {
    return this.http.put<Partido>(`${this.apiUrl}/${id}`, datos, {
      headers: this.headers(token)
    });
  }

  enviarResultado(token: string, id: string, resultado: ResultadoPartido): Observable<Partido> {
    return this.http.post<Partido>(`${this.apiUrl}/${id}/resultados`, resultado, {
      headers: this.headers(token)
    });
  }

  revisar(token: string, id: string, resultado: ResultadoPartido): Observable<Partido> {
    return this.http.put<Partido>(`${this.apiUrl}/${id}/revisar`, resultado, {
      headers: this.headers(token)
    });
  }

  private headers(token: string): HttpHeaders {
    return new HttpHeaders({ Authorization: `Bearer ${token}` });
  }
}

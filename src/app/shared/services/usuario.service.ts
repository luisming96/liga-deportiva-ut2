import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export type TipoUsuario = 'normal' | 'admin' | 'capitan' | 'arbitro';

export interface Usuario {
  usuario: string;
  tipo: TipoUsuario;
}

@Injectable({
  providedIn: 'root'
})
export class UsuarioService {
  private readonly apiUrl = '/usuarios';

  constructor(private http: HttpClient) {}

  registrar(usuario: string, password: string): Observable<{ mensaje: string }> {
    return this.http.post<{ mensaje: string }>(this.apiUrl, { usuario: usuario.trim(), password });
  }

  iniciarSesion(usuario: string, password: string): Observable<Usuario> {
    const headers = new HttpHeaders({ 'x-password': password });
    const params = new HttpParams().set('usuario', usuario.trim());

    return this.http.get<Usuario>(this.apiUrl, { headers, params });
  }

  obtenerRuta(tipo: TipoUsuario): string {
    switch (tipo) {
      case 'admin':
        return '/index_administrador';
      case 'capitan':
        return '/index_capitan';
      case 'arbitro':
        return '/index_arbitro';
      default:
        return '/index_usuario';
    }
  }

  guardarSesion(usuario: Usuario): void {
    sessionStorage.setItem('usuario', usuario.usuario);
    sessionStorage.setItem('tipoUsuario', usuario.tipo);
  }

  obtenerSesion(): Usuario | null {
    const usuario = sessionStorage.getItem('usuario');
    const tipo = sessionStorage.getItem('tipoUsuario');

    if (!usuario || !tipo || !this.esTipoUsuario(tipo)) {
      return null;
    }

    return { usuario, tipo };
  }

  cerrarSesion(): void {
    sessionStorage.removeItem('usuario');
    sessionStorage.removeItem('tipoUsuario');
  }

  private esTipoUsuario(tipo: string): tipo is TipoUsuario {
    return tipo === 'normal' || tipo === 'admin' || tipo === 'capitan' || tipo === 'arbitro';
  }
}

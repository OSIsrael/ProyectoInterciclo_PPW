import { Injectable, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';

import { Api } from './api';

import {
  Credenciales,
  RespuestaAutenticacion,
  UsuarioAutenticado,
  RespuestaPerfil
} from '../modelos/autenticacion';

@Injectable({
  providedIn: 'root'
})
export class Autenticacion {

  private readonly api = inject(Api);


  iniciarSesion(
    credenciales: Credenciales
  ): Observable<RespuestaAutenticacion> {

    return this.api.iniciarSesion(credenciales).pipe(

      tap(respuesta => {
        sessionStorage.setItem(
          'token',
          respuesta.token
        );

        sessionStorage.setItem(
          'usuario',
          JSON.stringify(respuesta.usuario)
        );
      })
    );
  }


  obtenerToken(): string | null {
    return sessionStorage.getItem('token');
  }

  // Obtener el usuario autenticado
  obtenerUsuario(): UsuarioAutenticado | null {

    const usuario = sessionStorage.getItem('usuario');

    return usuario ? JSON.parse(usuario) : null;
  }

  // Comprobar que la sesion exista y no haya expirado
  sesionActiva(): boolean {

    const token = this.obtenerToken();

    if (!token) {
      return false;
    }

    try {

      // Separar las partes del token JWT
      const partes = token.split('.');

      if (partes.length !== 3) {
        this.cerrarSesion();
        return false;
      }

      // Decodificar el contenido del token
      const contenido = partes[1]
        .replace(/-/g, '+')
        .replace(/_/g, '/');

      const datos = JSON.parse(atob(contenido));

      // Obtener la fecha actual en segundos
      const fechaActual = Math.floor(Date.now() / 1000);

      // Comprobar la fecha de expiracion
      if (
        typeof datos.exp !== 'number' ||
        datos.exp <= fechaActual
      ) {
        this.cerrarSesion();
        return false;
      }

      return true;

    } catch {

      // Eliminar la sesion si el token es invalido
      this.cerrarSesion();

      return false;
    }
  }

  cerrarSesion(): void {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('usuario');
  }
  // Consultar los datos actuales del usuario en el servidor
  obtenerPerfil(): Observable<RespuestaPerfil> {

    return this.api.obtenerPerfil();

  }
}

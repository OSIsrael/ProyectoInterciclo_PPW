import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  Credenciales,
  RespuestaAutenticacion,
  RespuestaPerfil
} from '../modelos/autenticacion';

import {
  Equipo,
  NuevoEquipo
} from '../modelos/equipo';

import {
  NuevaIncidencia,
  RespuestaIncidencia,
  Incidencia,
  GestionIncidencia
} from '../modelos/incidencia';

// Estructura de la respuesta del servidor
interface RespuestaBaseDatos {
  mensaje: string;
  version: string;
}

@Injectable({
  providedIn: 'root'
})
export class Api {

  private readonly http = inject(HttpClient);

  private readonly urlApi = 'http://localhost:3000/api';

  // ==========================================
  // CONEXION CON LA BASE DE DATOS
  // ==========================================

  comprobarConexion(): Observable<RespuestaBaseDatos> {

    return this.http.get<RespuestaBaseDatos>(
      `${this.urlApi}/base-datos`
    );
  }

  // ==========================================
  // AUTENTICACION - PERSONA 1
  // ==========================================

  // Enviar credenciales al backend
  iniciarSesion(
    credenciales: Credenciales
  ): Observable<RespuestaAutenticacion> {

    return this.http.post<RespuestaAutenticacion>(
      `${this.urlApi}/autenticacion/login`,
      credenciales
    );
  }

  // Consultar el perfil del usuario autenticado
  obtenerPerfil(): Observable<RespuestaPerfil> {

    return this.http.get<RespuestaPerfil>(
      `${this.urlApi}/autenticacion/perfil`
    );
  }

  // ==========================================
  // GESTION DE EQUIPOS - PERSONA 3
  // ==========================================

  listarEquipos(): Observable<Equipo[]> {

    return this.http.get<Equipo[]>(
      `${this.urlApi}/equipos`
    );
  }

  crearEquipo(equipo: NuevoEquipo, token: string) {

    return this.http.post<{
      mensaje: string;
      codigoEquipo: number
    }>(
      `${this.urlApi}/equipos`,
      equipo,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
  }

  actualizarEquipo(
    id: number,
    equipo: NuevoEquipo,
    token: string
  ) {

    return this.http.put<{ mensaje: string }>(
      `${this.urlApi}/equipos/${id}`,
      equipo,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
  }

  eliminarEquipo(id: number, token: string) {

    return this.http.delete<{ mensaje: string }>(
      `${this.urlApi}/equipos/${id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
  }

  // ==========================================
  // GESTION DE INCIDENCIAS - PERSONA 3
  // ==========================================

  // Enviar los datos del formulario
  crearIncidencia(
    incidencia: NuevaIncidencia,
    token: string
  ): Observable<RespuestaIncidencia> {

    return this.http.post<RespuestaIncidencia>(
      `${this.urlApi}/incidencias`,
      incidencia,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
  }

  // Consultar incidencias siendo administrador
  listarIncidencias(
    token: string
  ): Observable<Incidencia[]> {

    return this.http.get<Incidencia[]>(
      `${this.urlApi}/incidencias`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
  }

  // Actualizar incidencia y equipo
  actualizarIncidencia(
    id: number,
    gestion: GestionIncidencia,
    token: string
  ): Observable<{ mensaje: string }> {

    return this.http.put<{ mensaje: string }>(
      `${this.urlApi}/incidencias/${id}`,
      gestion,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
  }
}

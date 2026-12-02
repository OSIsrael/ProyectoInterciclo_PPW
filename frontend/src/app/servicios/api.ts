import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Notificacion } from '../modelos/notificacion';

import {
  DatosLaboratorio,
  RespuestaLaboratorios,
  RespuestaLaboratorio,
  RespuestaFotografia
} from '../modelos/laboratorio';

import {
  DatosUsuario,
  RespuestaUsuarios,
  RespuestaUsuario
} from '../modelos/usuario';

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
      codigoEquipo: number;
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

  // ==========================================
  // GESTION DE USUARIOS - PERSONA 1
  // ==========================================

  // Listar todos los usuarios
  listarUsuarios(): Observable<RespuestaUsuarios> {

    return this.http.get<RespuestaUsuarios>(
      `${this.urlApi}/usuarios`
    );

  }

  // Consultar un usuario por su codigo
  obtenerUsuario(
    codigo: number
  ): Observable<RespuestaUsuario> {

    return this.http.get<RespuestaUsuario>(
      `${this.urlApi}/usuarios/${codigo}`
    );

  }

  // Registrar un nuevo usuario
  crearUsuario(
    usuario: DatosUsuario
  ): Observable<RespuestaUsuario> {

    return this.http.post<RespuestaUsuario>(
      `${this.urlApi}/usuarios`,
      usuario
    );

  }

  // Actualizar los datos de un usuario
  actualizarUsuario(
    codigo: number,
    usuario: DatosUsuario
  ): Observable<RespuestaUsuario> {

    return this.http.put<RespuestaUsuario>(
      `${this.urlApi}/usuarios/${codigo}`,
      usuario
    );

  }

  // Activar o desactivar un usuario
  cambiarEstadoUsuario(
    codigo: number,
    estado: 'A' | 'I'
  ): Observable<RespuestaUsuario> {

    return this.http.patch<RespuestaUsuario>(
      `${this.urlApi}/usuarios/${codigo}/estado`,
      {
        usu_estado: estado
      }
    );

  }

  // ==========================================
  // GESTION DE LABORATORIOS - PERSONA 1
  // ==========================================

  // Listar todos los laboratorios
  listarLaboratorios(): Observable<RespuestaLaboratorios> {

    return this.http.get<RespuestaLaboratorios>(
      `${this.urlApi}/laboratorios`
    );

  }

  // Consultar un laboratorio por codigo
  obtenerLaboratorio(
    codigo: number
  ): Observable<RespuestaLaboratorio> {

    return this.http.get<RespuestaLaboratorio>(
      `${this.urlApi}/laboratorios/${codigo}`
    );

  }

  // Registrar un laboratorio
  crearLaboratorio(
    laboratorio: DatosLaboratorio
  ): Observable<RespuestaLaboratorio> {

    return this.http.post<RespuestaLaboratorio>(
      `${this.urlApi}/laboratorios`,
      laboratorio
    );

  }

  // Actualizar un laboratorio
  actualizarLaboratorio(
    codigo: number,
    laboratorio: DatosLaboratorio
  ): Observable<RespuestaLaboratorio> {

    return this.http.put<RespuestaLaboratorio>(
      `${this.urlApi}/laboratorios/${codigo}`,
      laboratorio
    );

  }

  // Cambiar el estado de un laboratorio
  cambiarEstadoLaboratorio(
    codigo: number,
    estado: 'D' | 'M'
  ): Observable<RespuestaLaboratorio> {

    return this.http.patch<RespuestaLaboratorio>(
      `${this.urlApi}/laboratorios/${codigo}/estado`,
      {
        lab_estado: estado
      }
    );

  }

  // ==========================================
  // GESTION DE FOTOGRAFIAS - PERSONA 1
  // ==========================================

  // Cargar una fotografia al servidor
  subirFotografia(
    archivo: File
  ): Observable<RespuestaFotografia> {

    const datos = new FormData();

    datos.append('fotografia', archivo);

    return this.http.post<RespuestaFotografia>(
      `${this.urlApi}/laboratorios/fotografias`,
      datos
    );

  }

  // Obtener la fotografia desde el servidor
  obtenerFotografia(nombre: string): Observable<Blob> {

    return this.http.get(
      `${this.urlApi}/laboratorios/fotografias/${encodeURIComponent(nombre)}`,
      {
        responseType: 'blob'
      }
    );

  }

  // ==========================================
  // GESTION DE NOTIFICACIONES - PERSONA 3
  // ==========================================

  // Consultar notificaciones del usuario autenticado
  listarNotificaciones(
    token: string
  ): Observable<Notificacion[]> {

    return this.http.get<Notificacion[]>(
      `${this.urlApi}/notificaciones`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

  }

  // Marcar una notificacion propia como leida
  marcarNotificacionLeida(
    id: number,
    token: string
  ): Observable<{ mensaje: string }> {

    return this.http.patch<{ mensaje: string }>(
      `${this.urlApi}/notificaciones/${id}/leida`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

  }

}

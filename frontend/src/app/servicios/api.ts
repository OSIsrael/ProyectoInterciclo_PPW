
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Notificacion } from '../modelos/notificacion';
import { ReporteOcupacion } from '../modelos/reporte';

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

    iniciarSesion(
        credenciales: Credenciales
    ): Observable<RespuestaAutenticacion> {

        return this.http.post<RespuestaAutenticacion>(
            `${this.urlApi}/autenticacion/login`,
            credenciales
        );
    }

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

    listarUsuarios(): Observable<RespuestaUsuarios> {

        return this.http.get<RespuestaUsuarios>(
            `${this.urlApi}/usuarios`
        );
    }

    obtenerUsuario(
        codigo: number
    ): Observable<RespuestaUsuario> {

        return this.http.get<RespuestaUsuario>(
            `${this.urlApi}/usuarios/${codigo}`
        );
    }

    crearUsuario(
        usuario: DatosUsuario
    ): Observable<RespuestaUsuario> {

        return this.http.post<RespuestaUsuario>(
            `${this.urlApi}/usuarios`,
            usuario
        );
    }

    actualizarUsuario(
        codigo: number,
        usuario: DatosUsuario
    ): Observable<RespuestaUsuario> {

        return this.http.put<RespuestaUsuario>(
            `${this.urlApi}/usuarios/${codigo}`,
            usuario
        );
    }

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

    listarLaboratorios(): Observable<RespuestaLaboratorios> {

        return this.http.get<RespuestaLaboratorios>(
            `${this.urlApi}/laboratorios`
        );
    }

    obtenerLaboratorio(
        codigo: number
    ): Observable<RespuestaLaboratorio> {

        return this.http.get<RespuestaLaboratorio>(
            `${this.urlApi}/laboratorios/${codigo}`
        );
    }

    crearLaboratorio(
        laboratorio: DatosLaboratorio
    ): Observable<RespuestaLaboratorio> {

        return this.http.post<RespuestaLaboratorio>(
            `${this.urlApi}/laboratorios`,
            laboratorio
        );
    }

    actualizarLaboratorio(
        codigo: number,
        laboratorio: DatosLaboratorio
    ): Observable<RespuestaLaboratorio> {

        return this.http.put<RespuestaLaboratorio>(
            `${this.urlApi}/laboratorios/${codigo}`,
            laboratorio
        );
    }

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

    // ==========================================
    // REPORTES - PERSONA 3
    // ==========================================

    obtenerReporteOcupacion(
        desde: string,
        hasta: string,
        token: string
    ): Observable<ReporteOcupacion[]> {

        return this.http.get<ReporteOcupacion[]>(
            `${this.urlApi}/reportes/ocupacion`,
            {
                params: { desde, hasta },
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );
    }

}

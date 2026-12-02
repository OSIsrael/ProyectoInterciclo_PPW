import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Equipo, NuevoEquipo } from '../modelos/equipo';
import { Notificacion } from '../modelos/notificacion';
import { ReporteOcupacion } from '../modelos/reporte';

import {
	Credenciales,
	RespuestaAutenticacion
} from '../modelos/autenticacion';

import {
	NuevaIncidencia,
	RespuestaIncidencia,
	Incidencia,
	GestionIncidencia
} from '../modelos/incidencia';

//estructura de la respuesta del servidor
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

	// Comprobar conexion
	comprobarConexion(): Observable<RespuestaBaseDatos> {
		return this.http.get<RespuestaBaseDatos>(
			`${this.urlApi}/base-datos`
		);
	}

	// Enviar credenciales al backend
	iniciarSesion(
		credenciales: Credenciales
	): Observable<RespuestaAutenticacion> {

		return this.http.post<RespuestaAutenticacion>(
			`${this.urlApi}/autenticacion/login`,
			credenciales
		);
	}

	listarEquipos(): Observable<Equipo[]> {
		return this.http.get<Equipo[]>(`${this.urlApi}/equipos`);
	}

	crearEquipo(equipo: NuevoEquipo, token: string) {
		return this.http.post<{ mensaje: string; codigoEquipo: number }>(
			`${this.urlApi}/equipos`,
			equipo,
			{ headers: { Authorization: `Bearer ${token}` } }
		);
	}

	actualizarEquipo(id: number, equipo: NuevoEquipo, token: string) {
		return this.http.put<{ mensaje: string }>(
			`${this.urlApi}/equipos/${id}`,
			equipo,
			{ headers: { Authorization: `Bearer ${token}` } }
		);
	}

	eliminarEquipo(id: number, token: string) {
		return this.http.delete<{ mensaje: string }>(
			`${this.urlApi}/equipos/${id}`,
			{ headers: { Authorization: `Bearer ${token}` } }
		);
	}

	//envia datos del formulario a traves de post y adjunta token JWT
	crearIncidencia(incidencia: NuevaIncidencia, token: string): 
		Observable<RespuestaIncidencia> {

		return this.http.post<RespuestaIncidencia>(
			`${this.urlApi}/incidencias`, incidencia,
			{ headers: { Authorization: `Bearer ${token}` } }
		);
	}

	//CONSULTAR incidencias siendo ADMIN
	//recupera reportes registrados
	listarIncidencias(token: string): Observable<Incidencia[]> {
		return this.http.get<Incidencia[]>(
			`${this.urlApi}/incidencias`,
			{ headers: { Authorization: `Bearer ${token}` } }
		);
	}

	//ACTUALIZAR incidencia y EQUIPO de la incidencia
	//envia cambios admin al backend
	actualizarIncidencia(id: number,gestion: GestionIncidencia,token: string): 
		Observable<{ mensaje: string }> {

		return this.http.put<{ mensaje: string }>(
			`${this.urlApi}/incidencias/${id}`,gestion,
			{ headers: { Authorization: `Bearer ${token}` } }
		);
	}

	// CONSULTAR notificaciones del usuario autenticado
	listarNotificaciones(token: string): Observable<Notificacion[]> {

		return this.http.get<Notificacion[]>(
			`${this.urlApi}/notificaciones`,
			{ headers: { Authorization: `Bearer ${token}` } }
		);
	}

	// MARCAR una notificacion propia como leida
	marcarNotificacionLeida(
		id: number,
		token: string
	): Observable<{ mensaje: string }> {

		return this.http.patch<{ mensaje: string }>(
			`${this.urlApi}/notificaciones/${id}/leida`,
			{},
			{ headers: { Authorization: `Bearer ${token}` } }
		);
	}

	// CONSULTAR el reporte administrativo de ocupación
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
import {Equipo} from './equipo'

//tipos de datos
export type PrioridadIncidencia = 'B' | 'M' | 'A';//b bajo m medio a alto
export type EstadoIncidencia = 'P' | 'E' | 'R'; //P pendiente  E en revision R resuelta

//registro de incidencias
export interface NuevaIncidencia{
    codigoEquipo: number;
    descripcion: string;
    prioridad: PrioridadIncidencia;
}

export interface RespuestaIncidencia{
    mensaje: string;
    codigoIncidencia: number;
}

//consultar incidencias 
export interface Incidencia{
    inc_codigo: number;
    inc_descripcion: string;
    inc_prioridad: PrioridadIncidencia;
    inc_estado: EstadoIncidencia;
    inc_fecha_reporte: string;
    inc_comentario_admin: string | null;

    usu_codigo: number;
    equ_codigo: number;
    usu_codigo1: number | null; //admin

    equ_codigo_inventario: string;
    equ_tipo: string;
    equ_estado: Equipo['equ_estado'];

    lab_nombre: string;
    reportado_por: string;
}

//actualizacion del ADMIN
export interface GestionIncidencia{
    estadoIncidencia: EstadoIncidencia;
    estadoEquipo: Equipo['equ_estado'];
    comentario: string;
}
export type PrioridadIncidencia = 'B' | 'M' | 'A';

export interface NuevaIncidencia{
    codigoEquipo: number;
    descripcion: string;
    prioridad: PrioridadIncidencia;
}

export interface RespuestaIncidencia{
    mensaje: string;
    codigoIncidencia: number;
}
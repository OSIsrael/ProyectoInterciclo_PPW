export type EstadoLectura = 'S' | 'N'; //si la notificacion fue leida o no

export interface Notificacion {
    not_codigo: number;
    not_tipo: string;
    not_titulo: string;
    not_mensaje: string;
    not_fecha_creacion: string;
    not_leida: EstadoLectura;
    inc_codigo: number | null;
    res_codigo: number | null;
}
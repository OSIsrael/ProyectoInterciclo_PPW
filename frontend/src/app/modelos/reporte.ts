export interface ReporteOcupacion {

    lab_codigo: number;
    lab_nombre: string;
    lab_capacidad: number;
    lab_estado: 'D' | 'M';

    reservas_laboratorio: number;
    reservas_equipo: number;

    horas_puesto_disponibles: number;
    horas_puesto_reservadas: number;

    porcentaje_ocupacion: number | null;
}

export interface ReporteEquipoIncidencias {

    equ_codigo: number;
    equ_codigo_inventario: string;
    equ_tipo: string;
    equ_estado: 'O' | 'D' | 'R';

    lab_nombre: string;

    total_incidencias: number;

    pendientes: number;
    en_proceso: number;
    resueltas: number;

    prioridad_alta: number;
}
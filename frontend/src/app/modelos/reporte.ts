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
// Datos de un laboratorio registrado
export interface Laboratorio {

  lab_codigo: number;
  lab_nombre: string;
  lab_ubicacion: string;
  lab_capacidad: number;
  lab_software_instalado: string;
  lab_foto: string;
  lab_estado: 'D' | 'M';

}

// Datos para registrar o actualizar un laboratorio
export interface DatosLaboratorio {

  lab_nombre: string;
  lab_ubicacion: string;
  lab_capacidad: number;
  lab_software_instalado: string;
  lab_foto: string;
  lab_estado?: 'D' | 'M';

}

// Respuesta al listar laboratorios
export interface RespuestaLaboratorios {

  laboratorios: Laboratorio[];

}

// Respuesta de una operacion individual
export interface RespuestaLaboratorio {

  mensaje?: string;
  laboratorio: Laboratorio;

}

// Respuesta de la carga de una fotografia
export interface RespuestaFotografia {

  mensaje: string;
  lab_foto: string;

}

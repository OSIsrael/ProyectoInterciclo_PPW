export interface Equipo{
    equ_codigo: number;
    equ_codigo_inventario: string;
    equ_tipo: string;
    equ_estado: 'O' | 'D' | 'R'; 
    lab_codigo: number;
    lab_nombre: string;
}

/* O para OPERATIVO
D para DAÑADO
R para EN_REPARACION */

export interface NuevoEquipo{
  codigoInventario: string;
  tipo: string;
  estado: Equipo['equ_estado'];
  codigoLaboratorio: number;
}
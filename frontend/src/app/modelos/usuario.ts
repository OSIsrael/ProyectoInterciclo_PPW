// Datos de un usuario registrado
export interface Usuario {

  usu_codigo: number;
  usu_nombre: string;
  usu_apellido: string;
  usu_correo: string;
  usu_username: string;
  usu_rol: 'A' | 'D' | 'E';
  usu_estado: 'A' | 'I';
  usu_fecha_creacion: string;
  usu_codigo1: number | null;

}

// Datos para registrar o actualizar un usuario
export interface DatosUsuario {

  usu_nombre: string;
  usu_apellido: string;
  usu_correo: string;
  usu_username: string;
  usu_rol: 'A' | 'D' | 'E';
  contrasena?: string;

}

// Respuesta al listar usuarios
export interface RespuestaUsuarios {

  usuarios: Usuario[];

}

// Respuesta al consultar, crear o actualizar un usuario
export interface RespuestaUsuario {

  mensaje?: string;
  usuario: Usuario;

}

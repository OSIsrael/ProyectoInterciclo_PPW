const usuariosServicio = require('../servicios/usuarios_servicio');

// ==========================================
// FUNCIONES AUXILIARES
// ==========================================

// Enviar el resultado del servicio como respuesta HTTP
function enviarRespuesta(respuesta, resultado) {

    const { estado, ...datos } = resultado;

    return respuesta.status(estado).json(datos);
}

// Controlar errores internos del servidor
function manejarError(respuesta, error) {

    // Controlar restricciones de valores unicos en SQLite
    if (error.message.includes('UNIQUE constraint failed')) {

        return respuesta.status(409).json({
            mensaje: 'El correo o nombre de usuario ya esta registrado'
        });
    }

    console.error('Error en gestion de usuarios:', error.message);

    return respuesta.status(500).json({
        mensaje: 'Error interno del servidor'
    });
}

// ==========================================
// LISTAR USUARIOS
// ==========================================

function listarUsuarios(solicitud, respuesta) {

    try {

        const resultado = usuariosServicio.listarUsuarios();

        return enviarRespuesta(respuesta, resultado);

    } catch (error) {

        return manejarError(respuesta, error);
    }
}

// ==========================================
// CONSULTAR USUARIO POR CODIGO
// ==========================================

function obtenerUsuario(solicitud, respuesta) {

    try {

        const codigo = Number(solicitud.params.codigo);

        const resultado = usuariosServicio.obtenerUsuario(codigo);

        return enviarRespuesta(respuesta, resultado);

    } catch (error) {

        return manejarError(respuesta, error);
    }
}

// ==========================================
// CREAR USUARIO
// ==========================================

async function crearUsuario(solicitud, respuesta) {

    try {

        const datos = solicitud.body;

        // Obtener el codigo del administrador autenticado
        const codigoCreador = solicitud.usuario.usu_codigo;

        const resultado = await usuariosServicio.crearUsuario(
            datos,
            codigoCreador
        );

        return enviarRespuesta(respuesta, resultado);

    } catch (error) {

        return manejarError(respuesta, error);
    }
}

// ==========================================
// ACTUALIZAR USUARIO
// ==========================================

async function actualizarUsuario(solicitud, respuesta) {

    try {

        const codigo = Number(solicitud.params.codigo);

        const datos = solicitud.body;

        const codigoAdministrador = solicitud.usuario.usu_codigo;

        const resultado = await usuariosServicio.actualizarUsuario(
            codigo,
            datos,
            codigoAdministrador
        );

        return enviarRespuesta(respuesta, resultado);

    } catch (error) {

        return manejarError(respuesta, error);
    }
}

// ==========================================
// ACTIVAR O DESACTIVAR USUARIO
// ==========================================

function cambiarEstado(solicitud, respuesta) {

    try {

        const codigo = Number(solicitud.params.codigo);

        const estadoUsuario = solicitud.body?.usu_estado;

        const codigoAdministrador = solicitud.usuario.usu_codigo;

        const resultado = usuariosServicio.cambiarEstado(
            codigo,
            estadoUsuario,
            codigoAdministrador
        );

        return enviarRespuesta(respuesta, resultado);

    } catch (error) {

        return manejarError(respuesta, error);
    }
}

// ==========================================
// EXPORTAR FUNCIONES
// ==========================================

module.exports = {
    listarUsuarios,
    obtenerUsuario,
    crearUsuario,
    actualizarUsuario,
    cambiarEstado
};
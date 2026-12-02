const laboratoriosServicio = require(
    '../servicios/laboratorios_servicio'
);
const path = require('path');
const fs = require('fs');

const { directorioFotografias } = require(
    '../seguridad/fotografias_middleware'
);

// ==========================================
// FUNCIONES AUXILIARES
// ==========================================

// Enviar el resultado como respuesta HTTP
function enviarRespuesta(respuesta, resultado) {

    const { estado, ...datos } = resultado;

    return respuesta.status(estado).json(datos);

}

// Manejar errores internos del servidor
function manejarError(respuesta, error) {

    console.error(
        'Error en gestion de laboratorios:',
        error.message
    );

    return respuesta.status(500).json({

        mensaje: 'Error interno del servidor'

    });

}

// ==========================================
// LISTAR LABORATORIOS
// ==========================================

function listarLaboratorios(solicitud, respuesta) {

    try {

        const resultado =
            laboratoriosServicio.listarLaboratorios();

        return enviarRespuesta(respuesta, resultado);

    } catch (error) {

        return manejarError(respuesta, error);

    }

}

// ==========================================
// CONSULTAR LABORATORIO POR CODIGO
// ==========================================

function obtenerLaboratorio(solicitud, respuesta) {

    try {

        const codigo = Number(solicitud.params.codigo);

        const resultado =
            laboratoriosServicio.obtenerLaboratorio(codigo);

        return enviarRespuesta(respuesta, resultado);

    } catch (error) {

        return manejarError(respuesta, error);

    }

}

// ==========================================
// REGISTRAR LABORATORIO
// ==========================================

function crearLaboratorio(solicitud, respuesta) {

    try {

        const datos = solicitud.body;

        const resultado =
            laboratoriosServicio.crearLaboratorio(datos);

        return enviarRespuesta(respuesta, resultado);

    } catch (error) {

        return manejarError(respuesta, error);

    }

}

// ==========================================
// ACTUALIZAR LABORATORIO
// ==========================================

function actualizarLaboratorio(solicitud, respuesta) {

    try {

        const codigo = Number(solicitud.params.codigo);

        const datos = solicitud.body;

        const resultado =
            laboratoriosServicio.actualizarLaboratorio(
                codigo,
                datos
            );

        return enviarRespuesta(respuesta, resultado);

    } catch (error) {

        return manejarError(respuesta, error);

    }

}

// ==========================================
// CAMBIAR ESTADO DEL LABORATORIO
// ==========================================

function cambiarEstado(solicitud, respuesta) {

    try {

        const codigo = Number(solicitud.params.codigo);

        const estadoLaboratorio =
            solicitud.body?.lab_estado;

        const resultado =
            laboratoriosServicio.cambiarEstado(
                codigo,
                estadoLaboratorio
            );

        return enviarRespuesta(respuesta, resultado);

    } catch (error) {

        return manejarError(respuesta, error);

    }

}
// Registrar la fotografia cargada
function subirFotografia(solicitud, respuesta) {

    return respuesta.status(201).json({

        mensaje: 'Fotografia cargada correctamente',

        lab_foto: solicitud.nombreFotografia

    });

}
// Obtener la fotografia de un laboratorio
function obtenerFotografia(solicitud, respuesta) {

    const nombreArchivo = solicitud.params.nombre;

    // Validar el nombre y la extension del archivo
    const formatoValido =
        /^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/i;

    if (!formatoValido.test(nombreArchivo)) {

        return respuesta.status(400).json({
            mensaje: 'Nombre de fotografia no valido'
        });

    }

    const rutaArchivo = path.join(
        directorioFotografias,
        nombreArchivo
    );

    // Comprobar que el archivo exista
    if (!fs.existsSync(rutaArchivo)) {

        return respuesta.status(404).json({
            mensaje: 'Fotografia no encontrada'
        });

    }

    // Configurar las cabeceras de seguridad
    respuesta.setHeader(
        'X-Content-Type-Options',
        'nosniff'
    );

    respuesta.setHeader(
        'Cache-Control',
        'private, no-store'
    );

    // Enviar la fotografia al cliente
    return respuesta.sendFile(rutaArchivo, (error) => {

        if (error && !respuesta.headersSent) {

            return respuesta.status(
                error.statusCode === 404 ? 404 : 500
            ).json({
                mensaje: 'No se pudo obtener la fotografia'
            });

        }

        if (error && respuesta.headersSent) {

            respuesta.destroy();

        }

    });
}

// ==========================================
// EXPORTAR FUNCIONES
// ==========================================

module.exports = {

    listarLaboratorios,
    obtenerLaboratorio,
    crearLaboratorio,
    actualizarLaboratorio,
    cambiarEstado,
    subirFotografia,
    obtenerFotografia

};
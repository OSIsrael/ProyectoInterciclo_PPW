const express = require('express');
const notificaciones = require('../repositorios/notificaciones');

const { verificarToken } = require('../seguridad/autenticacion_middleware');

const router = express.Router();

//consultar las notificaciones del usuario autenticado
router.get('/', verificarToken, (solicitud, respuesta) => {

    try {
        const lista = notificaciones.listarPorUsuario(
            solicitud.usuario.usu_codigo
        );

        return respuesta.json(lista);

    } catch (error) {
        console.error(error);

        return respuesta.status(500).json({
            mensaje: 'No se pudieron consultar las notificaciones.'
        });
    }
});

//funcion para MARCAR una NOTIFICACION como LEIDA
router.patch('/:id/leida', verificarToken, (solicitud, respuesta) => {

    const codigo = Number(solicitud.params.id);

    if (!Number.isSafeInteger(codigo) || codigo < 1) {
        return respuesta.status(400).json({mensaje: 'Código de notificación inválido.'});
    }

    try {
        const actualizado = notificaciones.marcarComoLeida(
            codigo,solicitud.usuario.usu_codigo
        );

        if (!actualizado) {
            return respuesta.status(404).json({mensaje: 'Notificación no encontrada.'});
        }

        return respuesta.json({mensaje: 'Notificación marcada como leída.'});

    } catch (error) {
        console.error(error);

        return respuesta.status(500).json({mensaje: 'No se pudo actualizar la notificación.'});
    }
});

module.exports = router;
const express = require('express');
const reportes = require('../repositorios/reportes');

const {
    verificarToken
} = require('../seguridad/autenticacion_middleware');

const {
    permitirRoles
} = require('../seguridad/autorizacion_middleware');

const router = express.Router();

// Consultar ocupación: acceso exclusivo del administrador
router.get(
    '/ocupacion',
    verificarToken,
    permitirRoles('A'),
    (solicitud, respuesta) => {

        const { desde, hasta } = solicitud.query;

        try {

            const reporte = reportes.obtenerOcupacion(
                desde,
                hasta
            );

            return respuesta.json(reporte);

        } catch (error) {

            if (error instanceof RangeError) {
                return respuesta.status(400).json({
                    mensaje: error.message
                });
            }

            console.error(error);

            return respuesta.status(500).json({
                mensaje: 'No se pudo generar el reporte de ocupación.'
            });
        }
    }
);

//reporte de equipos con + incidencias
//UNICAMENTE PARA ADMIN
router.get(
    '/equipos-incidencias',
    verificarToken,
    permitirRoles('A'),
    (solicitud, respuesta) => {

        try {
            const reporte = reportes.obtenerEquiposConMasIncidencias();
            return respuesta.json(reporte);

        } catch (error) {

            console.error(error);

            return respuesta.status(500).json({
                mensaje: 'No se pudo generar el reporte de equipos con incidencias.'
            });
        }
    }
);

module.exports = router;
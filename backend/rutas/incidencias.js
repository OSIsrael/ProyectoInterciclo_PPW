const express = require('express');
const incidencias = require('../repositorios/incidencias');
const equipos = require('../repositorios/equipos');

const {verificarToken} = require('../seguridad/autenticacion_middleware');
const {permitirRoles} = require('../seguridad/autorizacion_middleware');

const router = express.Router();

//REGISTRO DE INCIDENCIAS
//D docente E estudiante
router.post('/', verificarToken, permitirRoles('D', 'E'), (solicitud, respuesta) =>{
    const {codigoEquipo, descripcion, prioridad} = solicitud.body ?? {};

    if (!Number.isSafeInteger(codigoEquipo) || codigoEquipo < 1){
        return respuesta.status(400).json({mensaje: 'Selecciona un equipo válido.'});
    }

    if (typeof descripcion !== 'string' || !descripcion.trim()){
        return respuesta.status(400).json({mensaje: 'Describe el problema del equipo.'});
    }
    //B bajo  M medio  A alta
    if (!['B', 'M', 'A'].includes(prioridad)){
        return respuesta.status(400).json({mensaje: 'Selecciona una prioridad válida.'});
    }

    try {
        if (!equipos.buscarPorCodigo(codigoEquipo)){
            return respuesta.status(404).json({mensaje: 'El equipo no existe.'});
        }

        const codigoIncidencia = incidencias.crearIncidencia(
            codigoEquipo,
            solicitud.usuario.usu_codigo,
            descripcion.trim(),
            prioridad
        );

        return respuesta.status(201).json({
            mensaje: 'Incidencia registrada correctamente.',codigoIncidencia});

    }catch (error){
        console.error(error);

        return respuesta.status(500).json({ mensaje: 'No se pudo registrar la incidencia.'});
    }
});

module.exports = router;


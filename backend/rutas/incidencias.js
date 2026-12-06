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

        const codigoIncidencia = incidencias.registrarConAlerta(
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

//listar las incidencias como ADMIN
router.get('/', verificarToken, permitirRoles('A'), (solicitud, respuesta) => {
    try{
        const lista = incidencias.listarIncidencias();
        return respuesta.json(lista);
    }catch (error){
        console.error(error);
        return respuesta.status(500).json({
            mensaje: 'No se pudieron consultar las incidencias.'
        });
    }
});

//gestionar UNA incidencia y ESTADO del equipo como ADMIN
router.put('/:id', verificarToken, permitirRoles('A'), (solicitud, respuesta) => {
    const codigoIncidencia = Number(solicitud.params.id);

    if (!Number.isSafeInteger(codigoIncidencia) || codigoIncidencia < 1) {
        return respuesta.status(400).json({
            mensaje: 'Código de incidencia inválido.'
        });
    }
    
    const{estadoIncidencia,estadoEquipo,comentario} = solicitud.body ?? {};

    //P pendiente   E en revision  R resuelta
    if(!['P', 'E', 'R'].includes(estadoIncidencia)){
        return respuesta.status(400).json({
            mensaje: 'Estado de incidencia inválido.'
        });
    }

    //O OPERATIVO   D DAÑADO  R en REPARACION
    if (!['O', 'D', 'R'].includes(estadoEquipo)) {
        return respuesta.status(400).json({
            mensaje: 'Estado de equipo inválido.'
        });
    }

    if (typeof comentario !== 'string') {
        return respuesta.status(400).json({
            mensaje: 'Comentario administrativo inválido.'
        });
    }

    try{
        const actualizado = incidencias.actualizarGestion(
            codigoIncidencia,estadoIncidencia,estadoEquipo,comentario.trim() || null,
            solicitud.usuario.usu_codigo
        );

        if (!actualizado) {
            return respuesta.status(404).json({
                mensaje: 'Incidencia no encontrada.'
            });
        }

        return respuesta.json({
            mensaje: 'Incidencia y equipo actualizados correctamente.'
        });
    }catch (error) {
    if (error.code === 'INCIDENCIAS_ACTIVAS') {
        return respuesta.status(409).json({mensaje: error.message});
    }
    console.error(error);

    return respuesta.status(500).json({mensaje: 'No se pudo actualizar la incidencia.'});
}
});

module.exports = router;


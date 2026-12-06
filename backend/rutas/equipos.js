/* aqui conectamos a listarEquipos() con express
cuando se abre http://localhost:3000/api/equipos podemos ver los
equipos cargados */ 

const express = require('express');
const equipos = require('../repositorios/equipos');
const router = express.Router();

const {verificarToken} = require('../seguridad/autenticacion_middleware');
const {permitirRoles} = require('../seguridad/autorizacion_middleware');
const soloAdministrador = [verificarToken, permitirRoles('A')];

router.get(
    '/',
    verificarToken,
    permitirRoles('A', 'D', 'E'),
    (solicitud, respuesta) => {
        try {
            const lista = equipos.listarEquipos();
            return respuesta.json(lista);

        } catch (error) {
            console.error(error);

            return respuesta.status(500).json({
                mensaje: 'No se pudo consultar el inventario de equipos.'
            });
        }
    }
);

//agregamos la ruta POST para cuando admin CREA un nuevo equipo
router.post('/', soloAdministrador, (solicitud,respuesta) => {
    const {codigoInventario, tipo, estado, codigoLaboratorio} =solicitud.body ?? {};

    if(typeof codigoInventario !== 'string' || !codigoInventario.trim() ||
        typeof tipo !== 'string' || !tipo.trim()){
        return respuesta.status(400).json({ mensaje: 'Escribe el codigo de inventario y el tipo de equipo por agregar.'});
    }

    if(!['O', 'D', 'R'].includes(estado)){
        return respuesta.status(400).json({mensaje: 'El estado debe ser O (OPERATIVO), D(DAÑAD0) o R(EN REPARACION).'});
    }

    if(!Number.isInteger(codigoLaboratorio) || codigoLaboratorio < 1){
        return respuesta.status(400).json({mensaje:'El código del laboratorio debe ser un número entero positivo.'});
    }

    try{
        const codigoEquipo = equipos.crearEquipo(
            codigoInventario.trim(), tipo.trim(), estado, codigoLaboratorio
        );

        return respuesta.status(201).json({ mensaje:'Equipo registrado correctamente', codigoEquipo});

    }catch(error){
        if (error.errcode === 2067) {
            return respuesta.status(409).json({mensaje: 'Ya existe un equipo con ese código de inventario.'});
        }

        if (error.errcode === 787) {
            return respuesta.status(400).json({mensaje: 'El laboratorio indicado NO existe.'});
        }

        console.error(error);
        return respuesta.status(500).json({mensaje: 'Ocurrió un error al registrar el equipo.'});
    }
});

//agregamos PUT que es para cuando ADMIN actualiza equipos
router.put('/:id', soloAdministrador, (solicitud,respuesta)=>{
    const codigoEquipo = Number(solicitud.params.id);
    const{codigoInventario, tipo, estado, codigoLaboratorio} = solicitud.body ?? {};

    if(!Number.isSafeInteger(codigoEquipo) || codigoEquipo <1){
        return respuesta.status(400).json({mensaje: 'Código de equipo inválido.'});
    }

    if (typeof codigoInventario !== 'string' || !codigoInventario.trim() ||
        typeof tipo !== 'string' || !tipo.trim()) {
        
        return respuesta.status(400).json({mensaje: 'Escribe el inventario y el tipo para actualizar su información.' });
    }

    if (!['O', 'D', 'R'].includes(estado)) {
        return respuesta.status(400).json({mensaje: 'El estado debe ser O (OPERATIVO), D(DAÑAD0) o R(EN REPARACION).' });
    }

    if (!Number.isInteger(codigoLaboratorio) || codigoLaboratorio < 1) {
        return respuesta.status(400).json({mensaje: 'Código de laboratorio inválido.'});
    }

    try{
        const equipoActual = equipos.buscarPorCodigo(codigoEquipo);

        if (!equipoActual) {
            return respuesta.status(404).json({
                mensaje: 'Equipo no encontrado.'
            });
        }

        if (
            equipoActual.lab_codigo !== codigoLaboratorio &&
            equipos.tieneReservasAsociadas(codigoEquipo)
        ) {
            return respuesta.status(409).json({
                mensaje: 'No se puede trasladar el equipo porque tiene reservas asociadas.'
            });
        }

        if (equipoActual.equ_estado !== 'O' && estado === 'O' &&
            equipos.tieneIncidenciasActivas(codigoEquipo)
        ) {
            return respuesta.status(409).json({
                mensaje: 'No se puede colocar el equipo como operativo porque tiene incidencias sin resolver.'
            });
        }

        const cambios = equipos.actualizarEquipo(codigoEquipo, codigoInventario.trim(), tipo.trim(), estado, codigoLaboratorio);

        if(cambios === 0){
            return respuesta.status(404).json({mensaje: 'Equipo no encontrado.'});
        }
        return respuesta.json({ mensaje: 'Equipo actualizado correctamente.' });

    }catch (error){
        if (error.errcode === 2067) {
            return respuesta.status(409).json({ mensaje: 'Ese inventario pertenece a otro equipo.' });
        }

        if (error.errcode === 787) {
            return respuesta.status(400).json({ mensaje: 'El laboratorio indicado no existe.' });
        }

        console.error(error);
        return respuesta.status(500).json({ mensaje: 'Ocurrió un error al actualizar el equipo.' });
    }
});

router.delete('/:id', soloAdministrador, (solicitud, respuesta) => {
    const codigoEquipo = Number(solicitud.params.id);

    if (!Number.isSafeInteger(codigoEquipo) || codigoEquipo < 1) {
        return respuesta.status(400).json({ mensaje: 'Código de equipo inválido.' });
    }

    try {
        const cambios = equipos.eliminarEquipo(codigoEquipo);

        if (cambios === 0) {
            return respuesta.status(404).json({mensaje: 'Equipo no encontrado.' });
        }

        return respuesta.json({ mensaje: 'Equipo eliminado correctamente.' });

    } catch (error){
        if (error.errcode === 787) {
            return respuesta.status(409).json({
                mensaje: 'El equipo tiene reservas o incidencias asociadas.'
            });
        }

        console.error(error);
        return respuesta.status(500).json({ mensaje: 'Ocurrió un error al eliminar el equipo.' });
    }
});

module.exports = router;
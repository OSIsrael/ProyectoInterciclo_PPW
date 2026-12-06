const baseDatos = require('../base_datos/conexion');
const notificaciones = require('./notificaciones');

//cuando queremos listar un lab especifico
function listarPorLaboratorio(codigoLaboratorio){
    const consulta = baseDatos.prepare(`
        SELECT equ_codigo, equ_codigo_inventario, equ_tipo, equ_estado
        FROM GRL_EQUIPOS WHERE lab_codigo = ?
        ORDER BY equ_codigo_inventario
    `);
    return consulta.all(codigoLaboratorio);
}

function buscarPorInventario(codigoInventario){
    const consulta = baseDatos.prepare(`
        SELECT equ_codigo, equ_codigo_inventario, equ_tipo, equ_estado, lab_codigo
        FROM GRL_EQUIPOS WHERE equ_codigo_inventario = ?
    `);

    return consulta.get(codigoInventario);
}

//buscar un equipo en especifico en la BD
//antes de registrar una incidencia
function buscarPorCodigo(codigoEquipo) {
    const consulta = baseDatos.prepare(`
        SELECT equ_codigo, lab_codigo, equ_estado
        FROM GRL_EQUIPOS WHERE equ_codigo = ?
    `);
    return consulta.get(codigoEquipo);
}

function crearEquipo(codigoInventario, tipo, estado, codigoLaboratorio){
    const consulta = baseDatos.prepare(`
        INSERT INTO GRL_EQUIPOS(
            equ_codigo_inventario, equ_tipo, equ_estado, lab_codigo
        )
        VALUES(?, ?, ?, ?)
    `);
    const resultado = consulta.run(codigoInventario, tipo, estado, codigoLaboratorio);
    return resultado.lastInsertRowid;
}

//para que admin pueda ver el inventario completo 
function listarEquipos(){
    const consulta = baseDatos.prepare(`
        SELECT e.equ_codigo, e.equ_codigo_inventario, e.equ_tipo, e.equ_estado,
            e.lab_codigo, l.lab_nombre
        FROM GRL_EQUIPOS e INNER JOIN GRL_LABORATORIOS l on e.lab_codigo = l.lab_codigo
        ORDER BY l.lab_nombre, e.equ_codigo_inventario
    `);
    return consulta.all();
}

//funcion para que admin pueda editar/actualizar info de equipos
function actualizarEquipo(codigoEquipo,codigoInventario,tipo,estado,codigoLaboratorio){
    baseDatos.exec('BEGIN IMMEDIATE');

    try {
        const equipoActual = buscarPorCodigo(codigoEquipo);

        if (!equipoActual){
            baseDatos.exec('ROLLBACK');
            return 0;
        }

        const consulta = baseDatos.prepare(`
            UPDATE GRL_EQUIPOS
            SET equ_codigo_inventario = ?,
                equ_tipo = ?,
                equ_estado = ?,
                lab_codigo = ?
            WHERE equ_codigo = ?
        `);

        const resultado = consulta.run(
            codigoInventario,
            tipo,
            estado,
            codigoLaboratorio,
            codigoEquipo
        );

        notificarReservasAfectadas(codigoEquipo,equipoActual.equ_estado,estado);

        baseDatos.exec('COMMIT');
        return resultado.changes;

    } catch (error){
        if (baseDatos.isTransaction) {
            baseDatos.exec('ROLLBACK');
        }
        throw error;
    }
}

//funcion para eliminar un equipo el ADMIN
function eliminarEquipo(codigoEquipo) {
    const consulta = baseDatos.prepare(`
        DELETE FROM GRL_EQUIPOS WHERE equ_codigo = ?
    `);
    return consulta.run(codigoEquipo).changes;
}

//Actualizar el estado de UN equipo
function actualizarEstadoEquipo(codigoEquipo, estado) {
    const equipoActual = buscarPorCodigo(codigoEquipo);

    if (!equipoActual) {
        return 0;
    }

    const consulta = baseDatos.prepare(`
        UPDATE GRL_EQUIPOS SET equ_estado = ? WHERE equ_codigo = ?
    `);

    const resultado = consulta.run(estado,codigoEquipo);

    if (resultado.changes > 0) {
        notificarReservasAfectadas(codigoEquipo,equipoActual.equ_estado,estado);
    }
    return resultado.changes;
}

function tieneReservasAsociadas(codigoEquipo) {
    const consulta = baseDatos.prepare(`
        SELECT 1 FROM GRL_RESERVAS
        WHERE equ_codigo = ?
        LIMIT 1
    `);
    return Boolean(consulta.get(codigoEquipo));
}

function tieneIncidenciasActivas(codigoEquipo) {
    const consulta = baseDatos.prepare(`
        SELECT 1 FROM GRL_INCIDENCIAS
        WHERE equ_codigo = ?
            AND inc_estado IN ('P', 'E')
        LIMIT 1
    `);
    return Boolean(consulta.get(codigoEquipo));
}

function notificarReservasAfectadas(codigoEquipo,estadoAnterior,estadoNuevo){
    // Solo notificar cuando un equipo deja de estar operativo
    if (estadoAnterior !== 'O' || !['D', 'R'].includes(estadoNuevo)){
        return;
    }

    const reservas = baseDatos.prepare(`
        SELECT r.res_codigo,
               r.usu_codigo,
               r.res_fecha_hora_inicio,
               e.equ_codigo_inventario
        FROM GRL_RESERVAS r
        INNER JOIN GRL_EQUIPOS e
            ON r.equ_codigo = e.equ_codigo
        WHERE r.equ_codigo = ?
            AND r.res_tipo = 'E'
            AND r.res_estado = 'A'
            AND datetime(r.res_fecha_hora_inicio) > datetime('now', 'localtime')
    `).all(codigoEquipo);

    for (const reserva of reservas) {
        notificaciones.crearNotificacion({
            codigoUsuario: reserva.usu_codigo,
            tipo: 'EQUIPO_NO_DISPONIBLE',
            titulo: 'Equipo reservado no disponible',
            mensaje:
                `El equipo ${reserva.equ_codigo_inventario} ` +
                `de tu reserva #${reserva.res_codigo} ` +
                `ya no se encuentra operativo. ` +
                `Cancela tu reserva desde el historial ` +
                `y selecciona otro equipo disponible.`,
            codigoReserva: reserva.res_codigo
        });
    }
}

module.exports = 
{listarPorLaboratorio, 
buscarPorInventario, 
crearEquipo, 
listarEquipos,
actualizarEquipo,
eliminarEquipo,
buscarPorCodigo,
actualizarEstadoEquipo,
tieneReservasAsociadas,
tieneIncidenciasActivas,
notificarReservasAfectadas};


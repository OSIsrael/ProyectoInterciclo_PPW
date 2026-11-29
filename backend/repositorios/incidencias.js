const baseDatos = require('../base_datos/conexion');
const equipos = require('./equipos');

function crearIncidencia(codigoEquipo, codigoUsuario, descripcion, prioridad) {
    const consulta = baseDatos.prepare(`
        INSERT INTO GRL_INCIDENCIAS(
            equ_codigo, usu_codigo, inc_descripcion, inc_prioridad, inc_estado  
        )
        VALUES (?,?,?,?,'P')
    `);

    const resultado = consulta.run(codigoEquipo, codigoUsuario, descripcion, prioridad);
    return resultado.lastInsertRowid;
}

function listarPorEquipo(codigoEquipo) {
    const consulta = baseDatos.prepare(`
        SELECT inc_codigo, inc_descripcion, inc_prioridad, inc_estado, inc_fecha_reporte,
            usu_codigo
        FROM GRL_INCIDENCIAS WHERE equ_codigo = ?
        ORDER BY inc_fecha_reporte DESC, inc_codigo DESC
    `);
    return consulta.all(codigoEquipo);
}

//recuperamos incidencias con info de equipos, lab y usuarios
//mas recientes aparecen al comienzo
function listarIncidencias() {
    const consulta = baseDatos.prepare(`
        SELECT i.*, e.equ_codigo_inventario, e.equ_tipo, e.equ_estado, l.lab_nombre,
        u.usu_nombre || ' ' || u.usu_apellido AS reportado_por
        FROM GRL_INCIDENCIAS i 
        INNER JOIN GRL_EQUIPOS e ON i.equ_codigo = e.equ_codigo
        INNER JOIN GRL_LABORATORIOS l ON e.lab_codigo = l.lab_codigo
        INNER JOIN GRL_USUARIOS u ON i.usu_codigo = u.usu_codigo
        ORDER BY i.inc_fecha_reporte DESC, i.inc_codigo DESC
    `)
    return consulta.all();
}

//usa una transaccion SQL para actualizar 2 tablas relacionadas en la operacion
function actualizarGestion(codigoIncidencia, estadoIncidencia, estadoEquipo,
    comentario, codigoAdmin) {
    baseDatos.exec('BEGIN IMMEDIATE');
    try {
        const incidencia = baseDatos.prepare(`
            SELECT equ_codigo FROM GRL_INCIDENCIAS  WHERE inc_codigo = ?
        `).get(codigoIncidencia);

        if (!incidencia) {
            baseDatos.exec('ROLLBACK');
            return false;
        }

        baseDatos.prepare(`
            UPDATE GRL_INCIDENCIAS SET inc_estado = ?, inc_comentario_admin = ?,
                usu_codigo1 = ?
            WHERE inc_codigo = ?
        `).run(estadoIncidencia, comentario, codigoAdmin, codigoIncidencia);

        const cambios = equipos.actualizarEstadoEquipo(incidencia.equ_codigo, estadoEquipo);
        
        if (cambios !== 1) {
            throw new Error('Equipo no encontrado.');
        }

        baseDatos.exec('COMMIT');

        return true;

    } catch (error){
        if (baseDatos.isTransaction) {
            baseDatos.exec('ROLLBACK');
        }
        throw error;
    }
}

module.exports =
{
    crearIncidencia,
    listarPorEquipo,
    listarIncidencias,
    actualizarGestion
};
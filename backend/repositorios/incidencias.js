const baseDatos = require('../base_datos/conexion');
const equipos = require('./equipos');
const notificaciones = require('./notificaciones');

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

//una vez se crea una incidencia, se manda una alerta a todos los admin con usuario activo
function registrarConAlerta(codigoEquipo,codigoUsuario,descripcion,prioridad){
    baseDatos.exec('BEGIN IMMEDIATE');

    try{
        const codigoIncidencia = crearIncidencia(codigoEquipo,codigoUsuario,
            descripcion,prioridad);
        
        const administradores = baseDatos.prepare(`
            SELECT usu_codigo FROM GRL_USUARIOS
            WHERE usu_rol = 'A' AND usu_estado = 'A'
        `).all();
        
        for (const admin of administradores) {
            notificaciones.crearNotificacion({
                codigoUsuario: admin.usu_codigo,
                tipo: 'INCIDENCIA',
                titulo: 'Nueva incidencia reportada',
                mensaje: `Se registró la incidencia #${codigoIncidencia} del equipo #${codigoEquipo}.`,
                codigoIncidencia
            });
        }

        baseDatos.exec('COMMIT');
        return codigoIncidencia;

    }catch (error) {
        if (baseDatos.isTransaction) {
            baseDatos.exec('ROLLBACK');
        }
        throw error;
    }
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

//actualizamos la incidencia, el equipo y notificar al solicitante
function actualizarGestion(codigoIncidencia, estadoIncidencia, estadoEquipo,
    comentario, codigoAdmin) {
    baseDatos.exec('BEGIN IMMEDIATE');
    
    try{
        const incidencia = baseDatos.prepare(`
            SELECT i.equ_codigo, i.usu_codigo, i.inc_estado,i.inc_comentario_admin, 
                e.equ_estado, e.equ_codigo_inventario
            FROM GRL_INCIDENCIAS i
            INNER JOIN GRL_EQUIPOS e ON i.equ_codigo = e.equ_codigo
            WHERE i.inc_codigo = ?
        `).get(codigoIncidencia);

        if (!incidencia) {
            baseDatos.exec('ROLLBACK');
            return false;
        }

        //actualizamos incidencia
        baseDatos.prepare(`
            UPDATE GRL_INCIDENCIAS
            SET inc_estado = ?, inc_comentario_admin = ?, usu_codigo1 = ?
            WHERE inc_codigo = ?
        `).run(estadoIncidencia,comentario,codigoAdmin,codigoIncidencia);

        if (incidencia.equ_estado !== 'O' && estadoEquipo === 'O' &&
            equipos.tieneIncidenciasActivas(incidencia.equ_codigo)){
            
             const error = new Error(
                'No se puede colocar el equipo como operativo porque tiene incidencias sin resolver.'
            );
            error.code = 'INCIDENCIAS_ACTIVAS';
            throw error;
        }

        //actualizamos equipo
        const cambios = equipos.actualizarEstadoEquipo(incidencia.equ_codigo,estadoEquipo);

        if (cambios !== 1) {
            throw new Error('Equipo no encontrado.');
        }

        // Comprobar si hubo cambios relevantes
        const huboCambios = incidencia.inc_estado !== estadoIncidencia ||
                            incidencia.equ_estado !== estadoEquipo ||
                            incidencia.inc_comentario_admin !== comentario;

        if(huboCambios){
            const estadosIncidencia = {P: 'Pendiente',E: 'En proceso',R: 'Resuelta'};
        
            const estadosEquipo = {O: 'Operativo',D: 'Dañado',R: 'En reparación'};

            notificaciones.crearNotificacion({
                    codigoUsuario: incidencia.usu_codigo,
                    tipo: 'INCIDENCIA',
                    titulo: 'Incidencia actualizada',
                    mensaje: `Tu incidencia #${codigoIncidencia} sobre 
                    ${incidencia.equ_codigo_inventario} fue actualizada. 
                    Estado: ${estadosIncidencia[estadoIncidencia]}.
                    Equipo: ${estadosEquipo[estadoEquipo]}.${comentario ? 
                    ' Comentario: ' + comentario : ''}`,
                    codigoIncidencia
            });
        }

        baseDatos.exec('COMMIT');
        return true;

    }catch (error) {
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
    actualizarGestion,
    registrarConAlerta
};
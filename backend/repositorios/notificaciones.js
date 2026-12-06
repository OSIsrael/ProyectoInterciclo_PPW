const baseDatos = require('../base_datos/conexion');

function crearNotificacion({
    codigoUsuario,tipo,titulo,mensaje,
    codigoIncidencia = null, codigoReserva = null
}) {
    const consulta = baseDatos.prepare(`
        INSERT INTO GRL_NOTIFICACIONES(
            usu_codigo, not_tipo, not_titulo, not_mensaje, 
            inc_codigo, res_codigo
        )
        VALUES (?, ?, ?, ?, ?, ?)

    `);

    const resultado = consulta.run(codigoUsuario, tipo, titulo, 
        mensaje, codigoIncidencia, codigoReserva
    );

    return resultado.lastInsertRowid;
}

function listarPorUsuario(codigoUsuario){
    const consulta = baseDatos.prepare(`
        SELECT n.not_codigo, n.not_tipo, n.not_titulo, n.not_mensaje,
            n.not_fecha_creacion, n.not_leida, n.inc_codigo, n.res_codigo,
            e.equ_codigo_inventario,
            l.lab_nombre
        FROM GRL_NOTIFICACIONES n
        LEFT JOIN GRL_INCIDENCIAS i ON i.inc_codigo = n.inc_codigo
        LEFT JOIN GRL_RESERVAS r ON r.res_codigo = n.res_codigo
        LEFT JOIN GRL_EQUIPOS e
            ON e.equ_codigo = COALESCE(i.equ_codigo, r.equ_codigo)
        LEFT JOIN GRL_LABORATORIOS l
            ON l.lab_codigo = COALESCE(r.lab_codigo, e.lab_codigo)
        WHERE n.usu_codigo = ?
        ORDER BY n.not_fecha_creacion DESC, n.not_codigo DESC
    `);

    return consulta.all(codigoUsuario);
}

//marca una notificacion propia como leida
//N para NO leida   S para LEIDA
function marcarComoLeida(codigoNotificacion, codigoUsuario){
    const consulta = baseDatos.prepare(`
        UPDATE GRL_NOTIFICACIONES
        SET not_leida = 'S' 
        WHERE not_codigo = ? AND usu_codigo = ?
    `);
    return consulta.run(codigoNotificacion, codigoUsuario).changes > 0;
}

module.exports = 
{crearNotificacion, 
listarPorUsuario,
marcarComoLeida};
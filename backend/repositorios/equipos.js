const baseDatos = require('../base_datos/conexion');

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
function buscarPorCodigo(codigoEquipo){
    const consulta = baseDatos.prepare(`
        SELECT equ_codigo FROM GRL_EQUIPOS
        WHERE equ_codigo = ?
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
function actualizarEquipo(codigoEquipo, codigoInventario, tipo, estado, codigoLaboratorio){
    const consulta = baseDatos.prepare(`
        UPDATE GRL_EQUIPOS 
        SET equ_codigo_inventario = ?, equ_tipo = ?, equ_estado = ?, lab_codigo = ?
        WHERE equ_codigo = ?
    `);
    const resultado = consulta.run(codigoInventario, tipo, estado, codigoLaboratorio, codigoEquipo);
    return resultado.changes;
}

//funcion para eliminar un equipo el ADMIN
function eliminarEquipo(codigoEquipo) {
    const consulta = baseDatos.prepare(`
        DELETE FROM GRL_EQUIPOS WHERE equ_codigo = ?
    `);
    return consulta.run(codigoEquipo).changes;
}

//Actualizar el estado de UN equipo
function actualizarEstadoEquipo(codigoEquipo, estado){
    const consulta = baseDatos.prepare(`
        UPDATE GRL_EQUIPOS SET equ_estado = ? WHERE equ_codigo = ?  
    `)
    return consulta.run(estado, codigoEquipo).changes;
}

module.exports = 
{listarPorLaboratorio, 
buscarPorInventario, 
crearEquipo, 
listarEquipos,
actualizarEquipo,
eliminarEquipo,
buscarPorCodigo,
actualizarEstadoEquipo};


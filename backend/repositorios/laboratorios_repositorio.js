const baseDatos = require('../base_datos/conexion');

// ==========================================
// LISTAR TODOS LOS LABORATORIOS
// ==========================================

function listarLaboratorios() {

    return baseDatos.prepare(`
        SELECT
            lab_codigo,
            lab_nombre,
            lab_ubicacion,
            lab_capacidad,
            lab_software_instalado,
            lab_foto,
            lab_estado
        FROM GRL_LABORATORIOS
        ORDER BY lab_codigo ASC
    `).all();

}

// ==========================================
// BUSCAR LABORATORIO POR CODIGO
// ==========================================

function buscarPorCodigo(codigo) {

    return baseDatos.prepare(`
        SELECT
            lab_codigo,
            lab_nombre,
            lab_ubicacion,
            lab_capacidad,
            lab_software_instalado,
            lab_foto,
            lab_estado
        FROM GRL_LABORATORIOS
        WHERE lab_codigo = ?
    `).get(codigo);

}

// ==========================================
// BUSCAR LABORATORIO POR NOMBRE
// ==========================================

function buscarPorNombre(nombre) {

    return baseDatos.prepare(`
        SELECT
            lab_codigo,
            lab_nombre,
            lab_ubicacion
        FROM GRL_LABORATORIOS
        WHERE LOWER(TRIM(lab_nombre)) = LOWER(TRIM(?))
    `).get(nombre);

}

// ==========================================
// REGISTRAR LABORATORIO
// ==========================================

function crearLaboratorio(laboratorio) {

    return baseDatos.prepare(`
        INSERT INTO GRL_LABORATORIOS (
            lab_nombre,
            lab_ubicacion,
            lab_capacidad,
            lab_software_instalado,
            lab_foto,
            lab_estado
        )
        VALUES (?, ?, ?, ?, ?, ?)
    `).run(
        laboratorio.lab_nombre,
        laboratorio.lab_ubicacion,
        laboratorio.lab_capacidad,
        laboratorio.lab_software_instalado,
        laboratorio.lab_foto,
        laboratorio.lab_estado
    );

}

// ==========================================
// ACTUALIZAR LABORATORIO
// ==========================================

function actualizarLaboratorio(codigo, laboratorio) {

    return baseDatos.prepare(`
        UPDATE GRL_LABORATORIOS
        SET
            lab_nombre = ?,
            lab_ubicacion = ?,
            lab_capacidad = ?,
            lab_software_instalado = ?,
            lab_foto = ?
        WHERE lab_codigo = ?
    `).run(
        laboratorio.lab_nombre,
        laboratorio.lab_ubicacion,
        laboratorio.lab_capacidad,
        laboratorio.lab_software_instalado,
        laboratorio.lab_foto,
        codigo
    );

}

// ==========================================
// CAMBIAR ESTADO DEL LABORATORIO
// ==========================================

function cambiarEstado(codigo, estado) {

    return baseDatos.prepare(`
        UPDATE GRL_LABORATORIOS
        SET lab_estado = ?
        WHERE lab_codigo = ?
    `).run(
        estado,
        codigo
    );

}

// ==========================================
// EXPORTAR FUNCIONES
// ==========================================

module.exports = {
    listarLaboratorios,
    buscarPorCodigo,
    buscarPorNombre,
    crearLaboratorio,
    actualizarLaboratorio,
    cambiarEstado
};
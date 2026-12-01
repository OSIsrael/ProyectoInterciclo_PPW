const baseDatos = require('../base_datos/conexion');

// ==========================================
// CONSULTAS DE AUTENTICACION
// ==========================================

// Buscar un usuario por su nombre de usuario
function buscarPorUsername(username) {

    return baseDatos.prepare(`
        SELECT usu_codigo,
               usu_nombre,
               usu_apellido,
               usu_correo,
               usu_username,
               usu_password_hash,
               usu_rol,
               usu_estado
        FROM GRL_USUARIOS
        WHERE usu_username = ?
    `).get(username);
}

// Buscar un usuario por su codigo
function buscarPorCodigo(codigo) {

    return baseDatos.prepare(`
        SELECT usu_codigo,
               usu_nombre,
               usu_apellido,
               usu_correo,
               usu_username,
               usu_rol,
               usu_estado,
               usu_fecha_creacion,
               usu_codigo1
        FROM GRL_USUARIOS
        WHERE usu_codigo = ?
    `).get(codigo);
}

// ==========================================
// CRUD DE USUARIOS
// ==========================================

// Listar todos los usuarios
function listarUsuarios() {

    return baseDatos.prepare(`
        SELECT usu_codigo,
               usu_nombre,
               usu_apellido,
               usu_correo,
               usu_username,
               usu_rol,
               usu_estado,
               usu_fecha_creacion,
               usu_codigo1
        FROM GRL_USUARIOS
        ORDER BY usu_codigo ASC
    `).all();
}

// Buscar un usuario por su correo
function buscarPorCorreo(correo) {

    return baseDatos.prepare(`
        SELECT usu_codigo,
               usu_correo
        FROM GRL_USUARIOS
        WHERE usu_correo = ?
    `).get(correo);
}

// Registrar un nuevo usuario
function crearUsuario(usuario) {

    return baseDatos.prepare(`
        INSERT INTO GRL_USUARIOS (
            usu_nombre,
            usu_apellido,
            usu_correo,
            usu_username,
            usu_password_hash,
            usu_rol,
            usu_estado,
            usu_codigo1
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
        usuario.usu_nombre,
        usuario.usu_apellido,
        usuario.usu_correo,
        usuario.usu_username,
        usuario.usu_password_hash,
        usuario.usu_rol,
        usuario.usu_estado,
        usuario.usu_codigo1
    );
}

// Actualizar los datos de un usuario
function actualizarUsuario(codigo, usuario) {

    return baseDatos.prepare(`
        UPDATE GRL_USUARIOS
        SET usu_nombre = ?,
            usu_apellido = ?,
            usu_correo = ?,
            usu_username = ?,
            usu_rol = ?
        WHERE usu_codigo = ?
    `).run(
        usuario.usu_nombre,
        usuario.usu_apellido,
        usuario.usu_correo,
        usuario.usu_username,
        usuario.usu_rol,
        codigo
    );
}

// Actualizar la contrasena de un usuario
function actualizarContrasena(codigo, contrasenaHash) {

    return baseDatos.prepare(`
        UPDATE GRL_USUARIOS
        SET usu_password_hash = ?
        WHERE usu_codigo = ?
    `).run(contrasenaHash, codigo);
}

// Activar o desactivar un usuario
function cambiarEstado(codigo, estado) {

    return baseDatos.prepare(`
        UPDATE GRL_USUARIOS
        SET usu_estado = ?
        WHERE usu_codigo = ?
    `).run(estado, codigo);
}

// Actualizar los datos y la contrasena en una transaccion
function actualizarUsuarioCompleto(
    codigo,
    usuario,
    contrasenaHash
) {

    baseDatos.exec('BEGIN IMMEDIATE');

    try {

        actualizarUsuario(codigo, usuario);

        if (contrasenaHash) {

            actualizarContrasena(
                codigo,
                contrasenaHash
            );
        }

        baseDatos.exec('COMMIT');

    } catch (error) {

        baseDatos.exec('ROLLBACK');

        throw error;
    }
}

module.exports = {
    buscarPorUsername,
    buscarPorCodigo,
    listarUsuarios,
    buscarPorCorreo,
    crearUsuario,
    actualizarUsuario,
    actualizarContrasena,
    cambiarEstado,
    actualizarUsuarioCompleto
};
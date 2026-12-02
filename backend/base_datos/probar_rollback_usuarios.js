const baseDatos = require('./conexion');
const repositorio = require('../repositorios/usuarios_repositorio');
const bcrypt = require('bcryptjs');

// Buscar el usuario de prueba
const usuario = repositorio.buscarPorUsername('carlosprueba');

if (!usuario) {
    throw new Error('No existe el usuario de prueba');
}

const nombreAnterior = usuario.usu_nombre;
const hashAnterior = usuario.usu_password_hash;

let errorProvocado = false;

try {

    // Crear un trigger temporal para provocar un error
    baseDatos.exec(`
        CREATE TEMP TRIGGER prueba_rollback_usuarios
        BEFORE UPDATE OF usu_password_hash ON GRL_USUARIOS
        FOR EACH ROW
        WHEN OLD.usu_codigo = ${usuario.usu_codigo}
        BEGIN
            SELECT RAISE(ABORT, 'Error intencional de prueba');
        END;
    `);

    const datosActualizados = {
        ...usuario,
        usu_nombre: 'PRUEBA ROLLBACK'
    };

    const nuevoHash = bcrypt.hashSync('Temporal123*', 10);

    // Ejecutar la transaccion
    try {

        repositorio.actualizarUsuarioCompleto(
            usuario.usu_codigo,
            datosActualizados,
            nuevoHash
        );

        console.log('ERROR: Se esperaba una excepcion');

    } catch (error) {

        errorProvocado = error.message.includes(
            'Error intencional de prueba'
        );

        console.log('Error detectado:', error.message);
    }

} finally {

    // Eliminar el trigger temporal
    baseDatos.exec(`
        DROP TRIGGER IF EXISTS temp.prueba_rollback_usuarios;
    `);
}

// Consultar nuevamente el usuario
const usuarioPosterior =
    repositorio.buscarPorUsername('carlosprueba');

// Comprobar que los valores originales se conservaron
const nombreConservado =
    nombreAnterior === usuarioPosterior.usu_nombre;

const contrasenaConservada =
    hashAnterior === usuarioPosterior.usu_password_hash;

const rollbackCorrecto =
    errorProvocado &&
    nombreConservado &&
    contrasenaConservada;

console.log('--------------------------------');
console.log('Nombre anterior:', nombreAnterior);
console.log('Nombre posterior:', usuarioPosterior.usu_nombre);
console.log('Nombre conservado:', nombreConservado);
console.log('Contrasena conservada:', contrasenaConservada);
console.log('ROLLBACK correcto:', rollbackCorrecto);

if (!rollbackCorrecto) {
    process.exitCode = 1;
}
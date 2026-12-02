const bcrypt = require('bcryptjs');

const usuariosRepositorio = require(
    '../repositorios/usuarios_repositorio'
);

const ROLES_PERMITIDOS = ['A', 'D', 'E'];
const ESTADOS_PERMITIDOS = ['A', 'I'];

// ==========================================
// FUNCIONES DE VALIDACION
// ==========================================

// Validar el codigo de un usuario
function codigoValido(codigo) {

    return Number.isSafeInteger(codigo) && codigo > 0;
}

// Normalizar los datos recibidos
function normalizarDatos(datos) {

    const texto = (valor) =>
        typeof valor === 'string' ? valor.trim() : '';

    return {
        usu_nombre: texto(datos.usu_nombre),
        usu_apellido: texto(datos.usu_apellido),
        usu_correo: texto(datos.usu_correo).toLowerCase(),
        usu_username: texto(datos.usu_username).toLowerCase(),
        usu_rol: texto(datos.usu_rol).toUpperCase()
    };
}

// Validar los datos personales
function validarDatos(usuario) {

    if (
        !usuario.usu_nombre ||
        !usuario.usu_apellido ||
        !usuario.usu_correo ||
        !usuario.usu_username ||
        !usuario.usu_rol
    ) {
        return 'Todos los campos son obligatorios';
    }

    const formatoCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formatoCorreo.test(usuario.usu_correo)) {
        return 'El correo electronico no es valido';
    }

    if (/\s/.test(usuario.usu_username)) {
        return 'El nombre de usuario no puede contener espacios';
    }

    if (!ROLES_PERMITIDOS.includes(usuario.usu_rol)) {
        return 'El rol seleccionado no es valido';
    }

    return null;
}

// Validar una contrasena
function validarContrasena(contrasena) {

    if (
        typeof contrasena !== 'string' ||
        contrasena.trim().length === 0 ||
        contrasena.length < 8
    ) {
        return 'La contrasena debe tener al menos 8 caracteres';
    }

    if (Buffer.byteLength(contrasena, 'utf8') > 72) {
        return 'La contrasena no puede superar los 72 bytes';
    }

    return null;
}

// Validar que no existan usuarios duplicados
function validarDuplicados(usuario, codigo = null) {

    const usuarioExistente =
        usuariosRepositorio.buscarPorUsername(
            usuario.usu_username
        );

    if (
        usuarioExistente &&
        usuarioExistente.usu_codigo !== codigo
    ) {
        return 'El nombre de usuario ya esta registrado';
    }

    const correoExistente =
        usuariosRepositorio.buscarPorCorreo(
            usuario.usu_correo
        );

    if (
        correoExistente &&
        correoExistente.usu_codigo !== codigo
    ) {
        return 'El correo electronico ya esta registrado';
    }

    return null;
}

// ==========================================
// LISTAR USUARIOS
// ==========================================

function listarUsuarios() {

    const usuarios = usuariosRepositorio.listarUsuarios();

    return {
        estado: 200,
        usuarios: usuarios
    };
}

// ==========================================
// CONSULTAR USUARIO
// ==========================================

function obtenerUsuario(codigo) {

    if (!codigoValido(codigo)) {
        return {
            estado: 400,
            mensaje: 'Codigo de usuario no valido'
        };
    }

    const usuario =
        usuariosRepositorio.buscarPorCodigo(codigo);

    if (!usuario) {
        return {
            estado: 404,
            mensaje: 'Usuario no encontrado'
        };
    }

    return {
        estado: 200,
        usuario: usuario
    };
}

// ==========================================
// CREAR USUARIO
// ==========================================

async function crearUsuario(datos, codigoCreador) {

    datos = datos || {};

    const usuario = normalizarDatos(datos);

    const errorDatos = validarDatos(usuario);

    if (errorDatos) {
        return {
            estado: 400,
            mensaje: errorDatos
        };
    }

    const errorContrasena =
        validarContrasena(datos.contrasena);

    if (errorContrasena) {
        return {
            estado: 400,
            mensaje: errorContrasena
        };
    }

    // Generar el hash de la contrasena
    const contrasenaHash = await bcrypt.hash(
        datos.contrasena,
        10
    );

    // Comprobar duplicados antes de insertar
    const errorDuplicados = validarDuplicados(usuario);

    if (errorDuplicados) {
        return {
            estado: 409,
            mensaje: errorDuplicados
        };
    }

    // Registrar usuario
    const resultado = usuariosRepositorio.crearUsuario({

        ...usuario,

        usu_password_hash: contrasenaHash,
        usu_estado: 'A',
        usu_codigo1: codigoCreador

    });

    const codigoNuevo = Number(
        resultado.lastInsertRowid
    );

    return {
        estado: 201,
        mensaje: 'Usuario registrado correctamente',
        usuario: usuariosRepositorio.buscarPorCodigo(
            codigoNuevo
        )
    };
}

// ==========================================
// ACTUALIZAR USUARIO
// ==========================================

async function actualizarUsuario(
    codigo,
    datos,
    codigoAdministrador
) {

    if (!codigoValido(codigo)) {
        return {
            estado: 400,
            mensaje: 'Codigo de usuario no valido'
        };
    }

    const usuarioActual =
        usuariosRepositorio.buscarPorCodigo(codigo);

    if (!usuarioActual) {
        return {
            estado: 404,
            mensaje: 'Usuario no encontrado'
        };
    }

    datos = datos || {};

    const usuario = normalizarDatos(datos);

    const errorDatos = validarDatos(usuario);

    if (errorDatos) {
        return {
            estado: 400,
            mensaje: errorDatos
        };
    }

    // Impedir que el administrador cambie su propio rol
    if (
        codigo === codigoAdministrador &&
        usuario.usu_rol !== usuarioActual.usu_rol
    ) {
        return {
            estado: 403,
            mensaje: 'No puede modificar su propio rol'
        };
    }

    // Validar contrasena solamente si se desea cambiar
    let contrasenaHash = null;

    if (
        datos.contrasena !== undefined &&
        datos.contrasena !== ''
    ) {

        const errorContrasena =
            validarContrasena(datos.contrasena);

        if (errorContrasena) {
            return {
                estado: 400,
                mensaje: errorContrasena
            };
        }

        contrasenaHash = await bcrypt.hash(
            datos.contrasena,
            10
        );
    }

    const errorDuplicados =
        validarDuplicados(usuario, codigo);

    if (errorDuplicados) {
        return {
            estado: 409,
            mensaje: errorDuplicados
        };
    }

    // Actualizar los datos mediante una transaccion
    usuariosRepositorio.actualizarUsuarioCompleto(
        codigo,
        usuario,
        contrasenaHash
    );

    return {
        estado: 200,
        mensaje: 'Usuario actualizado correctamente',
        usuario: usuariosRepositorio.buscarPorCodigo(
            codigo
        )
    };
}

// ==========================================
// ACTIVAR O DESACTIVAR USUARIO
// ==========================================

function cambiarEstado(
    codigo,
    estadoUsuario,
    codigoAdministrador
) {

    if (!codigoValido(codigo)) {
        return {
            estado: 400,
            mensaje: 'Codigo de usuario no valido'
        };
    }

    if (!ESTADOS_PERMITIDOS.includes(estadoUsuario)) {
        return {
            estado: 400,
            mensaje: 'El estado seleccionado no es valido'
        };
    }

    const usuario =
        usuariosRepositorio.buscarPorCodigo(codigo);

    if (!usuario) {
        return {
            estado: 404,
            mensaje: 'Usuario no encontrado'
        };
    }

    // Impedir que el administrador se desactive
    if (
        codigo === codigoAdministrador &&
        estadoUsuario === 'I'
    ) {
        return {
            estado: 403,
            mensaje: 'No puede desactivar su propia cuenta'
        };
    }

    usuariosRepositorio.cambiarEstado(
        codigo,
        estadoUsuario
    );

    return {
        estado: 200,
        mensaje: estadoUsuario === 'A'
            ? 'Usuario activado correctamente'
            : 'Usuario desactivado correctamente',

        usuario: usuariosRepositorio.buscarPorCodigo(
            codigo
        )
    };
}

// ==========================================
// EXPORTAR FUNCIONES
// ==========================================

module.exports = {
    listarUsuarios,
    obtenerUsuario,
    crearUsuario,
    actualizarUsuario,
    cambiarEstado
};
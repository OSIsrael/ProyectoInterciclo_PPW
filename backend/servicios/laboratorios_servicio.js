const laboratoriosRepositorio = require(
    '../repositorios/laboratorios_repositorio'
);

// Estados permitidos por la base de datos
const ESTADOS_PERMITIDOS = ['D', 'M'];

// ==========================================
// FUNCIONES AUXILIARES
// ==========================================

// Validar el codigo del laboratorio
function codigoValido(codigo) {

    return Number.isSafeInteger(codigo) && codigo > 0;

}

// Normalizar los datos recibidos
function normalizarDatos(datos) {

    const texto = (valor) =>
        typeof valor === 'string' ? valor.trim() : '';

    return {
        lab_nombre: texto(datos.lab_nombre),
        lab_ubicacion: texto(datos.lab_ubicacion),
        lab_capacidad: datos.lab_capacidad,
        lab_software_instalado: texto(datos.lab_software_instalado),
        lab_foto: texto(datos.lab_foto)
    };

}

// Validar los datos obligatorios
function validarDatos(laboratorio) {

    if (
        !laboratorio.lab_nombre ||
        !laboratorio.lab_ubicacion ||
        !laboratorio.lab_software_instalado ||
        !laboratorio.lab_foto
    ) {

        return 'Todos los campos son obligatorios';

    }

    // Validar la capacidad
    if (
        !Number.isSafeInteger(laboratorio.lab_capacidad) ||
        laboratorio.lab_capacidad <= 0
    ) {

        return 'La capacidad debe ser un numero entero mayor que cero';

    }

    return null;

}

// Validar nombres duplicados
function validarDuplicados(laboratorio, codigo = null) {

    const laboratorioExistente =
        laboratoriosRepositorio.buscarPorNombre(
            laboratorio.lab_nombre
        );

    if (
        laboratorioExistente &&
        laboratorioExistente.lab_codigo !== codigo
    ) {

        return 'Ya existe un laboratorio con ese nombre';

    }

    return null;

}

// ==========================================
// LISTAR LABORATORIOS
// ==========================================

function listarLaboratorios() {

    const laboratorios =
        laboratoriosRepositorio.listarLaboratorios();

    return {
        estado: 200,
        laboratorios: laboratorios
    };

}

// ==========================================
// CONSULTAR LABORATORIO POR CODIGO
// ==========================================

function obtenerLaboratorio(codigo) {

    if (!codigoValido(codigo)) {

        return {
            estado: 400,
            mensaje: 'Codigo de laboratorio no valido'
        };

    }

    const laboratorio =
        laboratoriosRepositorio.buscarPorCodigo(codigo);

    if (!laboratorio) {

        return {
            estado: 404,
            mensaje: 'Laboratorio no encontrado'
        };

    }

    return {
        estado: 200,
        laboratorio: laboratorio
    };

}

// ==========================================
// REGISTRAR LABORATORIO
// ==========================================

function crearLaboratorio(datos) {

    datos = datos || {};

    const laboratorio = normalizarDatos(datos);

    // Validar los datos ingresados
    const errorDatos = validarDatos(laboratorio);

    if (errorDatos) {

        return {
            estado: 400,
            mensaje: errorDatos
        };

    }

    // Validar nombres duplicados
    const errorDuplicados = validarDuplicados(laboratorio);

    if (errorDuplicados) {

        return {
            estado: 409,
            mensaje: errorDuplicados
        };

    }

    // Estado inicial del laboratorio
    const estadoLaboratorio =
        datos.lab_estado === undefined
            ? 'D'
            : datos.lab_estado;

    if (!ESTADOS_PERMITIDOS.includes(estadoLaboratorio)) {

        return {
            estado: 400,
            mensaje: 'El estado del laboratorio no es valido'
        };

    }

    // Registrar el laboratorio
    const resultado =
        laboratoriosRepositorio.crearLaboratorio({

            ...laboratorio,
            lab_estado: estadoLaboratorio

        });

    const codigoNuevo = Number(resultado.lastInsertRowid);

    return {

        estado: 201,

        mensaje: 'Laboratorio registrado correctamente',

        laboratorio:
            laboratoriosRepositorio.buscarPorCodigo(codigoNuevo)

    };

}

// ==========================================
// ACTUALIZAR LABORATORIO
// ==========================================

function actualizarLaboratorio(codigo, datos) {

    if (!codigoValido(codigo)) {

        return {
            estado: 400,
            mensaje: 'Codigo de laboratorio no valido'
        };

    }

    const laboratorioActual =
        laboratoriosRepositorio.buscarPorCodigo(codigo);

    if (!laboratorioActual) {

        return {
            estado: 404,
            mensaje: 'Laboratorio no encontrado'
        };

    }

    datos = datos || {};

    const laboratorio = normalizarDatos(datos);

    // Validar los datos ingresados
    const errorDatos = validarDatos(laboratorio);

    if (errorDatos) {

        return {
            estado: 400,
            mensaje: errorDatos
        };

    }

    // Validar duplicados excluyendo el laboratorio actual
    const errorDuplicados =
        validarDuplicados(laboratorio, codigo);

    if (errorDuplicados) {

        return {
            estado: 409,
            mensaje: errorDuplicados
        };

    }

    // Actualizar los datos generales
    laboratoriosRepositorio.actualizarLaboratorio(
        codigo,
        laboratorio
    );

    return {

        estado: 200,

        mensaje: 'Laboratorio actualizado correctamente',

        laboratorio:
            laboratoriosRepositorio.buscarPorCodigo(codigo)

    };

}

// ==========================================
// CAMBIAR ESTADO DEL LABORATORIO
// ==========================================

function cambiarEstado(codigo, estadoLaboratorio) {

    if (!codigoValido(codigo)) {

        return {
            estado: 400,
            mensaje: 'Codigo de laboratorio no valido'
        };

    }

    if (!ESTADOS_PERMITIDOS.includes(estadoLaboratorio)) {

        return {
            estado: 400,
            mensaje: 'El estado del laboratorio no es valido'
        };

    }

    const laboratorio =
        laboratoriosRepositorio.buscarPorCodigo(codigo);

    if (!laboratorio) {

        return {
            estado: 404,
            mensaje: 'Laboratorio no encontrado'
        };

    }

    // Actualizar el estado
    laboratoriosRepositorio.cambiarEstado(
        codigo,
        estadoLaboratorio
    );

    return {

        estado: 200,

        mensaje: estadoLaboratorio === 'D'
            ? 'Laboratorio disponible correctamente'
            : 'Laboratorio puesto en mantenimiento correctamente',

        laboratorio:
            laboratoriosRepositorio.buscarPorCodigo(codigo)

    };

}

// ==========================================
// EXPORTAR FUNCIONES
// ==========================================

module.exports = {

    listarLaboratorios,
    obtenerLaboratorio,
    crearLaboratorio,
    actualizarLaboratorio,
    cambiarEstado

};

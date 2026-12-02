const express = require('express');

const laboratoriosControlador = require(
    '../controladores/laboratorios_controlador'
);
const { cargarFotografia } = require(
    '../seguridad/fotografias_middleware'
);
const { verificarToken } = require(
    '../seguridad/autenticacion_middleware'
);

const { permitirRoles } = require(
    '../seguridad/autorizacion_middleware'
);

const rutas = express.Router();

// Verificar la autenticacion en todas las rutas
rutas.use(verificarToken);
// Consultar la fotografia de un laboratorio
rutas.get(
    '/fotografias/:nombre',
    laboratoriosControlador.obtenerFotografia
);
// ==========================================
// RUTAS DE CONSULTA
// ==========================================

// Listar laboratorios
rutas.get(
    '/',
    laboratoriosControlador.listarLaboratorios
);

// Consultar laboratorio por codigo
rutas.get(
    '/:codigo',
    laboratoriosControlador.obtenerLaboratorio
);

// ==========================================
// RUTAS EXCLUSIVAS DEL ADMINISTRADOR
// ==========================================

// Registrar laboratorio
rutas.post(
    '/',
    permitirRoles('A'),
    laboratoriosControlador.crearLaboratorio
);

// Actualizar laboratorio
rutas.put(
    '/:codigo',
    permitirRoles('A'),
    laboratoriosControlador.actualizarLaboratorio
);

// Cambiar estado del laboratorio
rutas.patch(
    '/:codigo/estado',
    permitirRoles('A'),
    laboratoriosControlador.cambiarEstado
);
// Cargar fotografia de un laboratorio
rutas.post(
    '/fotografias',
    permitirRoles('A'),
    cargarFotografia,
    laboratoriosControlador.subirFotografia
);
module.exports = rutas;
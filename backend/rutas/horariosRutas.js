const express = require('express');
const router = express.Router();

const horariosControlador = require(
    '../controladores/horariosControlador'
);

const { verificarToken } = require(
    '../seguridad/autenticacion_middleware'
);

const { permitirRoles } = require(
    '../seguridad/autorizacion_middleware'
);

// ==========================================
// CONSULTA DE HORARIOS
// ==========================================

// Consultar horarios
router.get(
    '/horarios',
    verificarToken,
    horariosControlador.obtenerHorarios
);

// Consultar calendario semanal
router.get(
    '/horarios/calendario/:labCodigo',
    verificarToken,
    horariosControlador.obtenerCalendarioSemanal
);

// ==========================================
// GESTION DE HORARIOS - ADMINISTRADOR
// ==========================================

// Crear horario
router.post(
    '/horarios',
    verificarToken,
    permitirRoles('A'),
    horariosControlador.crearHorario
);

// Actualizar horario
router.put(
    '/horarios/:id',
    verificarToken,
    permitirRoles('A'),
    horariosControlador.actualizarHorario
);

// Eliminar horario
router.delete(
    '/horarios/:id',
    verificarToken,
    permitirRoles('A'),
    horariosControlador.eliminarHorario
);

// ==========================================
// GESTION DE BLOQUEOS
// ==========================================

// Consultar bloqueos
router.get(
    '/bloqueos',
    verificarToken,
    horariosControlador.obtenerBloqueos
);

// Crear bloqueo
router.post(
    '/bloqueos',
    verificarToken,
    permitirRoles('A'),
    horariosControlador.crearBloqueo
);

// Eliminar bloqueo
router.delete(
    '/bloqueos/:id',
    verificarToken,
    permitirRoles('A'),
    horariosControlador.eliminarBloqueo
);

module.exports = router;
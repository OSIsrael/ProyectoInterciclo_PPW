const express = require('express');
const router = express.Router();

const reservasControlador = require(
    '../controladores/reservasControlador'
);

const { verificarToken } = require(
    '../seguridad/autenticacion_middleware'
);

const { permitirRoles } = require(
    '../seguridad/autorizacion_middleware'
);

// ==========================================
// CONSULTAS GENERALES
// ==========================================

// Consultar catalogos
router.get(
    '/reservas/catalogos',
    verificarToken,
    reservasControlador.obtenerCatalogos
);

// Consultar reservas por usuario
router.get(
    '/reservas/usuario/:usuCodigo',
    verificarToken,
    reservasControlador.obtenerPorUsuario
);

// ==========================================
// ADMINISTRADOR
// ==========================================

// Consultar todas las reservas
router.get(
    '/reservas',
    verificarToken,
    permitirRoles('A'),
    reservasControlador.obtenerTodas
);

// Aprobar o rechazar solicitudes
router.put(
    '/reservas/:id/responder',
    verificarToken,
    permitirRoles('A'),
    reservasControlador.responderSolicitud
);

// Finalizar reservas vencidas
router.post(
    '/reservas/finalizar-vencidas',
    verificarToken,
    permitirRoles('A'),
    reservasControlador.finalizarVencidas
);

// ==========================================
// DOCENTE
// ==========================================

// Solicitar un laboratorio completo
router.post(
    '/reservas/docente',
    verificarToken,
    permitirRoles('D'),
    reservasControlador.solicitarDocente
);

// ==========================================
// ESTUDIANTE
// ==========================================

// Reservar un equipo individual
router.post(
    '/reservas/estudiante',
    verificarToken,
    permitirRoles('E'),
    reservasControlador.reservarEstudiante
);

// ==========================================
// CANCELACION DE RESERVAS
// ==========================================

// Cancelar una reserva propia
router.put(
    '/reservas/:id/cancelar',
    verificarToken,
    permitirRoles('D', 'E'),
    reservasControlador.cancelarReserva
);

module.exports = router;
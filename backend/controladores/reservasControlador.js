const reservasServicio = require('../servicios/reservasServicio');

// Consultar todas las reservas
function obtenerTodas(req, res) {

  try {

    res.json(reservasServicio.listarTodas());

  } catch (error) {

    res.status(400).json({ error: error.message });

  }

}

// Consultar reservas por usuario
function obtenerPorUsuario(req, res) {

  try {

    const codigoSolicitado = Number(req.params.usuCodigo);
    const codigoAutenticado = Number(req.usuario.usu_codigo);

    if (!Number.isSafeInteger(codigoSolicitado) ||
        codigoSolicitado <= 0) {

      return res.status(400).json({
        error: 'Codigo de usuario invalido.'
      });

    }

    // Solo el administrador puede consultar reservas ajenas
    if (
        req.usuario.usu_rol !== 'A' &&
        codigoSolicitado !== codigoAutenticado
    ) {

      return res.status(403).json({
        error: 'No tienes permiso para consultar reservas de otro usuario.'
      });

    }

    res.json(
        reservasServicio.listarPorUsuario(codigoSolicitado)
    );

  } catch (error) {

    res.status(400).json({ error: error.message });

  }

}

// Solicitar laboratorio como docente
function solicitarDocente(req, res) {

  try {

    const datos = {
      ...req.body,
      usu_codigo: req.usuario.usu_codigo
    };

    const creada =
        reservasServicio.crearSolicitudDocente(datos);

    res.status(201).json(creada);

  } catch (error) {

    res.status(400).json({ error: error.message });

  }

}

// Reservar equipo como estudiante
function reservarEstudiante(req, res) {

  try {

    const datos = {
      ...req.body,
      usu_codigo: req.usuario.usu_codigo
    };

    const creada =
        reservasServicio.crearReservaEstudiante(datos);

    res.status(201).json(creada);

  } catch (error) {

    res.status(400).json({ error: error.message });

  }

}

// Aprobar o rechazar una solicitud
function responderSolicitud(req, res) {

  try {

    const datos = {
      ...req.body,
      usu_codigo1: req.usuario.usu_codigo
    };

    const actualizada =
        reservasServicio.responderSolicitudAdmin(
            req.params.id,
            datos
        );

    res.json(actualizada);

  } catch (error) {

    res.status(400).json({ error: error.message });

  }

}

// Cancelar una reserva propia
function cancelarReserva(req, res) {

  try {

    const usu_codigo = req.usuario.usu_codigo;

    const cancelada =
        reservasServicio.cancelarReservaUsuario(
            req.params.id,
            usu_codigo
        );

    res.json(cancelada);

  } catch (error) {

    res.status(400).json({ error: error.message });

  }

}

// Finalizar reservas vencidas
function finalizarVencidas(req, res) {

  try {

    const resultado =
        reservasServicio.sincronizarFinalizadas();

    res.json({
      mensaje: 'Sincronizacion de reservas finalizadas ejecutada.',
      ...resultado
    });

  } catch (error) {

    res.status(400).json({ error: error.message });

  }

}

// Obtener catalogos disponibles
function obtenerCatalogos(req, res) {

  try {

    res.json(
        reservasServicio.obtenerCatalogosDisponibles()
    );

  } catch (error) {

    res.status(400).json({ error: error.message });

  }

}

module.exports = {
  obtenerTodas,
  obtenerPorUsuario,
  solicitarDocente,
  reservarEstudiante,
  responderSolicitud,
  cancelarReserva,
  finalizarVencidas,
  obtenerCatalogos
};
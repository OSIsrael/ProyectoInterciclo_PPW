const express = require('express');

const autenticacionControlador = require(
    '../controladores/autenticacion_controlador'
);

const { verificarToken } = require(
    '../seguridad/autenticacion_middleware'
);

const rutas = express.Router();

// Ruta publica para iniciar sesion
rutas.post('/login', autenticacionControlador.iniciarSesion);

// Ruta protegida para consultar el perfil
rutas.get('/perfil', verificarToken, (solicitud, respuesta) => {

    return respuesta.status(200).json({
        mensaje: 'Usuario autenticado correctamente',
        usuario: solicitud.usuario
    });

});

module.exports = rutas;
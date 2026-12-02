const express = require('express');

const usuariosControlador = require(
    '../controladores/usuarios_controlador'
);

const { verificarToken } = require(
    '../seguridad/autenticacion_middleware'
);

const { permitirRoles } = require(
    '../seguridad/autorizacion_middleware'
);

const rutas = express.Router();

// Proteger todas las rutas de usuarios
rutas.use(verificarToken);
rutas.use(permitirRoles('A'));

// Listar todos los usuarios
rutas.get('/', usuariosControlador.listarUsuarios);

// Consultar un usuario por su codigo
rutas.get('/:codigo', usuariosControlador.obtenerUsuario);

// Registrar un nuevo usuario
rutas.post('/', usuariosControlador.crearUsuario);

// Actualizar los datos de un usuario
rutas.put('/:codigo', usuariosControlador.actualizarUsuario);

// Activar o desactivar un usuario
rutas.patch('/:codigo/estado', usuariosControlador.cambiarEstado);

module.exports = rutas;
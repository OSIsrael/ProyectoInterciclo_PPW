const jwt = require('jsonwebtoken');

const usuariosRepositorio = require('../repositorios/usuarios_repositorio');

// Verificar la autenticacion del usuario
function verificarToken(solicitud, respuesta, siguiente) {

    // Obtener la cabecera de autorizacion
    const autorizacion = solicitud.headers.authorization;

    // Comprobar que se haya enviado un token
    if (!autorizacion || !autorizacion.startsWith('Bearer ')) {

        return respuesta.status(401).json({
            mensaje: 'Token de autenticacion requerido'
        });
    }

    // Extraer el token JWT
    const token = autorizacion.split(' ')[1];

    let datosToken;

    try {

        // Verificar la firma y expiracion del token
        datosToken = jwt.verify(
            token,
            process.env.JWT_SECRET,
            {
                algorithms: ['HS256']
            }
        );

    } catch (error) {

        if (error.name === 'TokenExpiredError') {

            return respuesta.status(401).json({
                mensaje: 'La sesion ha expirado'
            });
        }

        return respuesta.status(401).json({
            mensaje: 'Token invalido'
        });
    }

    try {

        // Consultar al usuario en la base de datos
        const usuario = usuariosRepositorio.buscarPorCodigo(
            datosToken.usu_codigo
        );

        // Verificar que el usuario exista
        if (!usuario) {

            return respuesta.status(401).json({
                mensaje: 'Usuario no encontrado'
            });
        }

        // Verificar que el usuario este activo
        if (usuario.usu_estado !== 'A') {

            return respuesta.status(403).json({
                mensaje: 'El usuario se encuentra inactivo'
            });
        }

        // Guardar los datos del usuario autenticado
        solicitud.usuario = usuario;

        // Continuar con la siguiente funcion
        siguiente();

    } catch (error) {

        console.error('Error de autenticacion:', error.message);

        return respuesta.status(500).json({
            mensaje: 'Error interno del servidor'
        });
    }
}

module.exports = {
    verificarToken
};
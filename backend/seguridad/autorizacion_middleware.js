// Verificar que el usuario tenga un rol autorizado
function permitirRoles(...rolesPermitidos) {

    return function (solicitud, respuesta, siguiente) {

        // Comprobar que el usuario este autenticado
        if (!solicitud.usuario) {

            return respuesta.status(401).json({
                mensaje: 'Usuario no autenticado'
            });
        }

        // Obtener el rol actual del usuario
        const rolUsuario = solicitud.usuario.usu_rol;

        // Comprobar si el rol tiene permiso
        if (!rolesPermitidos.includes(rolUsuario)) {

            return respuesta.status(403).json({
                mensaje: 'No tiene permisos para realizar esta accion'
            });
        }

        // Permitir el acceso
        siguiente();
    };
}

module.exports = {
    permitirRoles
};
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { Autenticacion } from '../servicios/autenticacion';

export const rolesGuard: CanActivateFn = (ruta, estado) => {

  const autenticacion = inject(Autenticacion);
  const router = inject(Router);

  // Obtener el usuario autenticado
  const usuario = autenticacion.obtenerUsuario();

  // Comprobar que exista una sesion
  if (!usuario || !autenticacion.sesionActiva()) {

    autenticacion.cerrarSesion();

    return router.createUrlTree(['/inicio-sesion']);
  }

  // Obtener los roles permitidos en la ruta
  const rolesPermitidos = ruta.data['roles'] as
    ('A' | 'D' | 'E')[] | undefined;

  // Comprobar si el usuario tiene permiso
  if (rolesPermitidos?.includes(usuario.usu_rol)) {

    return true;
  }

  // Redirigir si no tiene permisos
  return router.createUrlTree(['/bienvenida']);

};

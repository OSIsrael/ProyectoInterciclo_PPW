import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { Autenticacion } from '../servicios/autenticacion';

export const autenticacionGuard: CanActivateFn = (ruta, estado) => {

  const autenticacion = inject(Autenticacion);
  const router = inject(Router);

  // Comprobar si existe una sesion local
  if (
    autenticacion.sesionActiva() &&
    autenticacion.obtenerUsuario()
  ) {
    return true;
  }

  // Eliminar posibles datos de una sesion incompleta
  autenticacion.cerrarSesion();

  // Redirigir al inicio de sesion
  return router.createUrlTree(['/inicio-sesion']);

};

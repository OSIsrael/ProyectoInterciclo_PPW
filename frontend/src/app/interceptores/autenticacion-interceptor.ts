import {
  HttpInterceptorFn,
  HttpErrorResponse
} from '@angular/common/http';

import { inject } from '@angular/core';
import { Router } from '@angular/router';

import { catchError, throwError } from 'rxjs';

import { Autenticacion } from '../servicios/autenticacion';

export const autenticacionInterceptor: HttpInterceptorFn = (
  solicitud,
  siguiente
) => {

  const autenticacion = inject(Autenticacion);
  const router = inject(Router);

  const token = autenticacion.obtenerToken();

  // Comprobar si la solicitud corresponde a nuestra API
  const esApi = solicitud.url.startsWith(
    'http://localhost:3000/api/'
  );

  const esLogin = solicitud.url ===
    'http://localhost:3000/api/autenticacion/login';

  // No modificar solicitudes externas ni el login
  if (!esApi || esLogin) {

    return siguiente(solicitud);
  }

  // Comprobar si la sesion ha expirado
  if (token && !autenticacion.sesionActiva()) {

    autenticacion.cerrarSesion();

    router.navigate(['/inicio-sesion']);

    return throwError(() => new HttpErrorResponse({
      status: 401,
      statusText: 'Sesion expirada'
    }));
  }

  // Agregar el token a la peticion
  const solicitudAutenticada = token
    ? solicitud.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    })
    : solicitud;

  return siguiente(solicitudAutenticada).pipe(

    catchError((error: HttpErrorResponse) => {

      // Cerrar sesion si el servidor rechaza el token actual
      if (
        error.status === 401 &&
        token &&
        autenticacion.obtenerToken() === token
      ) {

        autenticacion.cerrarSesion();

        router.navigate(['/inicio-sesion']);
      }

      return throwError(() => error);
    })
  );
};

import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { Inventario } from '../inventario/inventario';
import { ReporteIncidencias } from '../reporte-incidencias/reporte-incidencias';
import { GestionIncidencias } from '../gestion-incidencias/gestion-incidencias';
import { Notificaciones } from '../notificaciones/notificaciones';

import { Autenticacion } from '../../servicios/autenticacion';
import { UsuarioAutenticado } from '../../modelos/autenticacion';

@Component({
  selector: 'app-bienvenida',

  imports: [
    Inventario,
    ReporteIncidencias,
    GestionIncidencias,
    Notificaciones,
    RouterLink
  ],

  templateUrl: './bienvenida.html',
  styleUrl: './bienvenida.css'
})
export class Bienvenida implements OnInit {

  private readonly autenticacion = inject(Autenticacion);
  private readonly router = inject(Router);

  usuario: UsuarioAutenticado | null = null;

  // Recuperar los datos de la sesion
  ngOnInit(): void {

    this.usuario = this.autenticacion.obtenerUsuario();

    if (!this.usuario || !this.autenticacion.sesionActiva()) {

      this.router.navigate(['/inicio-sesion']);

      return;
    }

    // Consultar el perfil directamente al backend
    this.autenticacion.obtenerPerfil().subscribe({

      next: (respuesta) => {

        console.log('Perfil obtenido correctamente');

        this.usuario = respuesta.usuario;

      },

      error: (error) => {

        console.error(
          'Error al consultar el perfil:',
          error.status
        );

        if (error.status === 401 || error.status === 403) {

          this.cerrarSesion();

        }

      }

    });

  }

  // Obtener el nombre completo del rol
  obtenerRol(): string {

    switch (this.usuario?.usu_rol) {

      case 'A':
        return 'Administrador';

      case 'D':
        return 'Docente';

      case 'E':
        return 'Estudiante';

      default:
        return 'Desconocido';

    }

  }

  // Cerrar la sesion del usuario
  cerrarSesion(): void {

    this.autenticacion.cerrarSesion();

    this.router.navigate(['/inicio-sesion']);

  }

}

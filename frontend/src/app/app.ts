import { Component, inject, computed, signal } from '@angular/core';

import {
  RouterOutlet,
  RouterLink,
  RouterLinkActive,
  Router,
  NavigationEnd
} from '@angular/router';

import { filter } from 'rxjs';

import {
  takeUntilDestroyed
} from '@angular/core/rxjs-interop';

import { Autenticacion } from './servicios/autenticacion';

import {
  UsuarioAutenticado
} from './modelos/autenticacion';

// Roles disponibles en el sistema
type Rol = 'A' | 'D' | 'E';

// Estructura de una opcion del menu
interface OpcionMenu {

  nombre: string;
  ruta: string;
  icono: string;
  roles: Rol[];

}

@Component({
  selector: 'app-root',
  standalone: true,

  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive
  ],

  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {

  private readonly autenticacion = inject(Autenticacion);
  private readonly router = inject(Router);

  // Estado del usuario autenticado
  readonly usuario = signal<UsuarioAutenticado | null>(null);

  // Estado del menu lateral
  readonly menuAbierto = signal(true);

  // Ruta actual
  readonly rutaActual = signal(this.router.url);

  // Opciones disponibles en el sistema
  private readonly opcionesMenu: OpcionMenu[] = [

    {
      nombre: 'Inicio',
      ruta: '/bienvenida',
      icono: '⌂',
      roles: ['A', 'D', 'E']
    },

    {
      nombre: 'Gestion de usuarios',
      ruta: '/usuarios',
      icono: '♙',
      roles: ['A']
    },

    {
      nombre: 'Laboratorios',
      ruta: '/laboratorios',
      icono: '▣',
      roles: ['A', 'D', 'E']
    },

    {
      nombre: 'Gestion de horarios',
      ruta: '/horarios/gestion',
      icono: '◷',
      roles: ['A']
    },

    {
      nombre: 'Calendario semanal',
      ruta: '/horarios/calendario',
      icono: '▦',
      roles: ['A', 'D', 'E']
    },

    {
      nombre: 'Aprobar solicitudes',
      ruta: '/reservas/admin',
      icono: '✓',
      roles: ['A']
    },

    {
      nombre: 'Solicitar laboratorio',
      ruta: '/reservas/docente',
      icono: '+',
      roles: ['D']
    },

    {
      nombre: 'Reservar equipo',
      ruta: '/reservas/estudiante',
      icono: '+',
      roles: ['E']
    },

    {
      nombre: 'Historial de reservas',
      ruta: '/reservas/historial',
      icono: '≡',
      roles: ['A', 'D', 'E']
    },
    {
      nombre: 'Notificaciones',
      ruta: '/notificaciones',
      icono: '♧',
      roles: ['A', 'D', 'E']
    },

    {
      nombre: 'Inventario',
      ruta: '/inventario',
      icono: '▤',
      roles: ['A']
    },

    {
      nombre: 'Gestion de incidencias',
      ruta: '/incidencias/gestion',
      icono: '⚙',
      roles: ['A']
    },

    {
      nombre: 'Reporte de ocupación',
      ruta: '/reportes/ocupacion',
      icono: '▥',
      roles: ['A']
    },

    {
      nombre: 'Reportar incidencia',
      ruta: '/incidencias/reporte',
      icono: '⚠',
      roles: ['D', 'E']
    }

  ];

  // Filtrar las opciones segun el rol
  readonly menuFiltrado = computed(() => {

    const usuarioActual = this.usuario();

    if (!usuarioActual) {

      return [];

    }

    return this.opcionesMenu.filter(opcion =>
      opcion.roles.includes(usuarioActual.usu_rol)
    );

  });

  // Obtener el nombre del rol
  readonly nombreRol = computed(() => {

    switch (this.usuario()?.usu_rol) {

      case 'A':
        return 'Administrador';

      case 'D':
        return 'Docente';

      case 'E':
        return 'Estudiante';

      default:
        return '';

    }

  });

  // Determinar si se debe mostrar el menu
  readonly mostrarMenu = computed(() => {

    const ruta = this.rutaActual().split(/[?#]/)[0];

    return this.usuario() !== null &&
      ruta !== '/inicio-sesion' &&
      ruta !== '/';

  });

  constructor() {

    this.actualizarUsuario();

    // Actualizar la sesion despues de cada navegacion
    this.router.events.pipe(

      filter(evento => evento instanceof NavigationEnd),

      takeUntilDestroyed()

    ).subscribe(evento => {

      this.rutaActual.set(evento.urlAfterRedirects);

      this.actualizarUsuario();

    });

  }

  // Recuperar el usuario de la sesion
  private actualizarUsuario(): void {

    if (this.autenticacion.sesionActiva()) {

      this.usuario.set(
        this.autenticacion.obtenerUsuario()
      );

    } else {

      this.usuario.set(null);

    }

  }

  // Mostrar u ocultar el menu lateral
  alternarMenu(): void {

    this.menuAbierto.update(estado => !estado);

  }

  // Cerrar sesion
  cerrarSesion(): void {

    this.autenticacion.cerrarSesion();

    this.usuario.set(null);

    this.router.navigate(['/inicio-sesion']);

  }

}

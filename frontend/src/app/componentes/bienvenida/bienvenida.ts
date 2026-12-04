
import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { Autenticacion } from '../../servicios/autenticacion';
import { UsuarioAutenticado } from '../../modelos/autenticacion';

type Rol = 'A' | 'D' | 'E';

interface ModuloPanel {
    nombre: string;
    descripcion: string;
    ruta: string;
    icono: string;
    roles: Rol[];
}

@Component({
    selector: 'app-bienvenida',
    imports: [RouterLink],
    templateUrl: './bienvenida.html',
    styleUrl: './bienvenida.css'
})
export class Bienvenida implements OnInit {

    private readonly autenticacion = inject(Autenticacion);
    private readonly router = inject(Router);

    usuario: UsuarioAutenticado | null = null;

    readonly modulos: ModuloPanel[] = [

        {
            nombre: 'Notificaciones',
            descripcion: 'Consulta tus alertas y novedades del sistema.',
            ruta: '/notificaciones',
            icono: '♧',
            roles: ['A', 'D', 'E']
        },

        {
            nombre: 'Gestion de usuarios',
            descripcion: 'Administra los usuarios registrados en el sistema.',
            ruta: '/usuarios',
            icono: '♙',
            roles: ['A']
        },

        {
            nombre: 'Laboratorios',
            descripcion: 'Consulta los laboratorios, su capacidad y disponibilidad.',
            ruta: '/laboratorios',
            icono: '▣',
            roles: ['A', 'D', 'E']
        },

        {
            nombre: 'Inventario',
            descripcion: 'Administra los equipos informaticos de los laboratorios.',
            ruta: '/inventario',
            icono: '▤',
            roles: ['A']
        },

        {
            nombre: 'Gestion de horarios',
            descripcion: 'Configura horarios y bloqueos de los laboratorios.',
            ruta: '/horarios/gestion',
            icono: '◷',
            roles: ['A']
        },

        {
            nombre: 'Calendario semanal',
            descripcion: 'Consulta las franjas horarias disponibles.',
            ruta: '/horarios/calendario',
            icono: '▦',
            roles: ['A', 'D', 'E']
        },

        {
            nombre: 'Aprobar solicitudes',
            descripcion: 'Revisa y responde las solicitudes de los docentes.',
            ruta: '/reservas/admin',
            icono: '✓',
            roles: ['A']
        },

        {
            nombre: 'Solicitar laboratorio',
            descripcion: 'Solicita un laboratorio completo para tus actividades academicas.',
            ruta: '/reservas/docente',
            icono: '+',
            roles: ['D']
        },

        {
            nombre: 'Reservar equipo',
            descripcion: 'Reserva un equipo para tus practicas individuales.',
            ruta: '/reservas/estudiante',
            icono: '+',
            roles: ['E']
        },

        {
            nombre: 'Historial de reservas',
            descripcion: 'Consulta el historial y estado de las reservas.',
            ruta: '/reservas/historial',
            icono: '≡',
            roles: ['A', 'D', 'E']
        },

        {
            nombre: 'Gestion de incidencias',
            descripcion: 'Revisa y gestiona las incidencias reportadas.',
            ruta: '/incidencias/gestion',
            icono: '⚙',
            roles: ['A']
        },

        {
            nombre: 'Reporte de ocupación',
            descripcion: 'Consulta la ocupación de los laboratorios por período.',
            ruta: '/reportes/ocupacion',
            icono: '▥',
            roles: ['A']
        },

        {
            nombre: 'Equipos con más incidencias',
            descripcion: 'Identifica los equipos con mayor cantidad de problemas registrados.',
            ruta: '/reportes/equipos-incidencias',
            icono: '▤',
            roles: ['A']
        },

        {
            nombre: 'Reportar incidencia',
            descripcion: 'Informa sobre problemas en los equipos de laboratorio.',
            ruta: '/incidencias/reporte',
            icono: '⚠',
            roles: ['D', 'E']
        }

    ];

    // Recuperar los datos de la sesion
    ngOnInit(): void {

        this.usuario = this.autenticacion.obtenerUsuario();

        if (!this.usuario || !this.autenticacion.sesionActiva()) {

            this.router.navigate(['/inicio-sesion']);

            return;
        }

        this.autenticacion.obtenerPerfil().subscribe({

            next: (respuesta) => {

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

    // Obtener los modulos permitidos
    obtenerModulos(): ModuloPanel[] {

        const usuarioActual = this.usuario;

        if (!usuarioActual) {
            return [];
        }

        return this.modulos.filter(modulo =>
            modulo.roles.includes(usuarioActual.usu_rol)
        );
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

    // Cerrar sesion
    cerrarSesion(): void {

        this.autenticacion.cerrarSesion();

        this.router.navigate(['/inicio-sesion']);
    }
}

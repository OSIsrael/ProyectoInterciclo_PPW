
import { Routes } from '@angular/router';

// Componentes Persona 1
import { InicioSesion } from './componentes/inicio-sesion/inicio-sesion';
import { Bienvenida } from './componentes/bienvenida/bienvenida';
import { GestionUsuarios } from './componentes/gestion-usuarios/gestion-usuarios';
import { GestionLaboratorios } from './componentes/gestion-laboratorios/gestion-laboratorios';

// Componentes Persona 2
import { GestionHorariosComponent } from './horarios/gestion-horarios/gestion-horarios';
import { CalendarioSemanalComponent } from './horarios/calendario-semanal/calendario-semanal';
import { SolicitudDocenteComponent } from './reservas/solicitud-docente/solicitud-docente';
import { ReservaEstudianteComponent } from './reservas/reserva-estudiante/reserva-estudiante';
import { AprobacionAdminComponent } from './reservas/aprobacion-admin/aprobacion-admin';
import { HistorialReservasComponent } from './reservas/historial-reservas/historial-reservas';

// Componentes Persona 3
import { Inventario } from './componentes/inventario/inventario';
import { Notificaciones } from './componentes/notificaciones/notificaciones';
import { GestionIncidencias } from './componentes/gestion-incidencias/gestion-incidencias';
import { ReporteIncidencias } from './componentes/reporte-incidencias/reporte-incidencias';
import { ReporteOcupacionComponent } from './componentes/reporte-ocupacion/reporte-ocupacion';

// Guards de seguridad
import { autenticacionGuard } from './guards/autenticacion-guard';
import { rolesGuard } from './guards/roles-guard';

export const routes: Routes = [

    // ==========================================
    // RUTAS PUBLICAS
    // ==========================================

    {
        path: '',
        redirectTo: 'inicio-sesion',
        pathMatch: 'full'
    },

    {
        path: 'inicio-sesion',
        component: InicioSesion
    },

    // ==========================================
    // RUTAS PARA TODOS LOS USUARIOS
    // ==========================================

    {
        path: 'bienvenida',
        component: Bienvenida,
        canActivate: [autenticacionGuard]
    },

    {
        path: 'laboratorios',
        component: GestionLaboratorios,
        canActivate: [
            autenticacionGuard,
            rolesGuard
        ],
        data: {
            roles: ['A', 'D', 'E']
        }
    },

    {
        path: 'horarios/calendario',
        component: CalendarioSemanalComponent,
        canActivate: [
            autenticacionGuard,
            rolesGuard
        ],
        data: {
            roles: ['A', 'D', 'E']
        }
    },

    {
        path: 'reservas/historial',
        component: HistorialReservasComponent,
        canActivate: [
            autenticacionGuard,
            rolesGuard
        ],
        data: {
            roles: ['A', 'D', 'E']
        }
    },

    // ==========================================
    // RUTAS EXCLUSIVAS DEL ADMINISTRADOR
    // ==========================================

    {
        path: 'usuarios',
        component: GestionUsuarios,
        canActivate: [
            autenticacionGuard,
            rolesGuard
        ],
        data: {
            roles: ['A']
        }
    },

    {
        path: 'horarios/gestion',
        component: GestionHorariosComponent,
        canActivate: [
            autenticacionGuard,
            rolesGuard
        ],
        data: {
            roles: ['A']
        }
    },

    {
        path: 'reservas/admin',
        component: AprobacionAdminComponent,
        canActivate: [
            autenticacionGuard,
            rolesGuard
        ],
        data: {
            roles: ['A']
        }
    },

    // ==========================================
    // RUTAS EXCLUSIVAS DEL DOCENTE
    // ==========================================

    {
        path: 'reservas/docente',
        component: SolicitudDocenteComponent,
        canActivate: [
            autenticacionGuard,
            rolesGuard
        ],
        data: {
            roles: ['D']
        }
    },

    // ==========================================
    // RUTAS EXCLUSIVAS DEL ESTUDIANTE
    // ==========================================

    {
        path: 'reservas/estudiante',
        component: ReservaEstudianteComponent,
        canActivate: [
            autenticacionGuard,
            rolesGuard
        ],
        data: {
            roles: ['E']
        }
    },

    // ==========================================
    // MODULOS DE PERSONA 3
    // ==========================================

    // Notificaciones para todos los usuarios
    {
        path: 'notificaciones',
        component: Notificaciones,
        canActivate: [
            autenticacionGuard,
            rolesGuard
        ],
        data: {
            roles: ['A', 'D', 'E']
        }
    },

    // Inventario exclusivo del administrador
    {
        path: 'inventario',
        component: Inventario,
        canActivate: [
            autenticacionGuard,
            rolesGuard
        ],
        data: {
            roles: ['A']
        }
    },

    // Gestion de incidencias
    {
        path: 'incidencias/gestion',
        component: GestionIncidencias,
        canActivate: [
            autenticacionGuard,
            rolesGuard
        ],
        data: {
            roles: ['A']
        }
    },

    // Reportar incidencias
    {
        path: 'incidencias/reporte',
        component: ReporteIncidencias,
        canActivate: [
            autenticacionGuard,
            rolesGuard
        ],
        data: {
            roles: ['D', 'E']
        }
    },

    // Reporte de ocupacion exclusivo del administrador
    {
        path: 'reportes/ocupacion',
        component: ReporteOcupacionComponent,
        canActivate: [
            autenticacionGuard,
            rolesGuard
        ],
        data: {
            roles: ['A']
        }
    },

    // ==========================================
    // RUTA NO ENCONTRADA
    // ==========================================

    {
        path: '**',
        redirectTo: 'inicio-sesion'
    }

];

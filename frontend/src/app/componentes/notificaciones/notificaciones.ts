import { Component, inject, OnInit, signal, computed, DestroyRef } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { Notificacion } from '../../modelos/notificacion';
import { Api } from '../../servicios/api';
import { Autenticacion } from '../../servicios/autenticacion';

@Component({
	imports: [DatePipe, RouterLink, FormsModule],
	selector: 'app-notificaciones',
	styleUrl: './notificaciones.css',
	templateUrl: './notificaciones.html',
})
export class Notificaciones implements OnInit {

	private readonly api = inject(Api);
	private readonly autenticacion = inject(Autenticacion);
	private readonly destroyRef = inject(DestroyRef);

	// Estado de la bandeja
	readonly notificaciones = signal<Notificacion[]>([]);
	readonly cargando = signal(false);
	readonly marcando = signal<number | null>(null);

	readonly error = signal('');
	readonly aviso = signal('');

    readonly esAdministrador =
        this.autenticacion.obtenerUsuario()?.usu_rol === 'A';

    readonly filtroLectura = signal<'todas' | 'N' | 'S'>('todas');

    readonly notificacionesFiltradas = computed(() => {
        const filtro = this.filtroLectura();
        return this.notificaciones().filter(n =>
            filtro === 'todas' || n.not_leida === filtro
        );
    });

	//contador calcula num notificaciones sin leer automaticamente
    readonly pendientes = computed(() =>
        this.notificaciones().filter(
			notificacion => notificacion.not_leida === 'N').length
    );

	readonly tipos: Record<string, string> = {
        INCIDENCIA: 'Incidencia',
        SOLICITUD_RESERVA: 'Solicitud de reserva',
        RESERVA_APROBADA: 'Reserva aprobada',
        RESERVA_RECHAZADA: 'Reserva rechazada',
        EQUIPO_NO_DISPONIBLE: 'Equipo no disponible'
    };

	ngOnInit(): void {
        this.cargarNotificaciones();
    }

	//recuperar notificaciones del usuario autenticado
    cargarNotificaciones(): void {

        if (this.cargando() || this.marcando() !== null) {
            return;
        }

        this.error.set('');
        this.aviso.set('');

        const token = this.autenticacion.obtenerToken();

        if (!token) {
            this.notificaciones.set([]);
            this.error.set('Debes iniciar sesión nuevamente.');
            return;
        }

        this.cargando.set(true);

        this.api.listarNotificaciones(token).pipe(
            takeUntilDestroyed(this.destroyRef),
            finalize(() => this.cargando.set(false))
        ).subscribe({

            next: (lista) => {
                this.notificaciones.set(lista);
            },

            error: (error) => {

                if (error.status === 401 || error.status === 403) {
                    this.notificaciones.set([]);
                }

                this.error.set(
                    error.status === 0
                    ? 'No se pudo conectar con el servidor. Restablece la conexión y pulsa Actualizar.'
                    : error.error?.mensaje ?? 'No se pudieron cargar las notificaciones.'
                );
            }
        });
    }

	//actualizar lectura en SQLite y en la interfaz
	marcarComoLeida(notificacion: Notificacion): void{
		if (notificacion.not_leida === 'S' || this.marcando() !== null ||
            this.cargando()) {
            return;
        }

		this.error.set('');
        this.aviso.set('');

        const token = this.autenticacion.obtenerToken();

		if (!token) {
            this.notificaciones.set([]);
            this.error.set('Debes iniciar sesión nuevamente.');
            return;
        }

		this.marcando.set(notificacion.not_codigo);

        this.api.marcarNotificacionLeida(notificacion.not_codigo,token
        ).pipe(
			takeUntilDestroyed(this.destroyRef),
            finalize(() => this.marcando.set(null))
        ).subscribe({

            next: (respuesta) => {
                this.notificaciones.update(lista =>
                    lista.map(elemento =>
                        elemento.not_codigo === notificacion.not_codigo
                            ? { ...elemento, not_leida: 'S' }
                            : elemento
                    )
                );
                this.aviso.set(respuesta.mensaje);
            },

            error: (error) => {

                if (error.status === 401 || error.status === 403) {
                    this.notificaciones.set([]);
                }

                this.error.set(
                    error.status === 0
                    ? 'No se pudo conectar con el servidor. Actualiza la bandeja antes de reintentar.'
                    : error.error?.mensaje ?? 'No se pudo marcar la notificación como leída.'
                );
            }
        });
	}

	//SQLite almacena CURRENT_TIMESTAMP en UTC
    convertirFecha(fecha: string): string {
        return fecha.replace(' ', 'T') + 'Z';
    }
}

import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

import { Equipo } from '../../modelos/equipo';
import { NuevaIncidencia, PrioridadIncidencia } from '../../modelos/incidencia';

import { Api } from '../../servicios/api';
import { Autenticacion } from '../../servicios/autenticacion';

@Component({
	imports: [FormsModule],
	selector: 'app-reporte-incidencias',
	styleUrl: './reporte-incidencias.css',
	templateUrl: './reporte-incidencias.html',
})
export class ReporteIncidencias implements OnInit {
	private readonly api = inject(Api);
	private readonly autenticacion = inject(Autenticacion);

	readonly equipos = signal<Equipo[]>([]);
	readonly cargando = signal(true);
	readonly guardando = signal(false);
	readonly errorCarga = signal(false);
	readonly error = signal('');
	readonly aviso = signal('');

	codigoEquipo: number | null = null;
	descripcion = '';
	prioridad: PrioridadIncidencia = 'M';

	ngOnInit(): void {
		this.cargarEquipos();
	}

	cargarEquipos(): void {
		this.cargando.set(true);
		this.errorCarga.set(false);

		this.api.listarEquipos().subscribe({
			next: (lista) => {
				this.equipos.set(lista);
				this.cargando.set(false);
			},
			error: () => {
				this.errorCarga.set(true);
				this.cargando.set(false);
			}
		});
	}


	registrarIncidencia(formulario: NgForm): void {
		if (this.guardando()) return;

		this.error.set('');
        this.aviso.set('');

		const token = this.autenticacion.obtenerToken();

        if (!token){
            this.error.set('Debes iniciar sesión nuevamente.');
            return;
        }

		if (this.codigoEquipo === null ||
            !this.equipos().some(e => e.equ_codigo === this.codigoEquipo)) {
            this.error.set('Selecciona un equipo válido.');
            return;
        }

        if (!this.descripcion.trim()) {
            this.error.set('Describe el problema del equipo. No se admite un texto vacío.');
            return;
        }

        if (formulario.invalid) {
            this.error.set('Revisa los campos obligatorios del formulario.');
            return;
        }

		const incidencia: NuevaIncidencia = {
            codigoEquipo: this.codigoEquipo,
            descripcion: this.descripcion.trim(),
            prioridad: this.prioridad
        };

		this.guardando.set(true);

		this.api.crearIncidencia(incidencia, token).subscribe({
            next: (respuesta) => {
                this.guardando.set(false);
                this.aviso.set(respuesta.mensaje);

                formulario.resetForm({
                    codigoEquipo: null,
                    descripcion: '',
                    prioridad: 'M'
                });
            },
            error: (error) => {
                this.guardando.set(false);
                this.error.set(
                    error.status === 0
                    ? 'No se pudo conectar con el servidor. Tus datos se conservan. Revisa la conexión e intenta nuevamente.'
                    : error.error?.mensaje ?? 'No se pudo registrar la incidencia.'
                );
            }
        });

	}
}

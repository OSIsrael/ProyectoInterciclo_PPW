import { Component, inject, OnInit, signal, output } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Incidencia, GestionIncidencia } from '../../modelos/incidencia';

import { Api } from '../../servicios/api';
import { Autenticacion } from '../../servicios/autenticacion';

@Component({
	imports: [FormsModule],
	selector: 'app-gestion-incidencias',
	styleUrl: './gestion-incidencias.css',
	templateUrl: './gestion-incidencias.html',
})
export class GestionIncidencias implements OnInit {
	private readonly api = inject(Api);
	private readonly autenticacion = inject(Autenticacion);

	readonly incidencias = signal<Incidencia[]>([]);
	readonly seleccionada = signal<Incidencia | null>(null);

	readonly cargando = signal(true);
	readonly guardando = signal(false);
	readonly error = signal('');
	readonly aviso = signal('');

	readonly gestionActualizada = output<void>();

	readonly prioridades = { B: 'Baja', M: 'Media', A: 'Alta' };

	readonly estadosIncidencia = { P: 'Pendiente', E: 'En proceso', R: 'Resuelta' };

	readonly estadosEquipo = { O: 'Operativo', D: 'Dañado', R: 'En reparación' };

	gestion: GestionIncidencia = { estadoIncidencia: 'P', estadoEquipo: 'O', comentario: '' };

	ngOnInit(): void {
		this.cargarIncidencias();
	}

	cargarIncidencias(): void{
		this.cargando.set(true);
        this.error.set('');

		const token = this.autenticacion.obtenerToken();

		if (!token){
            this.error.set('Debes iniciar sesión nuevamente.');
            this.cargando.set(false);
            return;
        }

		this.api.listarIncidencias(token).subscribe({

            next: (lista) => {
                this.incidencias.set(lista);
                this.cargando.set(false);
            },

            error: (error) => {
                this.error.set(
                    error.error?.mensaje ??
                    'No se pudieron cargar las incidencias.'
                );
                this.cargando.set(false);
            }
        });
	}

	seleccionarIncidencia(incidencia: Incidencia): void {

        this.seleccionada.set(incidencia);
        this.aviso.set('');
        this.error.set('');

        this.gestion = {
            estadoIncidencia: incidencia.inc_estado,
            estadoEquipo: incidencia.equ_estado,
            comentario: incidencia.inc_comentario_admin ?? ''
        };
    }

	cancelarGestion(): void {
        this.seleccionada.set(null);
        this.error.set('');
    }

	guardarGestion(formulario: NgForm):void{
		if (formulario.invalid || this.guardando()) return;

		const incidencia = this.seleccionada();
        const token = this.autenticacion.obtenerToken();

		if (!incidencia || !token) {
            this.error.set('No se pudo identificar la incidencia o la sesión.');
            return;
        }

		this.guardando.set(true);
        this.error.set('');
        this.aviso.set('');

		this.api.actualizarIncidencia(
            incidencia.inc_codigo,
            this.gestion,
            token
        ).subscribe({

            next: (respuesta) => {
                this.guardando.set(false);
                this.seleccionada.set(null);
                this.aviso.set(respuesta.mensaje);

                this.cargarIncidencias();
                this.gestionActualizada.emit();
            },

            error: (error) => {
                this.guardando.set(false);
                this.error.set(
                    error.error?.mensaje ??
                    'No se pudo actualizar la incidencia.'
                );
            }
        });
	}
}

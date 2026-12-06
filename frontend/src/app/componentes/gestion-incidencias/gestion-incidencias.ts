import { Component, inject, OnInit, signal, output, computed } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Incidencia, GestionIncidencia } from '../../modelos/incidencia';

import { Api } from '../../servicios/api';
import { Autenticacion } from '../../servicios/autenticacion';

@Component({
	imports: [FormsModule, DatePipe],
	selector: 'app-gestion-incidencias',
	styleUrl: './gestion-incidencias.css',
	templateUrl: './gestion-incidencias.html',
})
export class GestionIncidencias implements OnInit {
	private readonly api = inject(Api);
	private readonly autenticacion = inject(Autenticacion);
    private readonly ruta = inject(ActivatedRoute);
    private readonly router = inject(Router);

	readonly incidencias = signal<Incidencia[]>([]);
	readonly seleccionada = signal<Incidencia | null>(null);

    readonly busqueda = signal('');
    readonly filtroEstado = signal<'todas' | 'P' | 'E' | 'R'>('todas');
    readonly filtroPrioridad = signal<'todas' | 'B' | 'M' | 'A'>('todas');

    readonly incidenciasFiltradas = computed(() => {
        const texto = this.busqueda().trim().toLowerCase();
        const esId = /^#?\d+$/.test(texto);
        const estado = this.filtroEstado();
        const prioridad = this.filtroPrioridad();

        return this.incidencias().filter(i => {
            const coincideTexto = !texto || (esId
                ? i.inc_codigo === Number(texto.replace('#', ''))
                : [i.equ_codigo_inventario, i.lab_nombre, i.inc_descripcion]
                    .some(valor => valor.toLowerCase().includes(texto)));

            return coincideTexto &&
                (estado === 'todas' || i.inc_estado === estado) &&
                (prioridad === 'todas' || i.inc_prioridad === prioridad);
        });
    });

    readonly resumen = computed(() => {
        const lista = this.incidencias();
        return {
            total: lista.length,
            pendientes: lista.filter(i => i.inc_estado === 'P').length,
            enProceso: lista.filter(i => i.inc_estado === 'E').length,
            resueltas: lista.filter(i => i.inc_estado === 'R').length
        };
    });

    readonly activasPorEquipo = computed(() => {
        const conteo = new Map<number, number>();
        for (const incidencia of this.incidencias()) {
            if (incidencia.inc_estado !== 'R') {
                const id = incidencia.equ_codigo;
                conteo.set(id, (conteo.get(id) ?? 0) + 1);
            }
        }
        return conteo;
    });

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
        const id = this.ruta.snapshot.queryParamMap.get('incidencia');
        if (id && /^[1-9]\d*$/.test(id)) {
            this.busqueda.set('#' + id);
        }
		this.cargarIncidencias();
	}

    limpiarFiltros(): void {
        if (this.seleccionada() || this.guardando()) return;
        this.busqueda.set('');
        this.filtroEstado.set('todas');
        this.filtroPrioridad.set('todas');

        if (this.ruta.snapshot.queryParamMap.has('incidencia')) {
            void this.router.navigate([], {
                relativeTo: this.ruta,
                queryParams: { incidencia: null },
                queryParamsHandling: 'merge',
                replaceUrl: true
            });
        }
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
                    error.status === 0
                    ? 'No se pudo conectar con el servidor. Restablece la conexión y actualiza el listado.'
                    : error.error?.mensaje ?? 'No se pudieron cargar las incidencias.'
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
                    error.status === 0
                    ? 'No se pudo conectar con el servidor. Tus cambios se conservan. Restablece la conexión y vuelve a guardar.'
                    : error.error?.mensaje ?? 'No se pudo actualizar la incidencia. Intenta nuevamente.'
                );
            }
        });
	}
    convertirFecha(fecha: string): string {
        const iso = fecha.replace(' ', 'T');
        return /(?:Z|[+-]\d{2}:?\d{2})$/i.test(iso) ? iso : iso + 'Z';
    }
}

import { Component, inject,OnInit, signal, computed,DestroyRef} from '@angular/core';

import { finalize } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { Api } from '../../servicios/api';
import { Autenticacion } from '../../servicios/autenticacion';
import { ReporteEquipoIncidencias } from '../../modelos/reporte';

@Component({
    selector: 'app-reporte-equipos-incidencias',
    imports: [],
    templateUrl: './reporte-equipos-incidencias.html',
    styleUrl: './reporte-equipos-incidencias.css'
})
export class ReporteEquiposIncidenciasComponent implements OnInit {

    private readonly api = inject(Api);
    private readonly autenticacion = inject(Autenticacion);
    private readonly destroyRef = inject(DestroyRef);

    //estado del reporte
    readonly equipos = signal<ReporteEquipoIncidencias[]>([]);
    readonly cargando = signal(false);
    readonly error = signal('');

    //indicadores generales del reporte
    readonly totalIncidencias = computed(() =>
        this.equipos().reduce(
            (total, equipo) => total + equipo.total_incidencias, 0
        )
    );

    readonly incidenciasSinResolver = computed(() =>
        this.equipos().reduce(
            (total, equipo) => total + equipo.pendientes + equipo.en_proceso,0
        )
    );

    // Valor máximo para comparar las barras de incidencias
    readonly maximoIncidencias = computed(() =>
        this.equipos()[0]?.total_incidencias ?? 1
    );

    readonly estadosEquipo: Record<string, string> = {
        O: 'Operativo',
        D: 'Dañado',
        R: 'En reparación'
    };

    ngOnInit(): void {
        this.cargarReporte();
    }

    //consultar el reporte mediante la API
    cargarReporte(): void {

        if (this.cargando()) {
            return;
        }

        this.error.set('');
        this.equipos.set([]);

        const token = this.autenticacion.obtenerToken();

        if (!token) {
            this.error.set('Debes iniciar sesión nuevamente.');
            return;
        }

        this.cargando.set(true);

        this.api.obtenerReporteEquiposIncidencias(token).pipe(

            takeUntilDestroyed(this.destroyRef),
            finalize(() => this.cargando.set(false))

        ).subscribe({

            next: (lista) => {
                this.equipos.set(lista);
            },

            error: (error) => {
                this.error.set( error.error?.mensaje ??
                    'No se pudo consultar el reporte de incidencias.'
                );

            }

        });
    }
}

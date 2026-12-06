
import {Component,inject,OnInit,signal,DestroyRef} from '@angular/core';

import { FormsModule } from '@angular/forms';
import { DecimalPipe } from '@angular/common';

import { finalize } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { Api } from '../../servicios/api';
import { Autenticacion } from '../../servicios/autenticacion';
import { ReporteOcupacion } from '../../modelos/reporte';

@Component({
    selector: 'app-reporte-ocupacion',
    imports: [FormsModule, DecimalPipe],
    templateUrl: './reporte-ocupacion.html',
    styleUrl: './reporte-ocupacion.css'
})
export class ReporteOcupacionComponent implements OnInit {

    private readonly api = inject(Api);
    private readonly autenticacion = inject(Autenticacion);
    private readonly destroyRef = inject(DestroyRef);

    readonly laboratorios = signal<ReporteOcupacion[]>([]);

    readonly desde = signal('');
    readonly hasta = signal('');

    readonly cargando = signal(false);
    readonly error = signal('');
    readonly periodoConsultado = signal('');

    ngOnInit(): void {
        this.establecerSemanaActual();
        this.cargarReporte();
    }

    // Convertir fecha local al formato requerido por la API
    private formatearFecha(fecha: Date): string {

        const anio = fecha.getFullYear();

        const mes = String(
            fecha.getMonth() + 1
        ).padStart(2, '0');

        const dia = String(
            fecha.getDate()
        ).padStart(2, '0');

        return `${anio}-${mes}-${dia}`;
    }

    // Establecer lunes y domingo de la semana actual
    private establecerSemanaActual(): void {

        const lunes = new Date();
        const diferencia = (lunes.getDay() + 6) % 7;

        lunes.setDate(
            lunes.getDate() - diferencia
        );

        const domingo = new Date(lunes);

        domingo.setDate(
            lunes.getDate() + 6
        );

        this.desde.set(this.formatearFecha(lunes));
        this.hasta.set(this.formatearFecha(domingo));
    }

    // Consultar la ocupación del período seleccionado
    cargarReporte(): void {

        if (this.cargando()) {
            return;
        }

        this.error.set('');
        this.laboratorios.set([]);
        this.periodoConsultado.set('');

        const desde = this.desde();
        const hasta = this.hasta();

        if (!desde || !hasta || desde > hasta) {
            this.error.set(
                'Seleccione un rango de fechas válido.'
            );
            return;
        }

        // Ambas fechas se incluyen en el reporte.
        const dias = (Date.parse(hasta) - Date.parse(desde)) / 86400000 + 1;
        if (!Number.isFinite(dias) || dias < 1 || dias > 31) {
            this.error.set('Seleccione un período de 1 a 31 días.');
            return;
        }

        const token = this.autenticacion.obtenerToken();

        if (!token) {
            this.error.set(
                'Debes iniciar sesión nuevamente.'
            );
            return;
        }

        this.cargando.set(true);

        this.api.obtenerReporteOcupacion(desde, hasta,token).pipe(
            takeUntilDestroyed(this.destroyRef),
            finalize(() => this.cargando.set(false))
        ).subscribe({

            next: (lista) => {

                this.laboratorios.set(lista);

                this.periodoConsultado.set(
                    `${desde} al ${hasta}`
                );
            },

            error: (error) => {

                this.error.set(
                    error.status === 0
                    ? 'No se pudo conectar con el servidor. Restablece la conexión y pulsa Consultar.'
                    : error.error?.mensaje ?? 'No se pudo consultar el reporte.'
                );
            }
        });
    }
}

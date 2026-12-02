import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';

import {
  HorariosService,
  CalendarioSemanal
} from '../servicios/horarios.service';

import {
  ReservasService,
  LaboratorioItem
} from '../../reservas/servicios/reservas.service';

@Component({
  selector: 'app-calendario-semanal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './calendario-semanal.html',
  styleUrl: './calendario-semanal.css'
})
export class CalendarioSemanalComponent implements OnInit {

  private readonly horariosService = inject(HorariosService);
  private readonly reservasService = inject(ReservasService);
  private readonly detectorCambios = inject(ChangeDetectorRef);

  laboratorios: LaboratorioItem[] = [];

  labSeleccionado = 0;

  fechaReferencia = this.obtenerFechaLocal(new Date());

  calendario: CalendarioSemanal | null = null;

  mensajeError = '';

  cargando = false;

  private numeroConsulta = 0;

  ngOnInit(): void {

    this.reservasService.obtenerCatalogos().pipe(

      finalize(() => this.detectorCambios.markForCheck())

    ).subscribe({

      next: (data) => {

        this.laboratorios = data.laboratorios;

        if (this.laboratorios.length > 0) {

          this.labSeleccionado =
            this.laboratorios[0].lab_codigo;

          this.consultarCalendario();

        } else {

          this.mensajeError =
            'No existen laboratorios registrados.';

        }

      },

      error: (err) => {

        this.mensajeError =
          err.error?.error ||
          'Error al cargar los laboratorios';

      }

    });

  }

  consultarCalendario(): void {

    this.mensajeError = '';
    this.calendario = null;

    const consultaActual = ++this.numeroConsulta;

    if (!Number(this.labSeleccionado) ||
      !this.fechaReferencia) {

      this.cargando = false;

      this.mensajeError =
        'Selecciona un laboratorio y una fecha.';

      return;

    }

    this.cargando = true;

    this.horariosService.obtenerCalendarioSemanal(

      Number(this.labSeleccionado),
      this.fechaReferencia

    ).pipe(

      finalize(() => {

        if (consultaActual === this.numeroConsulta) {

          this.cargando = false;

          this.detectorCambios.markForCheck();

        }

      })

    ).subscribe({

      next: (data) => {

        if (consultaActual === this.numeroConsulta) {

          this.calendario = data;

        }

      },

      error: (err) => {

        if (consultaActual === this.numeroConsulta) {

          this.mensajeError =
            err.error?.error ||
            'Error al cargar el calendario semanal';

        }

      }

    });

  }

  cambiarSemana(diasDelta: number): void {

    if (!this.fechaReferencia) return;

    const fecha = new Date(
      `${this.fechaReferencia}T12:00:00`
    );

    if (Number.isNaN(fecha.getTime())) return;

    fecha.setDate(fecha.getDate() + diasDelta);

    this.fechaReferencia = this.obtenerFechaLocal(fecha);

    this.consultarCalendario();

  }

  // Obtener fecha local en formato YYYY-MM-DD
  private obtenerFechaLocal(fecha: Date): string {

    const anio = fecha.getFullYear();

    const mes = String(
      fecha.getMonth() + 1
    ).padStart(2, '0');

    const dia = String(
      fecha.getDate()
    ).padStart(2, '0');

    return `${anio}-${mes}-${dia}`;

  }

}

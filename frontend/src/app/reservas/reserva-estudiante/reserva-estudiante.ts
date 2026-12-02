import {Component, OnInit, inject, ChangeDetectorRef} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';

import {
  ReservasService,
  LaboratorioItem,
  EquipoItem
} from '../servicios/reservas.service';

import { Autenticacion } from '../../servicios/autenticacion';

@Component({
  selector: 'app-reserva-estudiante',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reserva-estudiante.html',
  styleUrl: './reserva-estudiante.css'
})
export class ReservaEstudianteComponent implements OnInit {

  private readonly reservasService = inject(ReservasService);
  private readonly autenticacion = inject(Autenticacion);
  private readonly detectorCambios = inject(ChangeDetectorRef);
  readonly usuario = this.autenticacion.obtenerUsuario();

  laboratorios: LaboratorioItem[] = [];

  todosEquipos: EquipoItem[] = [];
  equiposFiltrados: EquipoItem[] = [];

  form = {
    lab_codigo: 0,
    equ_codigo: 0,
    fecha: '',
    horaInicio: '11:00',
    horaFin: '13:00',
    res_motivo: ''
  };

  mensajeExito = '';
  mensajeError = '';
  enviando = false;

  ngOnInit(): void {

    this.reservasService.obtenerCatalogos().pipe(

      finalize(() => this.detectorCambios.markForCheck())

    ).subscribe({

      next: (data) => {

        this.laboratorios = data.laboratorios.filter(
          lab => lab.lab_estado === 'D'
        );

        this.todosEquipos = data.equipos;

        if (this.laboratorios.length > 0) {

          this.form.lab_codigo =
            this.laboratorios[0].lab_codigo;

          this.filtrarEquiposPorLab();

        } else {

          this.mensajeError =
            'No existen laboratorios disponibles.';

        }

      },

      error: (err) => {

        this.mensajeError =
          err.error?.error ||
          'Error al cargar los catálogos';

      }

    });

  }

  filtrarEquiposPorLab(): void {

    const labId = Number(this.form.lab_codigo);

    this.equiposFiltrados = this.todosEquipos.filter(
      equipo => equipo.lab_codigo === labId
    );

    this.form.equ_codigo =
      this.equiposFiltrados.length > 0
        ? this.equiposFiltrados[0].equ_codigo
        : 0;

  }

  reservarEquipo(): void {

    if (this.enviando) return;

    this.mensajeExito = '';
    this.mensajeError = '';

    if (!Number(this.form.lab_codigo) ||
      !Number(this.form.equ_codigo) ||
      !this.form.fecha ||
      !this.form.horaInicio ||
      !this.form.horaFin) {

      this.mensajeError =
        'Selecciona un laboratorio, un equipo y una fecha válida.';

      return;

    }

    if (this.form.horaInicio >= this.form.horaFin) {

      this.mensajeError =
        'La hora de inicio debe ser menor que la hora de fin.';

      return;

    }

    const fechaInicio =
      `${this.form.fecha}T${this.form.horaInicio}`;

    const fechaFin =
      `${this.form.fecha}T${this.form.horaFin}`;

    if (new Date(fechaInicio) <= new Date()) {

      this.mensajeError =
        'No puedes realizar reservas en fechas u horas pasadas.';

      return;

    }

    this.enviando = true;

    this.reservasService.reservarEstudiante({

      lab_codigo: Number(this.form.lab_codigo),

      equ_codigo: Number(this.form.equ_codigo),

      res_fecha_hora_inicio: fechaInicio,

      res_fecha_hora_fin: fechaFin,

      res_motivo:
        this.form.res_motivo.trim() ||
        'Práctica individual de estudiante'

    }).pipe(

      finalize(() => {

        this.enviando = false;

        this.detectorCambios.markForCheck();

      })

    ).subscribe({

      next: (res) => {

        this.mensajeExito =
          `Reserva #${res.res_codigo} confirmada automáticamente. Equipo: ${res.equ_codigo_inventario}.`;

        this.form.res_motivo = '';

      },

      error: (err) => {

        this.mensajeError =
          err.error?.error ||
          'No se pudo completar la reserva del equipo';

      }

    });

  }
}

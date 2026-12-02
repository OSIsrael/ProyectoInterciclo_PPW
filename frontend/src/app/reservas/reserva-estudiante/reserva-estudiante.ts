import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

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

  ngOnInit(): void {

    this.reservasService.obtenerCatalogos().subscribe({

      next: (data) => {

        this.laboratorios = data.laboratorios.filter(
          lab => lab.lab_estado === 'D'
        );

        this.todosEquipos = data.equipos;

        if (this.laboratorios.length > 0) {

          this.form.lab_codigo =
            this.laboratorios[0].lab_codigo;

          this.filtrarEquiposPorLab();

        }

      },

      error: (err) => {

        this.mensajeError =
          err.error?.error || 'Error al cargar los catálogos';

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

    this.mensajeExito = '';
    this.mensajeError = '';

    if (!this.form.lab_codigo ||
      !this.form.equ_codigo ||
      !this.form.fecha ||
      !this.form.horaInicio ||
      !this.form.horaFin) {

      this.mensajeError =
        'Selecciona un laboratorio, un equipo y una fecha válida.';

      return;

    }

    this.reservasService.reservarEstudiante({

      lab_codigo: Number(this.form.lab_codigo),

      equ_codigo: Number(this.form.equ_codigo),

      res_fecha_hora_inicio:
        `${this.form.fecha}T${this.form.horaInicio}`,

      res_fecha_hora_fin:
        `${this.form.fecha}T${this.form.horaFin}`,

      res_motivo:
        this.form.res_motivo.trim() ||
        'Práctica individual de estudiante'

    }).subscribe({

      next: (res) => {

        this.mensajeExito =
          `Reserva #${res.res_codigo} confirmada automáticamente (Estado: Aprobada). Equipo: ${res.equ_codigo_inventario}.`;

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

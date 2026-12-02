import {Component, OnInit, inject, ChangeDetectorRef} from '@angular/core';import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import {
  ReservasService,
  LaboratorioItem
} from '../servicios/reservas.service';

import { Autenticacion } from '../../servicios/autenticacion';

@Component({
  selector: 'app-solicitud-docente',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './solicitud-docente.html',
  styleUrl: './solicitud-docente.css'
})
export class SolicitudDocenteComponent implements OnInit {

  private readonly reservasService = inject(ReservasService);
  private readonly autenticacion = inject(Autenticacion);
  private readonly detectorCambios = inject(ChangeDetectorRef);
  readonly usuario = this.autenticacion.obtenerUsuario();

  laboratorios: LaboratorioItem[] = [];

  form = {
    lab_codigo: 0,
    fecha: '',
    horaInicio: '09:00',
    horaFin: '11:00',
    res_asignatura: '',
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

        if (this.laboratorios.length > 0) {

          this.form.lab_codigo =
            this.laboratorios[0].lab_codigo;

        } else {

          this.mensajeError =
            'No existen laboratorios disponibles.';

        }

      },

      error: (err) => {

        this.mensajeError =
          err.error?.error || 'Error al cargar laboratorios';

      }

    });

  }

  enviarSolicitud(): void {

    if (this.enviando) return;

    this.mensajeExito = '';
    this.mensajeError = '';

    if (!Number(this.form.lab_codigo) ||
      !this.form.fecha ||
      !this.form.horaInicio ||
      !this.form.horaFin ||
      !this.form.res_asignatura.trim() ||
      !this.form.res_motivo.trim()) {

      this.mensajeError =
        'Completa todos los campos obligatorios.';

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
        'No puedes solicitar reservas en fechas u horas pasadas.';

      return;

    }

    this.enviando = true;

    this.reservasService.solicitarDocente({

      lab_codigo: Number(this.form.lab_codigo),

      res_fecha_hora_inicio: fechaInicio,

      res_fecha_hora_fin: fechaFin,

      res_asignatura: this.form.res_asignatura.trim(),

      res_motivo: this.form.res_motivo.trim()

    }).pipe(

      finalize(() => {

        this.enviando = false;

        this.detectorCambios.markForCheck();

      })

    ).subscribe({

      next: (res) => {

        this.mensajeExito =
          `Solicitud #${res.res_codigo} registrada correctamente en estado Pendiente (P). Se notificó al administrador.`;

        this.form.res_asignatura = '';
        this.form.res_motivo = '';

      },

      error: (err) => {

        this.mensajeError =
          err.error?.error ||
          'No se pudo enviar la solicitud';

      }

    });

  }
}

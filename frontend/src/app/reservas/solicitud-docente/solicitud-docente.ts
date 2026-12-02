import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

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

  ngOnInit(): void {

    this.reservasService.obtenerCatalogos().subscribe({

      next: (data) => {

        this.laboratorios = data.laboratorios.filter(
          lab => lab.lab_estado === 'D'
        );

        if (this.laboratorios.length > 0) {

          this.form.lab_codigo =
            this.laboratorios[0].lab_codigo;

        }

      },

      error: (err) => {

        this.mensajeError =
          err.error?.error || 'Error al cargar laboratorios';

      }

    });

  }

  enviarSolicitud(): void {

    this.mensajeExito = '';
    this.mensajeError = '';

    if (!this.form.lab_codigo ||
      !this.form.fecha ||
      !this.form.horaInicio ||
      !this.form.horaFin ||
      !this.form.res_asignatura.trim() ||
      !this.form.res_motivo.trim()) {

      this.mensajeError =
        'Completa todos los campos obligatorios.';

      return;

    }

    this.reservasService.solicitarDocente({

      lab_codigo: Number(this.form.lab_codigo),

      res_fecha_hora_inicio:
        `${this.form.fecha}T${this.form.horaInicio}`,

      res_fecha_hora_fin:
        `${this.form.fecha}T${this.form.horaFin}`,

      res_asignatura: this.form.res_asignatura.trim(),

      res_motivo: this.form.res_motivo.trim()

    }).subscribe({

      next: (res) => {

        this.mensajeExito =
          `Solicitud #${res.res_codigo} registrada en estado Pendiente (P). Se notificó al administrador.`;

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

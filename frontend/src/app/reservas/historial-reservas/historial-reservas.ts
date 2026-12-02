import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

import {
  ReservasService,
  Reserva
} from '../servicios/reservas.service';

import { Autenticacion } from '../../servicios/autenticacion';

@Component({
  selector: 'app-historial-reservas',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './historial-reservas.html',
  styleUrl: './historial-reservas.css'
})
export class HistorialReservasComponent implements OnInit {

  private readonly reservasService = inject(ReservasService);
  private readonly autenticacion = inject(Autenticacion);

  readonly usuario = this.autenticacion.obtenerUsuario();

  reservas: Reserva[] = [];

  mensajeExito = '';
  mensajeError = '';

  ngOnInit(): void {

    this.cargarHistorial();

  }

  cargarHistorial(): void {

    if (!this.usuario) {

      this.mensajeError = 'No existe una sesión activa.';
      return;

    }

    this.reservasService.listarPorUsuario(
      this.usuario.usu_codigo
    ).subscribe({

      next: (data) => {

        this.reservas = data;

      },

      error: (err) => {

        this.mensajeError =
          err.error?.error || 'Error al cargar el historial';

      }

    });

  }

  puedeCancelar(r: Reserva): boolean {

    if (!this.usuario) return false;

    if (this.usuario.usu_rol !== 'D' &&
      this.usuario.usu_rol !== 'E') {

      return false;

    }

    if (Number(r.usu_codigo) !==
      Number(this.usuario.usu_codigo)) {

      return false;

    }

    if (r.res_estado !== 'P' &&
      r.res_estado !== 'A') {

      return false;

    }

    return new Date(r.res_fecha_hora_inicio) > new Date();

  }

  cancelar(resCodigo: number): void {

    this.mensajeExito = '';
    this.mensajeError = '';

    const reserva = this.reservas.find(
      r => r.res_codigo === resCodigo
    );

    if (!reserva || !this.puedeCancelar(reserva)) {

      this.mensajeError =
        'No tienes permiso para cancelar esta reserva.';

      return;

    }

    this.reservasService.cancelarReserva(
      resCodigo
    ).subscribe({

      next: () => {

        this.mensajeExito =
          `Reserva #${resCodigo} cancelada correctamente.`;

        this.cargarHistorial();

      },

      error: (err) => {

        this.mensajeError =
          err.error?.error ||
          'No se pudo cancelar la reserva';

      }

    });

  }

  etiquetaEstado(estado: string): string {

    const mapa: Record<string, string> = {

      P: 'Pendiente',
      A: 'Aprobada',
      R: 'Rechazada',
      C: 'Cancelada',
      F: 'Finalizada'

    };

    return mapa[estado] || estado;

  }

}

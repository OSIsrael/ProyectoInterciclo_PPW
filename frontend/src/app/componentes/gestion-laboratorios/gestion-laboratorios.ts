import { Component, inject, OnInit, signal, computed, OnDestroy} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  finalize,
  Subscription,
  switchMap,
  of
} from 'rxjs';

import { Api } from '../../servicios/api';
import { Autenticacion } from '../../servicios/autenticacion';
import {
  Laboratorio,
  DatosLaboratorio
} from '../../modelos/laboratorio';


@Component({
  selector: 'app-gestion-laboratorios',
  imports: [FormsModule, RouterLink],
  templateUrl: './gestion-laboratorios.html',
  styleUrl: './gestion-laboratorios.css'
})
export class GestionLaboratorios implements OnInit, OnDestroy {

  private readonly api = inject(Api);
  private readonly autenticacion = inject(Autenticacion);

  // Variables reactivas
  laboratorios = signal<Laboratorio[]>([]);
  cargando = signal(false);
  mensajeError = signal('');

  // Variables para seleccionar fotografias
  archivoFotografia: File | null = null;

  vistaPreviaFotografia = signal('');

  mensajeErrorFotografia = signal('');

  subiendoFotografia = signal(false);

  // Fotografias temporales de los laboratorios
  fotografias = signal<Record<number, string>>({});

  // Control de las peticiones de fotografias
  private peticionesFotografias = new Subscription();

  // Variables para el formulario
  mostrarFormulario = signal(false);
  guardando = signal(false);
  mensajeExito = signal('');
  mensajeErrorFormulario = signal('');

  // Variables para cambiar el estado del laboratorio
  mostrarConfirmacion = signal(false);

  laboratorioSeleccionado = signal<Laboratorio | null>(null);

  cambiandoEstado = signal(false);

  mensajeErrorEstado = signal('');

  // Variables para la edicion de laboratorios
  modoEdicion = signal(false);
  codigoLaboratorioEdicion = signal<number | null>(null);

  // Datos del nuevo laboratorio
  formulario: DatosLaboratorio = {
    lab_nombre: '',
    lab_ubicacion: '',
    lab_capacidad: 1,
    lab_software_instalado: '',
    lab_foto: '',
    lab_estado: 'D'
  };

  // Identificar el rol del usuario actual
  esAdministrador =
    this.autenticacion.obtenerUsuario()?.usu_rol === 'A';

  // Variables para los filtros
  busqueda = signal('');
  filtroEstado = signal('');

  // Contadores
  totalLaboratorios = computed(() =>
    this.laboratorios().length
  );

  totalDisponibles = computed(() =>
    this.laboratorios().filter(
      laboratorio => laboratorio.lab_estado === 'D'
    ).length
  );

  totalMantenimiento = computed(() =>
    this.laboratorios().filter(
      laboratorio => laboratorio.lab_estado === 'M'
    ).length
  );

  capacidadTotal = computed(() =>
    this.laboratorios().reduce(
      (total, laboratorio) =>
        total + laboratorio.lab_capacidad,
      0
    )
  );

  // Filtrar laboratorios
  laboratoriosFiltrados = computed(() => {

    const texto = this.busqueda().trim().toLowerCase();

    return this.laboratorios().filter(laboratorio => {

      const coincidenciaTexto = `
                ${laboratorio.lab_nombre}
                ${laboratorio.lab_ubicacion}
                ${laboratorio.lab_software_instalado}
            `.toLowerCase().includes(texto);

      const coincidenciaEstado =
        !this.filtroEstado() ||
        laboratorio.lab_estado === this.filtroEstado();

      return coincidenciaTexto && coincidenciaEstado;

    });

  });

  // Inicializar el componente
  ngOnInit(): void {

    this.cargarLaboratorios();

  }

  // Consultar los laboratorios desde el backend
  cargarLaboratorios(): void {

    if (this.cargando()) {
      return;
    }

    this.cargando.set(true);
    this.mensajeError.set('');

    this.api.listarLaboratorios()
      .pipe(
        finalize(() => this.cargando.set(false))
      )
      .subscribe({

        next: (respuesta) => {

          this.laboratorios.set(
            respuesta.laboratorios
          );

          // Recuperar las fotografias
          this.cargarFotografias();

        },

        error: (error) => {

          this.mensajeError.set(
            error.error?.mensaje ||
            'No se pudieron cargar los laboratorios'
          );

        }

      });

  }

  // Obtener el nombre del estado
  obtenerEstado(estado: string): string {

    switch (estado) {

      case 'D':
        return 'Disponible';

      case 'M':
        return 'Mantenimiento';

      default:
        return 'Desconocido';

    }

  }

  // Separar el software instalado
  obtenerSoftware(software: string): string[] {

    return software
      .split(',')
      .map(programa => programa.trim())
      .filter(programa => programa !== '');

  }

  // Restablecer los filtros
  limpiarFiltros(): void {

    this.busqueda.set('');
    this.filtroEstado.set('');

  }

  // Abrir el formulario de registro
  abrirFormulario(): void {

    if (!this.esAdministrador) {
      return;
    }
    this.limpiarSeleccionFotografia();
    this.modoEdicion.set(false);
    this.codigoLaboratorioEdicion.set(null);

    this.formulario = {
      lab_nombre: '',
      lab_ubicacion: '',
      lab_capacidad: 1,
      lab_software_instalado: '',
      lab_foto: '',
      lab_estado: 'D'
    };

    this.mensajeErrorFormulario.set('');
    this.mensajeExito.set('');
    this.mostrarFormulario.set(true);
  }

  // Cerrar el formulario
  cerrarFormulario(): void {

    if (this.guardando()) {
      return;
    }

    this.limpiarSeleccionFotografia();

    this.mostrarFormulario.set(false);

    this.mensajeErrorFormulario.set('');

  }

  // Registrar o actualizar un laboratorio
  guardarLaboratorio(): void {

    if (!this.esAdministrador || this.guardando()) {
      return;
    }

    this.mensajeErrorFormulario.set('');
    this.mensajeErrorFotografia.set('');
    this.mensajeExito.set('');

    const esEdicion = this.modoEdicion();

    const codigo = this.codigoLaboratorioEdicion();

    // Validar los campos obligatorios
    if (
      !this.formulario.lab_nombre.trim() ||
      !this.formulario.lab_ubicacion.trim() ||
      !this.formulario.lab_software_instalado.trim()
    ) {

      this.mensajeErrorFormulario.set(
        'Todos los campos son obligatorios'
      );

      return;
    }

    // Validar la capacidad
    if (
      !Number.isSafeInteger(this.formulario.lab_capacidad) ||
      this.formulario.lab_capacidad <= 0
    ) {

      this.mensajeErrorFormulario.set(
        'La capacidad debe ser un numero entero mayor que cero'
      );

      return;
    }

    // Validar la fotografia
    if (
      !this.archivoFotografia &&
      !this.formulario.lab_foto.trim()
    ) {

      this.mensajeErrorFormulario.set(
        'Debe seleccionar una fotografia del laboratorio'
      );

      return;
    }

    // Validar el codigo en modo edicion
    if (esEdicion && codigo === null) {

      this.mensajeErrorFormulario.set(
        'No se pudo identificar al laboratorio'
      );

      return;
    }

    // Preparar los datos
    const datos: DatosLaboratorio = {
      ...this.formulario
    };

    if (esEdicion) {

      delete datos.lab_estado;

    }

    this.guardando.set(true);

    const archivo = this.archivoFotografia;

    // Determinar si es necesario subir una fotografia
    this.subiendoFotografia.set(archivo !== null);

    const peticionFotografia = archivo

      ? this.api.subirFotografia(archivo)

      : of({
        mensaje: '',
        lab_foto: datos.lab_foto
      });

    peticionFotografia
      .pipe(

        switchMap(respuestaFotografia => {

          // Guardar el nombre generado por el backend
          datos.lab_foto = respuestaFotografia.lab_foto;

          this.formulario.lab_foto = datos.lab_foto;

          this.subiendoFotografia.set(false);

          // Evitar subir nuevamente la misma fotografia
          // si falla el registro o la actualizacion
          this.archivoFotografia = null;

          // Registrar o actualizar el laboratorio
          return esEdicion && codigo !== null

            ? this.api.actualizarLaboratorio(
              codigo,
              datos
            )

            : this.api.crearLaboratorio(datos);

        }),

        finalize(() => {

          this.guardando.set(false);

          this.subiendoFotografia.set(false);

        })

      )
      .subscribe({

        next: (respuesta) => {

          this.mensajeExito.set(
            respuesta.mensaje ||
            'Laboratorio guardado correctamente'
          );

          this.limpiarSeleccionFotografia();

          this.mostrarFormulario.set(false);

          this.modoEdicion.set(false);

          this.codigoLaboratorioEdicion.set(null);

          this.cargarLaboratorios();

        },

        error: (error) => {

          this.mensajeErrorFormulario.set(
            error.error?.mensaje ||
            'No se pudo guardar el laboratorio'
          );

        }

      });

  }

  // Abrir el formulario de edicion
  editarLaboratorio(laboratorio: Laboratorio): void {

    if (!this.esAdministrador || this.guardando()) {
      return;
    }
    this.limpiarSeleccionFotografia();
    this.modoEdicion.set(true);

    this.codigoLaboratorioEdicion.set(
      laboratorio.lab_codigo
    );

    // Cargar los datos actuales del laboratorio
    this.formulario = {
      lab_nombre: laboratorio.lab_nombre,
      lab_ubicacion: laboratorio.lab_ubicacion,
      lab_capacidad: laboratorio.lab_capacidad,
      lab_software_instalado: laboratorio.lab_software_instalado,
      lab_foto: laboratorio.lab_foto,
      lab_estado: laboratorio.lab_estado
    };

    this.mensajeErrorFormulario.set('');
    this.mensajeExito.set('');
    this.mostrarFormulario.set(true);
  }

  // Solicitar confirmacion para cambiar el estado
  solicitarCambioEstado(laboratorio: Laboratorio): void {

    if (!this.esAdministrador || this.cambiandoEstado()) {
      return;
    }

    this.laboratorioSeleccionado.set(laboratorio);

    this.mensajeErrorEstado.set('');
    this.mensajeExito.set('');

    this.mostrarConfirmacion.set(true);

  }

  // Cancelar el cambio de estado
  cancelarCambioEstado(): void {

    if (this.cambiandoEstado()) {
      return;
    }

    this.mostrarConfirmacion.set(false);

    this.laboratorioSeleccionado.set(null);

    this.mensajeErrorEstado.set('');

  }

  // Confirmar el cambio de estado del laboratorio
  confirmarCambioEstado(): void {

    const laboratorio = this.laboratorioSeleccionado();

    if (
      !this.esAdministrador ||
      !laboratorio ||
      this.cambiandoEstado()
    ) {
      return;
    }

    // Determinar el nuevo estado
    const nuevoEstado: 'D' | 'M' =
      laboratorio.lab_estado === 'D' ? 'M' : 'D';

    this.cambiandoEstado.set(true);
    this.mensajeErrorEstado.set('');

    // Enviar la peticion al backend
    this.api.cambiarEstadoLaboratorio(
      laboratorio.lab_codigo,
      nuevoEstado
    )
      .pipe(
        finalize(() => this.cambiandoEstado.set(false))
      )
      .subscribe({

        next: (respuesta) => {

          this.mensajeExito.set(
            respuesta.mensaje ||
            'Estado actualizado correctamente'
          );

          this.mostrarConfirmacion.set(false);

          this.laboratorioSeleccionado.set(null);

          // Actualizar las tarjetas y contadores
          this.cargarLaboratorios();

        },

        error: (error) => {

          this.mensajeErrorEstado.set(
            error.error?.mensaje ||
            'No se pudo actualizar el estado'
          );

        }

      });
  }

  // Recuperar las fotografias de los laboratorios
  cargarFotografias(): void {

    this.liberarFotografias();

    for (const laboratorio of this.laboratorios()) {

      if (!laboratorio.lab_foto) {
        continue;
      }

      const peticion = this.api
        .obtenerFotografia(laboratorio.lab_foto)
        .subscribe({

          next: (archivo) => {

            // Crear una URL temporal para la imagen
            const url = URL.createObjectURL(archivo);

            this.fotografias.update(actuales => ({

              ...actuales,

              [laboratorio.lab_codigo]: url

            }));

          },

          error: () => {

            // Si no existe la fotografia,
            // se mostrara el icono provisional

          }

        });

      this.peticionesFotografias.add(peticion);

    }

  }

// Liberar las fotografias almacenadas en memoria
  liberarFotografias(): void {

    // Cancelar las peticiones pendientes
    this.peticionesFotografias.unsubscribe();

    this.peticionesFotografias = new Subscription();

    // Liberar las URL temporales
    for (const url of Object.values(this.fotografias())) {

      URL.revokeObjectURL(url);

    }

    this.fotografias.set({});

  }

// Quitar una fotografia que no puede visualizarse
  ocultarFotografia(codigo: number): void {

    const fotografiasActuales = {
      ...this.fotografias()
    };

    const url = fotografiasActuales[codigo];

    if (url) {

      URL.revokeObjectURL(url);

      delete fotografiasActuales[codigo];

      this.fotografias.set(fotografiasActuales);

    }

  }

// Liberar recursos al abandonar el componente
  ngOnDestroy(): void {

    this.liberarFotografias();

    this.limpiarSeleccionFotografia();

  }

  // Seleccionar una fotografia desde la computadora
  seleccionarFotografia(evento: Event): void {

    const entrada = evento.target as HTMLInputElement;

    const archivo = entrada.files?.[0];

    this.mensajeErrorFotografia.set('');

    if (!archivo) {
      return;
    }

    const formatosPermitidos = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ];

    // Validar el formato
    if (!formatosPermitidos.includes(archivo.type)) {

      this.mensajeErrorFotografia.set(
        'Solo se permiten imagenes JPG, PNG y WEBP'
      );

      entrada.value = '';

      return;
    }

    // Validar el tamaño maximo
    if (archivo.size > 5 * 1024 * 1024) {

      this.mensajeErrorFotografia.set(
        'La fotografia no puede superar los 5 MB'
      );

      entrada.value = '';

      return;
    }

    // Liberar la vista previa anterior
    this.limpiarSeleccionFotografia();

    // Guardar temporalmente el archivo
    this.archivoFotografia = archivo;

    // Generar una vista previa
    this.vistaPreviaFotografia.set(
      URL.createObjectURL(archivo)
    );

  }
  // Liberar la fotografia seleccionada
  limpiarSeleccionFotografia(): void {

    const url = this.vistaPreviaFotografia();

    if (url) {

      URL.revokeObjectURL(url);

    }

    this.archivoFotografia = null;

    this.vistaPreviaFotografia.set('');

    this.mensajeErrorFotografia.set('');

  }
}

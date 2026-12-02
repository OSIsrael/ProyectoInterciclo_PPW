import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { finalize } from 'rxjs';
import { RouterLink } from '@angular/router';
import { Api } from '../../servicios/api';
import { Usuario, DatosUsuario } from '../../modelos/usuario';
import { Autenticacion } from '../../servicios/autenticacion';

@Component({
  selector: 'app-gestion-usuarios',
  imports: [FormsModule, DatePipe, RouterLink],
  templateUrl: './gestion-usuarios.html',
  styleUrl: './gestion-usuarios.css'
})
export class GestionUsuarios implements OnInit {

  private readonly api = inject(Api);
  private readonly autenticacion = inject(Autenticacion);

  // Variables reactivas
  usuarios = signal<Usuario[]>([]);
  cargando = signal(false);
  mensajeError = signal('');

  // Variables para cambiar el estado de un usuario
  mostrarConfirmacion = signal(false);
  usuarioSeleccionado = signal<Usuario | null>(null);
  cambiandoEstado = signal(false);
  mensajeErrorEstado = signal('');

  // Codigo del usuario que tiene iniciada la sesion
  codigoUsuarioActual =
    this.autenticacion.obtenerUsuario()?.usu_codigo;

  // Variables para el formulario
  mostrarFormulario = signal(false);
  guardando = signal(false);
  mensajeExito = signal('');
  mensajeErrorFormulario = signal('');

  // Variables para la edicion de usuarios
  modoEdicion = signal(false);
  codigoUsuarioEdicion = signal<number | null>(null);

  // Datos del nuevo usuario
  formulario: DatosUsuario = {
    usu_nombre: '',
    usu_apellido: '',
    usu_correo: '',
    usu_username: '',
    usu_rol: 'E',
    contrasena: ''
  };

  // Variables para los filtros
  busqueda = signal('');
  filtroRol = signal('');
  filtroEstado = signal('');

  // Contadores de usuarios
  totalUsuarios = computed(() => this.usuarios().length);

  totalActivos = computed(() =>
    this.usuarios().filter(u => u.usu_estado === 'A').length
  );

  totalInactivos = computed(() =>
    this.usuarios().filter(u => u.usu_estado === 'I').length
  );

  // Filtrar los usuarios
  usuariosFiltrados = computed(() => {

    const texto = this.busqueda().trim().toLowerCase();

    return this.usuarios().filter(usuario => {

      const coincidenciaTexto = `
                ${usuario.usu_nombre}
                ${usuario.usu_apellido}
                ${usuario.usu_username}
                ${usuario.usu_correo}
            `.toLowerCase().includes(texto);

      const coincidenciaRol =
        !this.filtroRol() ||
        usuario.usu_rol === this.filtroRol();

      const coincidenciaEstado =
        !this.filtroEstado() ||
        usuario.usu_estado === this.filtroEstado();

      return coincidenciaTexto &&
        coincidenciaRol &&
        coincidenciaEstado;
    });
  });

  // Cargar los usuarios al iniciar el componente
  ngOnInit(): void {

    this.cargarUsuarios();
  }

  // Consultar los usuarios desde el backend
  cargarUsuarios(): void {

    this.cargando.set(true);
    this.mensajeError.set('');

    this.api.listarUsuarios()
      .pipe(
        finalize(() => this.cargando.set(false))
      )
      .subscribe({

        next: (respuesta) => {

          this.usuarios.set(respuesta.usuarios);
        },

        error: (error) => {

          this.mensajeError.set(
            error.error?.mensaje ||
            'No se pudieron cargar los usuarios'
          );
        }
      });
  }

  // Obtener el nombre del rol
  obtenerRol(rol: string): string {

    switch (rol) {

      case 'A':
        return 'Administrador';

      case 'D':
        return 'Docente';

      case 'E':
        return 'Estudiante';

      default:
        return 'Desconocido';
    }
  }

  // Obtener el nombre del estado
  obtenerEstado(estado: string): string {

    return estado === 'A' ? 'Activo' : 'Inactivo';
  }

  // Restablecer los filtros
  limpiarFiltros(): void {

    this.busqueda.set('');
    this.filtroRol.set('');
    this.filtroEstado.set('');
  }

  // Abrir el formulario de registro
  abrirFormulario(): void {

    this.modoEdicion.set(false);
    this.codigoUsuarioEdicion.set(null);

    this.formulario = {
      usu_nombre: '',
      usu_apellido: '',
      usu_correo: '',
      usu_username: '',
      usu_rol: 'E',
      contrasena: ''
    };

    this.mensajeErrorFormulario.set('');
    this.mensajeExito.set('');
    this.mostrarFormulario.set(true);
  }

  // Abrir el formulario de edicion
  editarUsuario(usuario: Usuario): void {

    this.modoEdicion.set(true);

    this.codigoUsuarioEdicion.set(
      usuario.usu_codigo
    );

    // Cargar los datos actuales del usuario
    this.formulario = {
      usu_nombre: usuario.usu_nombre,
      usu_apellido: usuario.usu_apellido,
      usu_correo: usuario.usu_correo,
      usu_username: usuario.usu_username,
      usu_rol: usuario.usu_rol,
      contrasena: ''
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

    this.mostrarFormulario.set(false);
    this.mensajeErrorFormulario.set('');
    this.formulario.contrasena = '';
  }

// Registrar un nuevo usuario
  // Registrar o actualizar un usuario
  guardarUsuario(): void {

    if (this.guardando()) {
      return;
    }

    this.mensajeErrorFormulario.set('');
    this.mensajeExito.set('');

    const esEdicion = this.modoEdicion();
    const codigo = this.codigoUsuarioEdicion();

    // Validar los campos obligatorios
    if (
      !this.formulario.usu_nombre.trim() ||
      !this.formulario.usu_apellido.trim() ||
      !this.formulario.usu_correo.trim() ||
      !this.formulario.usu_username.trim()
    ) {

      this.mensajeErrorFormulario.set(
        'Todos los campos son obligatorios'
      );

      return;
    }

    // La contrasena es obligatoria al registrar
    if (!esEdicion && !this.formulario.contrasena) {

      this.mensajeErrorFormulario.set(
        'Debe ingresar una contraseña'
      );

      return;
    }

    // Validar la contrasena si se ha ingresado
    if (
      this.formulario.contrasena &&
      this.formulario.contrasena.length < 8
    ) {

      this.mensajeErrorFormulario.set(
        'La contraseña debe tener al menos 8 caracteres'
      );

      return;
    }

    if (esEdicion && codigo === null) {

      this.mensajeErrorFormulario.set(
        'No se pudo identificar al usuario'
      );

      return;
    }

    // Preparar los datos que se enviaran
    const datos: DatosUsuario = {
      ...this.formulario
    };

    // Conservar la contrasena anterior si esta vacia
    if (esEdicion && !datos.contrasena) {
      delete datos.contrasena;
    }

    this.guardando.set(true);

    // Seleccionar la operacion correspondiente
    const peticion = esEdicion && codigo !== null

      ? this.api.actualizarUsuario(codigo, datos)

      : this.api.crearUsuario(datos);

    peticion
      .pipe(
        finalize(() => this.guardando.set(false))
      )
      .subscribe({

        next: (respuesta) => {

          this.mensajeExito.set(
            respuesta.mensaje ||
            'Usuario guardado correctamente'
          );

          this.mostrarFormulario.set(false);

          this.formulario.contrasena = '';

          this.modoEdicion.set(false);
          this.codigoUsuarioEdicion.set(null);

          this.cargarUsuarios();
        },

        error: (error) => {

          this.mensajeErrorFormulario.set(
            error.error?.mensaje ||
            'No se pudo guardar el usuario'
          );
        }

      });
  }

  // Solicitar confirmacion antes de cambiar el estado
  solicitarCambioEstado(usuario: Usuario): void {

    if (this.cambiandoEstado()) {
      return;
    }

    if (
      usuario.usu_codigo === this.codigoUsuarioActual &&
      usuario.usu_estado === 'A'
    ) {

      this.mensajeError.set(
        'No puede desactivar su propia cuenta'
      );

      return;
    }

    this.usuarioSeleccionado.set(usuario);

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
    this.usuarioSeleccionado.set(null);
    this.mensajeErrorEstado.set('');
  }

  // Confirmar la activacion o desactivacion
  confirmarCambioEstado(): void {

    const usuario = this.usuarioSeleccionado();

    if (!usuario || this.cambiandoEstado()) {
      return;
    }

    // Determinar el nuevo estado
    const nuevoEstado: 'A' | 'I' =
      usuario.usu_estado === 'A' ? 'I' : 'A';

    this.cambiandoEstado.set(true);
    this.mensajeErrorEstado.set('');

    this.api.cambiarEstadoUsuario(
      usuario.usu_codigo,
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
          this.usuarioSeleccionado.set(null);

          // Actualizar el listado y los contadores
          this.cargarUsuarios();
        },

        error: (error) => {

          this.mensajeErrorEstado.set(
            error.error?.mensaje ||
            'No se pudo actualizar el estado'
          );
        }

      });
  }
}

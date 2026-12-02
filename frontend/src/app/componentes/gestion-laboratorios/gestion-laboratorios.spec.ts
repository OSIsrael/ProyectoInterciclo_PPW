import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';

import { GestionLaboratorios } from './gestion-laboratorios';
import { Api } from '../../servicios/api';
import { Autenticacion } from '../../servicios/autenticacion';
import { Laboratorio } from '../../modelos/laboratorio';

describe('GestionLaboratorios', () => {

  let componente: GestionLaboratorios;
  let fixture: ComponentFixture<GestionLaboratorios>;

  // Laboratorios ficticios para las pruebas
  const laboratoriosPrueba: Laboratorio[] = [
    {
      lab_codigo: 1,
      lab_nombre: 'Laboratorio de Computacion',
      lab_ubicacion: 'Bloque A',
      lab_capacidad: 25,
      lab_software_instalado: 'IntelliJ IDEA, Node.js',
      lab_foto: 'laboratorio1.jpg',
      lab_estado: 'D'
    },
    {
      lab_codigo: 2,
      lab_nombre: 'Laboratorio de Redes',
      lab_ubicacion: 'Bloque B',
      lab_capacidad: 20,
      lab_software_instalado: 'Wireshark, Packet Tracer',
      lab_foto: 'laboratorio2.jpg',
      lab_estado: 'D'
    },
    {
      lab_codigo: 3,
      lab_nombre: 'Laboratorio de Electronica',
      lab_ubicacion: 'Bloque C',
      lab_capacidad: 15,
      lab_software_instalado: 'Vivado, STM32CubeIDE',
      lab_foto: 'laboratorio3.jpg',
      lab_estado: 'M'
    }
  ];

  // Simular el servicio API
  const apiSimulada = {

    listarLaboratorios: () => of({
      laboratorios: laboratoriosPrueba
    }),

    obtenerFotografia: () => throwError(() => ({
      status: 404
    }))

  };

  // Simular un usuario administrador
  const autenticacionSimulada = {

    obtenerUsuario: () => ({
      usu_codigo: 1,
      usu_nombre: 'Administrador',
      usu_apellido: 'Prueba',
      usu_username: 'admin',
      usu_rol: 'A'
    })

  };

  beforeEach(async () => {

    await TestBed.configureTestingModule({

      imports: [GestionLaboratorios],

      providers: [
        provideRouter([]),

        {
          provide: Api,
          useValue: apiSimulada
        },

        {
          provide: Autenticacion,
          useValue: autenticacionSimulada
        }
      ]

    }).compileComponents();

    fixture = TestBed.createComponent(
      GestionLaboratorios
    );

    componente = fixture.componentInstance;

    fixture.detectChanges();

  });

  // PRUEBA 1: Creacion del componente
  it('debe crear el componente', () => {

    expect(componente).toBeTruthy();

  });

  // PRUEBA 2: Cargar laboratorios
  it('debe cargar los laboratorios', () => {

    expect(componente.laboratorios().length).toBe(3);

  });

  // PRUEBA 3: Contador total
  it('debe calcular el total de laboratorios', () => {

    expect(componente.totalLaboratorios()).toBe(3);

  });

  // PRUEBA 4: Laboratorios disponibles
  it('debe contar los laboratorios disponibles', () => {

    expect(componente.totalDisponibles()).toBe(2);

  });

  // PRUEBA 5: Laboratorios en mantenimiento
  it('debe contar los laboratorios en mantenimiento', () => {

    expect(componente.totalMantenimiento()).toBe(1);

  });

  // PRUEBA 6: Capacidad total
  it('debe calcular la capacidad total', () => {

    expect(componente.capacidadTotal()).toBe(60);

  });

  // PRUEBA 7: Busqueda por nombre
  it('debe buscar laboratorios por nombre', () => {

    componente.busqueda.set('Redes');

    expect(
      componente.laboratoriosFiltrados().length
    ).toBe(1);

  });

  // PRUEBA 8: Busqueda por software
  it('debe buscar laboratorios por software', () => {

    componente.busqueda.set('Wireshark');

    expect(
      componente.laboratoriosFiltrados()[0].lab_codigo
    ).toBe(2);

  });

  // PRUEBA 9: Busqueda por ubicacion
  it('debe buscar laboratorios por ubicacion', () => {

    componente.busqueda.set('Bloque C');

    expect(
      componente.laboratoriosFiltrados()[0].lab_codigo
    ).toBe(3);

  });

  // PRUEBA 10: Filtro de disponibles
  it('debe filtrar laboratorios disponibles', () => {

    componente.filtroEstado.set('D');

    expect(
      componente.laboratoriosFiltrados().length
    ).toBe(2);

  });

  // PRUEBA 11: Filtro de mantenimiento
  it('debe filtrar laboratorios en mantenimiento', () => {

    componente.filtroEstado.set('M');

    expect(
      componente.laboratoriosFiltrados().length
    ).toBe(1);

  });

  // PRUEBA 12: Limpiar filtros
  it('debe limpiar los filtros aplicados', () => {

    componente.busqueda.set('Redes');
    componente.filtroEstado.set('D');

    componente.limpiarFiltros();

    expect(componente.busqueda()).toBe('');
    expect(componente.filtroEstado()).toBe('');

    expect(
      componente.laboratoriosFiltrados().length
    ).toBe(3);

  });

  // PRUEBA 13: Identificar al administrador
  it('debe identificar el rol administrador', () => {

    expect(componente.esAdministrador).toBe(true);

  });

  // PRUEBA 14: Abrir formulario de registro
  it('debe abrir el formulario de registro', () => {

    componente.abrirFormulario();

    expect(componente.mostrarFormulario()).toBe(true);
    expect(componente.modoEdicion()).toBe(false);
    expect(componente.formulario.lab_nombre).toBe('');

  });

  // PRUEBA 15: Abrir formulario de edicion
  it('debe cargar los datos al editar un laboratorio', () => {

    componente.editarLaboratorio(
      laboratoriosPrueba[0]
    );

    expect(componente.mostrarFormulario()).toBe(true);
    expect(componente.modoEdicion()).toBe(true);

    expect(
      componente.codigoLaboratorioEdicion()
    ).toBe(1);

    expect(
      componente.formulario.lab_capacidad
    ).toBe(25);

  });

  // PRUEBA 16: Cerrar formulario
  it('debe cerrar el formulario', () => {

    componente.abrirFormulario();

    componente.cerrarFormulario();

    expect(componente.mostrarFormulario()).toBe(false);

  });

  // PRUEBA 17: Solicitar cambio de estado
  it('debe abrir la confirmacion de cambio de estado', () => {

    componente.solicitarCambioEstado(
      laboratoriosPrueba[0]
    );

    expect(componente.mostrarConfirmacion()).toBe(true);

    expect(
      componente.laboratorioSeleccionado()?.lab_codigo
    ).toBe(1);

    expect(componente.mostrarFormulario()).toBe(false);

  });

  // PRUEBA 18: Cancelar cambio de estado
  it('debe cancelar el cambio de estado', () => {

    componente.solicitarCambioEstado(
      laboratoriosPrueba[0]
    );

    componente.cancelarCambioEstado();

    expect(componente.mostrarConfirmacion()).toBe(false);

    expect(
      componente.laboratorioSeleccionado()
    ).toBeNull();

  });

  // PRUEBA 19: Separar los programas instalados
  it('debe separar correctamente el software instalado', () => {

    const resultado = componente.obtenerSoftware(
      'Python, Angular, Node.js'
    );

    expect(resultado).toEqual([
      'Python',
      'Angular',
      'Node.js'
    ]);

  });

  // PRUEBA 20: Validar los campos obligatorios
  it('debe rechazar un formulario vacio', () => {

    componente.abrirFormulario();

    componente.guardarLaboratorio();

    expect(
      componente.mensajeErrorFormulario()
    ).toBe('Todos los campos son obligatorios');

    expect(componente.guardando()).toBe(false);

  });

});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { GestionUsuarios } from './gestion-usuarios';
import { Api } from '../../servicios/api';
import { Autenticacion } from '../../servicios/autenticacion';

describe('GestionUsuarios', () => {

  let component: GestionUsuarios;
  let fixture: ComponentFixture<GestionUsuarios>;

  beforeEach(async () => {

    await TestBed.configureTestingModule({

      imports: [GestionUsuarios],

      providers: [

        provideRouter([]),

        {
          provide: Api,
          useValue: {
            listarUsuarios: () => of({
              usuarios: []
            })
          }
        },

        {
          provide: Autenticacion,
          useValue: {
            obtenerUsuario: () => ({
              usu_codigo: 1,
              usu_nombre: 'Administrador',
              usu_apellido: 'Prueba',
              usu_username: 'admin',
              usu_rol: 'A'
            })
          }
        }

      ]

    }).compileComponents();

    fixture = TestBed.createComponent(GestionUsuarios);
    component = fixture.componentInstance;

    fixture.detectChanges();

    await fixture.whenStable();
  });

  it('debe crear el componente', () => {

    expect(component).toBeTruthy();
  });

  it('debe iniciar con cero usuarios', () => {

    expect(component.totalUsuarios()).toBe(0);
  });

  it('debe iniciar con cero usuarios activos', () => {

    expect(component.totalActivos()).toBe(0);
  });

  it('debe iniciar con cero usuarios inactivos', () => {

    expect(component.totalInactivos()).toBe(0);
  });

});

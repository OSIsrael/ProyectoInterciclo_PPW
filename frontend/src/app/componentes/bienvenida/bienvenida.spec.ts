import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { Bienvenida } from './bienvenida';
import { InicioSesion } from '../inicio-sesion/inicio-sesion';

describe('Bienvenida', () => {

  let component: Bienvenida;
  let fixture: ComponentFixture<Bienvenida>;

  beforeEach(async () => {

    await TestBed.configureTestingModule({

      imports: [Bienvenida],

      providers: [

        provideRouter([
          {
            path: 'inicio-sesion',
            component: InicioSesion
          }
        ]),

        provideHttpClient(),
        provideHttpClientTesting()

      ]

    }).compileComponents();

    fixture = TestBed.createComponent(Bienvenida);
    component = fixture.componentInstance;

    fixture.detectChanges();

    await fixture.whenStable();

  });

  it('debe crear el componente', () => {

    expect(component).toBeTruthy();

  });

});

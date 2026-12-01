import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

describe('App', () => {

  beforeEach(async () => {

    await TestBed.configureTestingModule({

      imports: [App],

      providers: [
        provideRouter([])
      ]

    }).compileComponents();

  });

  it('debe crear la aplicacion', () => {

    const fixture = TestBed.createComponent(App);

    const app = fixture.componentInstance;

    expect(app).toBeTruthy();

  });

  it('debe contener el enrutador de componentes', async () => {

    const fixture = TestBed.createComponent(App);

    fixture.detectChanges();

    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;

    expect(
      compiled.querySelector('router-outlet')
    ).not.toBeNull();

  });

});

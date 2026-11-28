import {Component,inject, OnInit, signal} from '@angular/core';
import {Equipo} from '../../modelos/equipo';
import {Api} from '../../servicios/api';
import {FormsModule, NgForm} from '@angular/forms';
import {Autenticacion} from '../../servicios/autenticacion';
import {NuevoEquipo} from '../../modelos/equipo';

@Component({
    selector: 'app-inventario',
    imports: [FormsModule],
    templateUrl: './inventario.html'
})
export class Inventario implements OnInit{
    private readonly api = inject(Api);
    private readonly autenticacion = inject(Autenticacion);

    readonly equipos = signal<Equipo[]>([]);
    readonly cargando = signal(true);
    readonly error = signal(false);
    readonly guardando = signal(false);
    readonly aviso = signal('');

    nuevo: NuevoEquipo = this.equipoVacio();

    private equipoVacio(): NuevoEquipo {
        return {
            codigoInventario: '',
            tipo: '',
            estado: 'O',
            codigoLaboratorio: 1
        };
    }

    readonly estados ={
        O: 'Operativo',
        D: 'Dañado',
        R: 'En reparación'
    }

    cargarEquipos(): void{
        this.api.listarEquipos().subscribe({
            next:(lista) => {
                this.equipos.set(lista);
                this.cargando.set(false);
            },
            error: () =>{
                this.error.set(true);
                this.cargando.set(false);
            }
        });
    }

    guardarEquipo(formulario: NgForm): void{
        if (formulario.invalid || this.guardando()) return;

        const token = this.autenticacion.obtenerToken();
        if (!token) {
            this.aviso.set('Inicia sesión nuevamente para registrar el equipo.');
            return;
        }

        this.guardando.set(true);
        this.aviso.set('');

        this.api.crearEquipo(this.nuevo, token).subscribe({
            next: (respuesta) => {
                this.aviso.set(respuesta.mensaje);
                this.guardando.set(false);
                this.nuevo = this.equipoVacio();
                formulario.resetForm(this.nuevo);
                this.cargarEquipos();
            },
            error: (error) =>{
                this.guardando.set(false);
                this.aviso.set(error.error?.mensaje ?? 'No se pudo registrar el equipo.');
            }
        });
    }

    ngOnInit(): void {
        this.cargarEquipos();
    }
}
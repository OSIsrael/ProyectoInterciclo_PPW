import {Component,inject, OnInit, signal} from '@angular/core';
import {Equipo} from '../../modelos/equipo';
import {Api} from '../../servicios/api';
import {FormsModule, NgForm} from '@angular/forms';
import {Autenticacion} from '../../servicios/autenticacion';
import {NuevoEquipo} from '../../modelos/equipo';

@Component({
    selector: 'app-inventario',
    imports: [FormsModule],
    templateUrl: './inventario.html',
    styleUrl: './inventario.css'
})
export class Inventario implements OnInit{
    private readonly api = inject(Api);
    private readonly autenticacion = inject(Autenticacion);

    readonly equipos = signal<Equipo[]>([]);
    readonly cargando = signal(true);
    readonly error = signal(false);
    readonly guardando = signal(false);
    readonly aviso = signal('');
    readonly idEnEdicion = signal<number | null>(null);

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

    cargarEquipos(): void {

        this.cargando.set(true);
        this.error.set(false);

        this.api.listarEquipos().subscribe({
            next: (lista) => {
                this.equipos.set(lista);
                this.cargando.set(false);
            },
            error: () => {
                this.error.set(true);
                this.cargando.set(false);
            }
        });
    }

    editarEquipo(equipo: Equipo): void {
        this.idEnEdicion.set(equipo.equ_codigo);
        this.aviso.set('');

        this.nuevo = {
            codigoInventario: equipo.equ_codigo_inventario,
            tipo: equipo.equ_tipo,
            estado: equipo.equ_estado,
            codigoLaboratorio: equipo.lab_codigo
        };
    }

    cancelarEdicion(formulario: NgForm): void {
        this.idEnEdicion.set(null);
        this.nuevo = this.equipoVacio();
        formulario.resetForm(this.nuevo);
        this.aviso.set('');
    }

    guardarEquipo(formulario: NgForm): void {
        if (formulario.invalid || this.guardando()) return;

        const token = this.autenticacion.obtenerToken();

        if (!token) {
            this.aviso.set('Inicia sesión nuevamente para guardar el equipo.');
            return;
        }

        const id = this.idEnEdicion();
        const peticion = id === null
            ? this.api.crearEquipo(this.nuevo, token)
            : this.api.actualizarEquipo(id, this.nuevo, token);

        this.guardando.set(true);
        this.aviso.set('');

        peticion.subscribe({
            next: (respuesta) => {
            this.idEnEdicion.set(null);
            this.nuevo = this.equipoVacio();
            formulario.resetForm(this.nuevo);
            this.guardando.set(false);
            this.aviso.set(respuesta.mensaje);
            this.cargarEquipos();
            },
            error: (error) => {
            this.guardando.set(false);
            this.aviso.set(error.error?.mensaje ?? 'No se pudo guardar el equipo.');
            }
        });
    }

    eliminarEquipo(equipo: Equipo, formulario: NgForm): void{
        if (this.guardando()) return;
        const token = this.autenticacion.obtenerToken();

        if (!token) {
            this.aviso.set('Inicia sesión nuevamente para eliminar el equipo.');
            return;
        }

        const confirmado = window.confirm(
            `¿Eliminar el equipo ${equipo.equ_codigo_inventario}?`
        );

        if (!confirmado) return;

        this.guardando.set(true);
        this.aviso.set('');

        this.api.eliminarEquipo(equipo.equ_codigo, token).subscribe({
            next: (respuesta) => {
            if (this.idEnEdicion() === equipo.equ_codigo){
                this.cancelarEdicion(formulario);
            }

            this.guardando.set(false);
            this.aviso.set(respuesta.mensaje);
            this.cargarEquipos();
            },

            error: (error) =>{
            this.guardando.set(false);
            this.aviso.set(error.error?.mensaje ?? 'No se pudo eliminar el equipo.');
            }
        });
    }

    ngOnInit(): void {
        this.cargarEquipos();
    }
}
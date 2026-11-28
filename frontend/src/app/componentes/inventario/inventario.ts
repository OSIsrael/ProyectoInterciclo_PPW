import {Component,inject, OnInit, signal} from '@angular/core';
import {Equipo} from '../../modelos/equipo';
import {Api} from '../../servicios/api';

@Component({
    selector: 'app-inventario',
    templateUrl: './inventario.html'
})
export class Inventario implements OnInit{
    private readonly api = inject(Api);

    readonly equipos = signal<Equipo[]>([]);
    readonly cargando = signal(true);
    readonly error = signal(false);

    readonly estados ={
        O: 'Operativo',
        D: 'Dañado',
        R: 'En reparación'
    }

    ngOnInit(): void{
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
}
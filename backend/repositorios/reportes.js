const baseDatos = require('../base_datos/conexion');
const horarios = require('./horarios');
const bloqueos = require('./bloqueos');

const DIA = 86400000;
const HORA = 3600000;

const DIAS = [
    'Domingo', 'Lunes', 'Martes', 'Miércoles',
    'Jueves', 'Viernes', 'Sábado'
];

// Fechas civiles locales: Z se utiliza solo para calcular duraciones
function instante(fechaHora) {
    return Date.parse(fechaHora.replace(' ', 'T') + 'Z');
}

// Validar fechas y limitar el período a 31 días
function validarPeriodo(desde, hasta) {

    const esFecha = fecha =>
        typeof fecha === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(fecha) &&
        Number.isFinite(instante(fecha + 'T00:00')) &&
        new Date(instante(fecha + 'T00:00'))
            .toISOString().slice(0, 10) === fecha;

    if (!esFecha(desde) || !esFecha(hasta)) {
        throw new RangeError(
            'Ingrese fechas válidas en formato AAAA-MM-DD.'
        );
    }

    const inicio = instante(desde + 'T00:00');
    const fin = instante(hasta + 'T00:00') + DIA;

    if (fin <= inicio || fin - inicio > 31 * DIA) {
        throw new RangeError(
            'Seleccione un período de 1 a 31 días.'
        );
    }

    return { inicio, fin };
}

// Calcular la ocupación individual de cada laboratorio
function calcularOcupacion(laboratorio, periodo) {

    const { inicio, fin } = periodo;
    const capacidad = laboratorio.lab_capacidad;

    const franjas = horarios
        .listarPorLaboratorio(laboratorio.lab_codigo)
        .filter(h => h.hor_activo === 'S');

    const fechaISO = ms =>
        new Date(ms).toISOString().slice(0, 16);

    // Limitar los intervalos al período seleccionado
    function intervalo(desde, hasta, datos = {}) {
        return {
            ...datos,
            inicio: Math.max(inicio, instante(desde)),
            fin: Math.min(fin, instante(hasta))
        };
    }

    // Recuperar franjas activas de cada día
    const disponibles = [];

    for (let dia = inicio; dia < fin; dia += DIA) {

        const fecha = fechaISO(dia).slice(0, 10);

        for (const h of franjas) {

            if (
                h.hor_dia_semana ===
                DIAS[new Date(dia).getUTCDay()]
            ) {
                disponibles.push(intervalo(
                    `${fecha}T${h.hor_hora_inicio}`,
                    `${fecha}T${h.hor_hora_fin}`
                ));
            }
        }
    }

    // Recuperar períodos bloqueados
    const bloqueados = bloqueos.listarPorLaboratorioYRango(
        laboratorio.lab_codigo,
        fechaISO(inicio),
        fechaISO(fin)
    ).map(b => intervalo(b.blo_inicio, b.blo_fin));

    // Recuperar reservas aprobadas y finalizadas
    const reservas = baseDatos.prepare(`
        SELECT res_codigo, res_tipo, equ_codigo,
               res_fecha_hora_inicio, res_fecha_hora_fin
        FROM GRL_RESERVAS
        WHERE lab_codigo = ?
          AND res_estado IN ('A', 'F')
          AND datetime(res_fecha_hora_inicio) < datetime(?)
          AND datetime(res_fecha_hora_fin) > datetime(?)
    `).all(
        laboratorio.lab_codigo,
        fechaISO(fin),
        fechaISO(inicio)
    ).map(r => intervalo(
        r.res_fecha_hora_inicio,
        r.res_fecha_hora_fin,
        r
    ));

    // Dividir el tiempo en segmentos sin cambios de disponibilidad
    const limites = [...new Set([
        inicio,
        fin,
        ...[...disponibles, ...bloqueados, ...reservas]
            .filter(i => i.inicio < i.fin)
            .flatMap(i => [i.inicio, i.fin])
    ])].sort((a, b) => a - b);

    let total = 0;
    let ocupado = 0;

    const reservasLab = new Set();
    const reservasEquipo = new Set();

    // Solo calcular disponibilidad de laboratorios habilitados
    if (laboratorio.lab_estado === 'D') {

        for (let i = 0; i < limites.length - 1; i++) {

            const a = limites[i];
            const b = limites[i + 1];

            const cubre = intervalo =>
                intervalo.inicio <= a &&
                intervalo.fin >= b;

            if (
                !disponibles.some(cubre) ||
                bloqueados.some(cubre)
            ) {
                continue;
            }

            const activas = reservas.filter(cubre);

            const completas = activas.filter(
                r => r.res_tipo === 'L'
            );

            const equipos = activas.filter(
                r => r.res_tipo === 'E'
            );

            const puestos = completas.length > 0
                ? capacidad
                : Math.min(
                    capacidad,
                    new Set(equipos.map(r => r.equ_codigo)).size
                );

            total += (b - a) * capacidad;
            ocupado += (b - a) * puestos;

            completas.forEach(
                r => reservasLab.add(r.res_codigo)
            );

            equipos.forEach(
                r => reservasEquipo.add(r.res_codigo)
            );
        }
    }

    const redondear = valor => Number(valor.toFixed(2));

    return {
        ...laboratorio,
        reservas_laboratorio: reservasLab.size,
        reservas_equipo: reservasEquipo.size,
        horas_puesto_disponibles: redondear(total / HORA),
        horas_puesto_reservadas: redondear(ocupado / HORA),
        porcentaje_ocupacion: total
            ? redondear(ocupado / total * 100)
            : null
    };
}

// Generar el reporte de todos los laboratorios
function obtenerOcupacion(desde, hasta) {

    const periodo = validarPeriodo(desde, hasta);

    return baseDatos.prepare(`
        SELECT lab_codigo,
               lab_nombre,
               lab_capacidad,
               lab_estado
        FROM GRL_LABORATORIOS
        ORDER BY lab_nombre
    `).all().map(lab =>
        calcularOcupacion(lab, periodo)
    );
}

//generar el listado de equipos con mayor cantidad de incidencias
function obtenerEquiposConMasIncidencias() {

    return baseDatos.prepare(`
        SELECT
            e.equ_codigo,
            e.equ_codigo_inventario,
            e.equ_tipo,
            e.equ_estado,
            l.lab_nombre,

            COUNT(i.inc_codigo) AS total_incidencias,

            SUM(CASE WHEN i.inc_estado = 'P' THEN 1
                ELSE 0
            END) AS pendientes,

            SUM(CASE WHEN i.inc_estado = 'E' THEN 1
                ELSE 0
            END) AS en_proceso,

            SUM(CASE WHEN i.inc_estado = 'R' THEN 1
                ELSE 0
            END) AS resueltas,

            SUM(CASE WHEN i.inc_prioridad = 'A' THEN 1
                ELSE 0
            END) AS prioridad_alta

        FROM GRL_EQUIPOS e

        INNER JOIN GRL_INCIDENCIAS i ON i.equ_codigo = e.equ_codigo

        INNER JOIN GRL_LABORATORIOS l ON l.lab_codigo = e.lab_codigo

        GROUP BY
            e.equ_codigo,
            e.equ_codigo_inventario,
            e.equ_tipo,
            e.equ_estado,
            l.lab_nombre

        ORDER BY
            total_incidencias DESC,
            e.equ_codigo_inventario ASC,
            e.equ_codigo ASC
    `).all();
}

module.exports = {
    obtenerOcupacion,
    obtenerEquiposConMasIncidencias
};
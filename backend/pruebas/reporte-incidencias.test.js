const { test, after } = require('node:test');
const assert = require('node:assert/strict');

const fs = require('node:fs');
const path = require('node:path');

const { DatabaseSync } = require('node:sqlite');

// Base de datos temporal para las pruebas
const bd = new DatabaseSync(':memory:');

bd.exec(fs.readFileSync(
    path.join(__dirname, '../base_datos/crear_tablas.sql'),
    'utf8'
));

// Reemplazar la conexión real por la temporal
require.cache[
    require.resolve('../base_datos/conexion')
] = {
    exports: bd
};

const {
    obtenerEquiposConMasIncidencias
} = require('../repositorios/reportes');

after(() => bd.close());

// Datos controlados para las pruebas
bd.exec(`

    INSERT INTO GRL_USUARIOS
    (usu_codigo, usu_nombre, usu_apellido, usu_correo,
     usu_username, usu_password_hash, usu_rol, usu_estado)
    VALUES
    (1,'Estudiante','Test','e@test.ec',
     'estudiante','hash','E','A');

    INSERT INTO GRL_LABORATORIOS VALUES
    (1,'Redes','A',20,'Software','foto.jpg','D');

    INSERT INTO GRL_EQUIPOS VALUES
    (1,'PC-01','PC','O',1),
    (2,'PC-02','PC','D',1),
    (3,'PC-03','PC','R',1),
    (4,'PC-04','PC','O',1);

    INSERT INTO GRL_INCIDENCIAS
    (inc_descripcion, inc_prioridad, inc_estado,
     usu_codigo, equ_codigo)
    VALUES
    ('Falla 1','A','P',1,2),
    ('Falla 2','M','E',1,2),
    ('Falla 3','A','R',1,2),
    ('Falla 4','B','R',1,1),
    ('Falla 5','M','P',1,3);

`);

// PRUEBA 1: Ordenamiento y exclusión de equipos sin incidencias
test(
    'Ordena equipos por incidencias y resuelve empates por código',
    () => {

        const lista = obtenerEquiposConMasIncidencias();

        assert.deepEqual(
            lista.map(e => e.equ_codigo_inventario),
            ['PC-02', 'PC-01', 'PC-03']
        );

        assert.deepEqual(
            lista.map(e => e.total_incidencias),
            [3, 1, 1]
        );

        assert.equal(
            lista.some(e => e.equ_codigo === 4),
            false
        );
    }
);

// PRUEBA 2: Conteo de estados y prioridad
test(
    'Contabiliza estados y prioridad alta sin excluir incidencias resueltas',
    () => {

        const equipo =
            obtenerEquiposConMasIncidencias()[0];

        assert.equal(equipo.pendientes, 1);
        assert.equal(equipo.en_proceso, 1);
        assert.equal(equipo.resueltas, 1);
        assert.equal(equipo.prioridad_alta, 2);

        assert.equal(equipo.equ_estado, 'D');
        assert.equal(equipo.lab_nombre, 'Redes');
    }
);

// PRUEBA 3: Reporte sin incidencias
test(
    'Devuelve una lista vacía si no hay incidencias',
    () => {

        bd.exec('SAVEPOINT sin_incidencias');

        try {

            bd.exec('DELETE FROM GRL_INCIDENCIAS');

            assert.deepEqual(
                obtenerEquiposConMasIncidencias(),
                []
            );

        } finally {

            bd.exec('ROLLBACK TO sin_incidencias');
            bd.exec('RELEASE sin_incidencias');

        }
    }
);

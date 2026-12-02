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

require.cache[
    require.resolve('../base_datos/conexion')
] = {
    exports: bd
};

const {
    obtenerOcupacion
} = require('../repositorios/reportes');

after(() => bd.close());

// Datos controlados de prueba
bd.exec(`

    INSERT INTO GRL_USUARIOS
    (usu_codigo, usu_nombre, usu_apellido, usu_correo,
     usu_username, usu_password_hash, usu_rol, usu_estado)
    VALUES
    (1,'Admin','Test','a@test.ec','admin','hash','A','A'),
    (2,'Docente','Test','d@test.ec','docente','hash','D','A'),
    (3,'Estudiante','Test','e@test.ec','estudiante','hash','E','A');

    INSERT INTO GRL_LABORATORIOS VALUES
    (1,'Redes','A',20,'Software','foto.jpg','D'),
    (2,'Electronica','B',15,'Software','foto.jpg','M'),
    (3,'Sin horarios','C',10,'Software','foto.jpg','D');

    INSERT INTO GRL_EQUIPOS VALUES
    (1,'PC-01','PC','O',1);

    INSERT INTO GRL_HORARIOS VALUES
    (1,'Martes','08:00','12:00','S',1),
    (2,'Martes','12:00','13:00','N',1),
    (3,'Martes','08:00','12:00','S',2);

    INSERT INTO GRL_BLOQUEOS VALUES
    (1,'mantenimiento','Prueba','2026-12-01T11:00',
     '2026-12-01T12:00',1,1);

    INSERT INTO GRL_RESERVAS
    (res_tipo,res_fecha_hora_inicio,res_fecha_hora_fin,
     res_estado,usu_codigo,lab_codigo,hor_codigo,equ_codigo)
    VALUES
    ('L','2026-12-01T08:00','2026-12-01T09:00','F',2,1,1,NULL),
    ('E','2026-12-01T09:00','2026-12-01T10:00','A',3,1,1,1),
    ('L','2026-12-01T10:00','2026-12-01T11:00','P',2,1,1,NULL),
    ('L','2026-12-01T10:00','2026-12-01T11:00','R',2,1,1,NULL),
    ('L','2026-12-01T10:00','2026-12-01T11:00','C',2,1,1,NULL);

`);

test('Calcula ocupación según capacidad, duración, bloqueos y estados', () => {

    const lista = obtenerOcupacion(
        '2026-12-01',
        '2026-12-01'
    );

    const redes = lista.find(l => l.lab_codigo === 1);

    assert.equal(redes.horas_puesto_disponibles, 60);
    assert.equal(redes.horas_puesto_reservadas, 21);
    assert.equal(redes.porcentaje_ocupacion, 35);

    assert.equal(redes.reservas_laboratorio, 1);
    assert.equal(redes.reservas_equipo, 1);

    assert.equal(
        lista.find(l => l.lab_codigo === 2).porcentaje_ocupacion,
        null
    );

    assert.equal(
        lista.find(l => l.lab_codigo === 3).porcentaje_ocupacion,
        null
    );

});

test('Rechaza fechas inválidas y períodos mayores a 31 días', () => {

    assert.throws(
        () => obtenerOcupacion('2026-02-30', '2026-03-01'),
        RangeError
    );

    assert.throws(
        () => obtenerOcupacion('2026-12-02', '2026-12-01'),
        RangeError
    );

    assert.throws(
        () => obtenerOcupacion('2026-12-01', '2027-01-01'),
        RangeError
    );

});
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

// Base de datos temporal
const bd = new DatabaseSync(':memory:');

bd.exec(fs.readFileSync(
    path.join(__dirname, '../base_datos/crear_tablas.sql'),
    'utf8'
));

// Sustituir la conexión real durante las pruebas
require.cache[
    require.resolve('../base_datos/conexion')
] = {
    exports: bd
};

const equipos = require('../repositorios/equipos');
const incidencias = require('../repositorios/incidencias');
const notificaciones = require('../repositorios/notificaciones');

after(() => bd.close());

// Datos controlados
bd.exec(`
    INSERT INTO GRL_USUARIOS
    (usu_codigo, usu_nombre, usu_apellido, usu_correo,
     usu_username, usu_password_hash, usu_rol, usu_estado)
    VALUES
    (1, 'Admin', 'Prueba', 'admin@test.ec',
     'admin', 'hash', 'A', 'A'),
    (2, 'Estudiante', 'Prueba', 'est@test.ec',
     'estudiante', 'hash', 'E', 'A');

    INSERT INTO GRL_LABORATORIOS VALUES
    (1, 'Redes', 'Bloque A', 20, 'Software', 'foto.jpg', 'D');

    INSERT INTO GRL_EQUIPOS VALUES
    (1, 'TEST-PC-01', 'Computadora', 'D', 1),
    (2, 'TEST-PC-02', 'Computadora', 'O', 1);

    INSERT INTO GRL_HORARIOS VALUES
    (1, 'Lunes', '08:00', '12:00', 'S', 1);

    INSERT INTO GRL_INCIDENCIAS
    (inc_codigo, inc_descripcion, inc_prioridad,
     inc_estado, usu_codigo, equ_codigo)
    VALUES
    (1, 'Falla de pantalla', 'A', 'E', 2, 1),
    (2, 'Falla de conexión', 'M', 'P', 2, 1);

    INSERT INTO GRL_RESERVAS
    (res_tipo, res_fecha_hora_inicio, res_fecha_hora_fin,
     res_estado, usu_codigo, lab_codigo, hor_codigo, equ_codigo)
    VALUES
    ('E', '2099-12-07T08:00', '2099-12-07T10:00',
     'A', 2, 1, 1, 2);
`);

// PRUEBA 1
test('Detecta equipos con incidencias activas', () => {
    assert.equal(equipos.tieneIncidenciasActivas(1), true);
    assert.equal(equipos.tieneIncidenciasActivas(2), false);
});

// PRUEBA 2
test('Impide reactivar un equipo con otras incidencias activas', () => {
    assert.throws(
        () => incidencias.actualizarGestion(
            1, 'R', 'O', 'Reparado', 1
        ),
        { code: 'INCIDENCIAS_ACTIVAS' }
    );

    assert.equal(equipos.buscarPorCodigo(1).equ_estado, 'D');

    const incidencia = bd.prepare(`
        SELECT inc_estado
        FROM GRL_INCIDENCIAS
        WHERE inc_codigo = 1
    `).get();

    assert.equal(incidencia.inc_estado, 'E');
});

// PRUEBA 3
test('Permite reactivar el equipo al resolver todas sus incidencias', () => {
    incidencias.actualizarGestion(
        1, 'R', 'D', 'Pantalla reparada', 1
    );

    incidencias.actualizarGestion(
        2, 'R', 'O', 'Conexión reparada', 1
    );

    assert.equal(equipos.buscarPorCodigo(1).equ_estado, 'O');
    assert.equal(equipos.tieneIncidenciasActivas(1), false);
});

// PRUEBA 4
test('Detecta reservas asociadas a un equipo', () => {
    assert.equal(equipos.tieneReservasAsociadas(1), false);
    assert.equal(equipos.tieneReservasAsociadas(2), true);
});

// PRUEBA 5
test('Notifica al estudiante cuando su equipo reservado se daña', () => {
    equipos.actualizarEquipo(
        2, 'TEST-PC-02', 'Computadora', 'D', 1
    );

    const avisos = notificaciones.listarPorUsuario(2)
        .filter(n => n.not_tipo === 'EQUIPO_NO_DISPONIBLE');

    assert.equal(avisos.length, 1);
    assert.equal(avisos[0].res_codigo, 1);
    assert.equal(avisos[0].not_leida, 'N');
});

// PRUEBA 6
test('No duplica avisos al pasar de dañado a reparación', () => {
    equipos.actualizarEquipo(
        2, 'TEST-PC-02', 'Computadora', 'R', 1
    );

    const avisos = notificaciones.listarPorUsuario(2)
        .filter(n => n.not_tipo === 'EQUIPO_NO_DISPONIBLE');

    assert.equal(avisos.length, 1);
});
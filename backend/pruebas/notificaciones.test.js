const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

// Base temporal en memoria
const bd = new DatabaseSync(':memory:');

bd.exec(fs.readFileSync(
    path.join(__dirname, '../base_datos/crear_tablas.sql'),
    'utf8'
));

// Utilizar la base temporal en los repositorios
require.cache[require.resolve('../base_datos/conexion')] = {
    exports: bd
};

const incidencias = require('../repositorios/incidencias');
const notificaciones = require('../repositorios/notificaciones');

function prepararDatos() {
    bd.exec(`
        INSERT INTO GRL_USUARIOS
        (usu_codigo, usu_nombre, usu_apellido, usu_correo,
         usu_username, usu_password_hash, usu_rol, usu_estado)
        VALUES
        (1,'Admin','Prueba','a@test.ec','admin','hash','A','A'),
        (2,'Estudiante','Prueba','e@test.ec','estudiante','hash','E','A'),
        (3,'Admin','Inactivo','i@test.ec','inactivo','hash','A','I'),
        (4,'Docente','Prueba','d@test.ec','docente','hash','D','A');

        INSERT INTO GRL_LABORATORIOS
        (lab_codigo, lab_nombre, lab_ubicacion, lab_capacidad,
         lab_software_instalado, lab_foto, lab_estado)
        VALUES (1,'Redes','Bloque A',20,'Wireshark','redes.jpg','D');

        INSERT INTO GRL_EQUIPOS
        (equ_codigo, equ_codigo_inventario, equ_tipo,
         equ_estado, lab_codigo)
        VALUES (1,'RED-TEST-01','Computadora','O',1);
    `);
}

test('Flujo de notificaciones de incidencias', () => {

    prepararDatos();

    // Registrar incidencia y notificar al administrador
    const id = incidencias.registrarConAlerta(
        1, 2, 'Sin conexión', 'A'
    );

    const alertasAdmin = notificaciones.listarPorUsuario(1);

    assert.equal(alertasAdmin.length, 1);
    assert.equal(alertasAdmin[0].inc_codigo, id);
    assert.equal(alertasAdmin[0].not_leida, 'N');

    // No notificar a administradores inactivos u otros usuarios
    assert.equal(notificaciones.listarPorUsuario(3).length, 0);
    assert.equal(notificaciones.listarPorUsuario(4).length, 0);
    assert.equal(notificaciones.listarPorUsuario(2).length, 0);

    // Gestionar incidencia
    assert.equal(
        incidencias.actualizarGestion(id, 'E', 'D', 'Revisión', 1),
        true
    );

    const alertasEstudiante = notificaciones.listarPorUsuario(2);
    const codigoAviso = alertasEstudiante[0].not_codigo;

    assert.equal(alertasEstudiante.length, 1);
    assert.equal(alertasEstudiante[0].inc_codigo, id);

    // Impedir modificar una notificación ajena
    assert.equal(
        notificaciones.marcarComoLeida(codigoAviso, 4),
        false
    );

    assert.equal(
        notificaciones.listarPorUsuario(2)[0].not_leida,
        'N'
    );

    // Marcar como leída
    assert.equal(
        notificaciones.marcarComoLeida(codigoAviso, 2),
        true
    );

    assert.equal(
        notificaciones.listarPorUsuario(2)[0].not_leida,
        'S'
    );

    // Repetir la lectura no produce un error
    assert.equal(
        notificaciones.marcarComoLeida(codigoAviso, 2),
        true
    );

    // Evitar alertas duplicadas cuando no existen cambios
    incidencias.actualizarGestion(id, 'E', 'D', 'Revisión', 1);

    assert.equal(
        notificaciones.listarPorUsuario(2).length,
        1
    );

    // Simular un fallo durante la generación de alertas
    bd.exec(`
        CREATE TRIGGER falla_aviso
        BEFORE INSERT ON GRL_NOTIFICACIONES
        BEGIN
            SELECT RAISE(ABORT, 'Fallo simulado');
        END;
    `);

    assert.throws(() =>
        incidencias.actualizarGestion(id, 'R', 'O', 'Reparado', 1)
    );

    assert.equal(
        bd.prepare('SELECT inc_estado FROM GRL_INCIDENCIAS WHERE inc_codigo = ?')
            .get(id).inc_estado,
        'E'
    );

    assert.equal(
        bd.prepare('SELECT equ_estado FROM GRL_EQUIPOS WHERE equ_codigo = 1')
            .get().equ_estado,
        'D'
    );

    assert.throws(() =>
        incidencias.registrarConAlerta(1, 4, 'Otro daño', 'M')
    );

    assert.equal(
        bd.prepare('SELECT COUNT(*) AS total FROM GRL_INCIDENCIAS')
            .get().total,
        1
    );
});
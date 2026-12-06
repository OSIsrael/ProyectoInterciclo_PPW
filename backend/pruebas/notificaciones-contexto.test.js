const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

// Base temporal en memoria
const bd = new DatabaseSync(':memory:');
bd.exec('PRAGMA foreign_keys = ON');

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

prepararDatos();

test('La alerta de incidencia identifica equipo y laboratorio sin exponer avisos ajenos', () => {
    const id = incidencias.registrarConAlerta(1, 2, 'Falla de prueba', 'A');
    const aviso = notificaciones.listarPorUsuario(1).find(n => n.inc_codigo === id);
    assert.equal(aviso.equ_codigo_inventario, 'RED-TEST-01');
    assert.equal(aviso.lab_nombre, 'Redes');
    assert.equal(notificaciones.listarPorUsuario(2).length, 0);
    assert.equal(notificaciones.marcarComoLeida(aviso.not_codigo, 2), false);
});

test('Los avisos de reserva conservan su contexto y los avisos generales siguen disponibles', () => {
    bd.exec(`
        INSERT INTO GRL_HORARIOS
        (hor_codigo, hor_dia_semana, hor_hora_inicio, hor_hora_fin, hor_activo, lab_codigo)
        VALUES (1,'Lunes','07:00','18:00','S',1);
        INSERT INTO GRL_RESERVAS
        (res_codigo, res_tipo, res_fecha_hora_inicio, res_fecha_hora_fin,
         res_estado, usu_codigo, lab_codigo, hor_codigo, equ_codigo)
        VALUES (1,'E','2030-12-02T10:00','2030-12-02T11:00','A',2,1,1,1);
    `);
    notificaciones.crearNotificacion({
        codigoUsuario: 2, tipo: 'RESERVA_APROBADA',
        titulo: 'Reserva aprobada', mensaje: 'Aviso de prueba', codigoReserva: 1
    });
    notificaciones.crearNotificacion({
        codigoUsuario: 2, tipo: 'GENERAL', titulo: 'Información', mensaje: 'Prueba general'
    });

    const lista = notificaciones.listarPorUsuario(2);
    assert.equal(lista.length, 2);
    const reserva = lista.find(n => n.res_codigo === 1);
    assert.equal(reserva.equ_codigo_inventario, 'RED-TEST-01');
    assert.equal(reserva.lab_nombre, 'Redes');
    const general = lista.find(n => n.not_tipo === 'GENERAL');
    assert.equal(general.lab_nombre, null);
    assert.equal(general.equ_codigo_inventario, null);
});

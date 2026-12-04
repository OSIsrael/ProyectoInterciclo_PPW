const express = require('express');
const cors = require('cors');
const ruta = require('node:path');


require('dotenv').config({
    path: ruta.join(__dirname, '.env')
});
const baseDatos = require('./base_datos/conexion');
const laboratoriosRutas = require('./rutas/laboratorios_rutas');
const autenticacionRutas = require('./rutas/autenticacion_rutas');
const horariosRutas = require('./rutas/horariosRutas');
const reservasRutas = require('./rutas/reservasRutas');

const rutaEquipos = require('./rutas/equipos');
const rutaIncidencias = require('./rutas/incidencias');
const usuariosRutas = require('./rutas/usuarios_rutas');
const rutaNotificaciones = require('./rutas/notificaciones');
const rutaReportes = require('./rutas/reportes');

//aplicacion express
const aplicacion = express();

const PUERTO = process.env.PORT || 3000;

aplicacion.use(cors({
    origin: 'http://localhost:4200'
}));

aplicacion.use(express.json());
aplicacion.use('/api/equipos', rutaEquipos);
aplicacion.use('/api/incidencias', rutaIncidencias);
aplicacion.use('/api/notificaciones', rutaNotificaciones);
aplicacion.use('/api/reportes', rutaReportes);

// Rutas de autenticacion
aplicacion.use('/api/autenticacion', autenticacionRutas);

// Rutas para la gestion de usuarios
aplicacion.use('/api/usuarios', usuariosRutas);

// Rutas para la gestion de laboratorios
aplicacion.use('/api/laboratorios', laboratoriosRutas);

// Ruta de prueba servidor
aplicacion.get('/api', (solicitud, respuesta) => {
    respuesta.json({
        mensaje: 'API de Gestión de Reservas de Laboratorios',
        estado: 'Servidor funcionando correctamente'
    });
});

// Ruta de prueba bdd
aplicacion.get('/api/base-datos', (solicitud, respuesta) => {
    const resultado = baseDatos
        .prepare('SELECT sqlite_version() AS version')
        .get();

    respuesta.json({
        mensaje: 'Base de datos conectada correctamente',
        version: resultado.version
    });
});

// Rutas Persona 2: Horarios, Bloqueos y Reservas
aplicacion.use('/api', horariosRutas);
aplicacion.use('/api', reservasRutas);

// Iniciar
aplicacion.listen(PUERTO, () => {
    console.log(`Servidor en http://localhost:${PUERTO}`);
});
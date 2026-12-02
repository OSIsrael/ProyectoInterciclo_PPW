const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { randomUUID } = require('crypto');

// Directorio para almacenar las fotografias
const directorioFotografias = path.join(
    __dirname,
    '..',
    'archivos',
    'laboratorios'
);

// Crear el directorio si no existe
fs.mkdirSync(directorioFotografias, {
    recursive: true
});

// Formatos de imagen permitidos
const formatosPermitidos = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp'
};

// Configurar la recepcion temporal en memoria
const carga = multer({

    storage: multer.memoryStorage(),

    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1
    },

    fileFilter: (solicitud, archivo, callback) => {

        if (formatosPermitidos[archivo.mimetype]) {

            return callback(null, true);

        }

        return callback(
            new Error('Solo se permiten imagenes JPG, PNG y WEBP')
        );

    }

}).single('fotografia');

// Verificar la firma binaria de la imagen
function verificarFormato(buffer, tipo) {

    if (tipo === 'image/jpeg') {

        return buffer.length >= 3 &&
            buffer[0] === 0xFF &&
            buffer[1] === 0xD8 &&
            buffer[2] === 0xFF;

    }

    if (tipo === 'image/png') {

        const firmaPNG = Buffer.from([
            0x89, 0x50, 0x4E, 0x47,
            0x0D, 0x0A, 0x1A, 0x0A
        ]);

        return buffer.subarray(0, 8).equals(firmaPNG);

    }

    if (tipo === 'image/webp') {

        return buffer.length >= 12 &&
            buffer.toString('ascii', 0, 4) === 'RIFF' &&
            buffer.toString('ascii', 8, 12) === 'WEBP';

    }

    return false;
}

// Middleware para recibir y guardar la fotografia
function cargarFotografia(solicitud, respuesta, siguiente) {

    carga(solicitud, respuesta, async (error) => {

        if (error) {

            if (error.code === 'LIMIT_FILE_SIZE') {

                return respuesta.status(413).json({
                    mensaje: 'La fotografia no puede superar los 5 MB'
                });

            }

            return respuesta.status(400).json({
                mensaje: error.message
            });

        }

        const archivo = solicitud.file;

        if (!archivo) {

            return respuesta.status(400).json({
                mensaje: 'Debe seleccionar una fotografia'
            });

        }

        // Verificar que el contenido coincida con el formato
        if (!verificarFormato(
            archivo.buffer,
            archivo.mimetype
        )) {

            return respuesta.status(400).json({
                mensaje: 'El contenido de la imagen no es valido'
            });

        }

        // Generar un nombre unico
        const extension = formatosPermitidos[archivo.mimetype];

        const nombreArchivo = randomUUID() + extension;

        const rutaArchivo = path.join(
            directorioFotografias,
            nombreArchivo
        );

        try {

            await fs.promises.writeFile(
                rutaArchivo,
                archivo.buffer,
                { flag: 'wx' }
            );

            solicitud.nombreFotografia = nombreArchivo;

        } catch (error) {

            console.error(
                'Error al guardar fotografia:',
                error.message
            );

            return respuesta.status(500).json({
                mensaje: 'No se pudo almacenar la fotografia'
            });

        }

        return siguiente();

    });

}

module.exports = {
    cargarFotografia,
    directorioFotografias
};
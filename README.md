# Sistema de Gestión de Reservas de Laboratorios (GRL)

## Descripción

Aplicación web desarrollada para gestionar los laboratorios
universitarios, sus horarios, reservas, equipos, incidencias
y notificaciones.

El sistema dispone de tres roles: administrador, docente
y estudiante, con diferentes funcionalidades y permisos
de acceso.

## 1. Requisitos previos

- Node.js compatible con Angular 22 y node:sqlite.
  Se recomienda Node.js 24 LTS.
- npm.
- Git.
- IntelliJ IDEA, Visual Studio Code u otro editor de código.

## 2. Clonar el repositorio

```bash
git clone https://github.com/OSIsrael/ProyectoInterciclo_PPW.git
cd ProyectoInterciclo_PPW
git switch main
```

## 3. Instalar las dependencias

### Backend

```bash
cd backend
npm install
```

### Frontend

```bash
cd ../frontend
npm install
```

## 4. Configurar las variables de entorno

Dentro de la carpeta backend, crear un archivo .env
tomando como referencia el archivo .env.example.

Configurar las siguientes variables:

```env
PORT=3000
JWT_SECRET=REEMPLAZAR_POR_UNA_CLAVE_SECRETA_SEGURA
JWT_EXPIRACION=2h
```

El archivo .env no debe subirse al repositorio,
ya que contiene información utilizada para la seguridad
del sistema.

## 5. Inicializar la base de datos

Desde la carpeta backend, ejecutar:

```bash
node base_datos/inicializar_bd.js
```

Este comando crea las tablas y establece la estructura
necesaria para el funcionamiento del sistema.

La base de datos se almacena en:

backend/base_datos/reservas.db

## 6. Cargar los datos semilla

Ejecutar los siguientes scripts en orden, desde backend:

```bash
node base_datos/datos_semilla.js
node base_datos/semilla_persona2.js
node base_datos/semilla_persona3.js
```

Los scripts permiten cargar los siguientes datos:

- Usuarios y laboratorios iniciales.
- Horarios, bloqueos y reservas de prueba.
- Equipos de laboratorio.
- Incidencias y notificaciones de prueba.

Se recomienda realizar la carga inicial sobre una base
de datos nueva. Algunos registros de prueba contienen
fechas predefinidas que pueden haber vencido.

## 7. Verificar la base de datos

```bash
node base_datos/verificar_bd.js
node base_datos/probar_bd.js
node base_datos/verificar_semilla.js
```

Estos scripts permiten comprobar la conexión,
las tablas y los registros almacenados.

## 8. Ejecutar la aplicación

Se deben utilizar dos terminales independientes.

### Terminal 1: Backend

Desde la carpeta backend:

```bash
npm start
```

El servidor estará disponible en:

http://localhost:3000

### Terminal 2: Frontend

Desde la carpeta frontend:

```bash
npm start
```

La aplicación estará disponible en:

http://localhost:4200

Abrir esta última dirección en el navegador.

## 9. Usuarios de prueba

| Usuario | Contraseña | Rol |
|---|---|---|
| admin | Admin123* | Administrador |
| docente1 | Docente123* | Docente |
| docente2 | Docente123* | Docente |
| docente3 | Docente123* | Docente |
| estudiante1 | Estudiante123* | Estudiante |
| estudiante2 | Estudiante123* | Estudiante |
| estudiante3 | Estudiante123* | Estudiante |
| estudiante4 | Estudiante123* | Estudiante |
| estudiante5 | Estudiante123* | Estudiante |

Estas credenciales son exclusivamente para pruebas
y desarrollo local.

Las contraseñas se almacenan mediante hashes generados
con bcryptjs.

## 11. Pruebas automatizadas

### Backend

Desde la carpeta backend:

```bash
npm test
```

### Frontend

Desde la carpeta frontend:

```bash
npm test
```

### Compilación del frontend

```bash
npm run build
```

## 12. Integrantes

- Isabel Ullauri — Persona 1.
- Israel Orellana — Persona 2.
- Victoria Andrade — Persona 3.

Asignatura: Programación y Plataformas Web.

Proyecto interciclo.

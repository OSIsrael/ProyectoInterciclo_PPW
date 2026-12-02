## Inicialización de la base de datos

El proyecto utiliza SQLite mediante el módulo
node:sqlite integrado en Node.js.

### Instalar las dependencias del backend

```bash
cd backend
npm install
cd ..
```

### Crear las tablas

```bash
node backend/base_datos/inicializar_bd.js
```

### Cargar los datos semilla

```bash
node backend/base_datos/datos_semilla.js
```

### Verificar la base de datos

```bash
node backend/base_datos/verificar_bd.js
node backend/base_datos/probar_bd.js
node backend/base_datos/verificar_semilla.js
```

## Usuarios de prueba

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

Las contraseñas se almacenan mediante hashes generados
con bcryptjs y un factor de costo de 10.

Estas credenciales son exclusivamente para pruebas
y desarrollo local.

## Laboratorios de prueba

| Laboratorio | Capacidad | Estado |
|---|---|---|
| Computacion 1 | 25 | Disponible |
| Redes | 20 | Disponible |
| Electronica | 15 | Mantenimiento |


El script de datos semilla puede ejecutarse varias
veces sin duplicar los registros, siempre que se
mantengan sus identificadores de búsqueda.

## Módulo de Horarios, Bloqueos y Reservas (Persona 2)

**Responsable:** Israel Orellana (`OSIsrael`)  
**Issues cubiertos:** `P2-01` a `P2-09` (`#10` – `#18`)

### Funcionalidades implementadas
* **Gestión de franjas horarias y bloqueos (Administrador):** Creación, edición, activación/desactivación y eliminación de horarios de atención por laboratorio (`GRL_HORARIOS`), así como registro y eliminación de bloqueos por clase fija, mantenimiento o feriado (`GRL_BLOQUEOS`).
* **Calendario semanal por laboratorio:** Visualización de disponibilidad semanal diferenciando franjas libres, parcialmente ocupadas, reservadas por laboratorio completo y bloqueadas.
* **Flujo de reservas y reglas de negocio (`GRL_RESERVAS`):**
  * **Docentes:** Solicitud de laboratorio completo (`res_tipo = 'L'`) en estado inicial Pendiente (`P`) con notificación automática al administrador.
  * **Estudiantes:** Reserva de equipo/puesto operativo (`res_tipo = 'E'`) con confirmación automática (`A`) cuando existe disponibilidad.
  * **Validaciones preventivas:** Control de fechas pasadas, estado operativo del laboratorio (`D`) y del equipo (`O`), franjas horarias activas (`S`), bloqueos programados, capacidad máxima y solapamientos.
  * **Administración e historial:** Aprobación o rechazo de solicitudes con mensaje de respuesta y notificación al solicitante, historial por usuario, cancelación antes del inicio de la reserva (`C`) y finalización automática de reservas aprobadas vencidas (`F`).

---

### Carga de datos semilla (Backend)
Después de inicializar la base de datos y cargar los usuarios y laboratorios base, ejecutar dentro de `backend/`:

```bash
node base_datos/inicializar_bd.js
node base_datos/datos_semilla.js
node base_datos/semilla_persona2.js
```

---

### Endpoints REST (`http://localhost:3000/api`)

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/horarios` | Lista las franjas horarias (admite filtro `?lab_codigo=`). |
| `POST` | `/api/horarios` | Crea una nueva franja horaria evitando cruces activos. |
| `PUT` | `/api/horarios/:id` | Actualiza datos o estado (`S`/`N`) de una franja horaria. |
| `DELETE` | `/api/horarios/:id` | Elimina una franja horaria. |
| `GET` | `/api/bloqueos` | Lista todos los bloqueos programados. |
| `POST` | `/api/bloqueos` | Registra un bloqueo (`clase_fija`, `mantenimiento`, `feriado`). |
| `DELETE` | `/api/bloqueos/:id` | Elimina un bloqueo. |
| `GET` | `/api/horarios/calendario/:labCodigo` | Devuelve el calendario semanal del laboratorio (admite `?fecha=YYYY-MM-DD`). |
| `GET` | `/api/reservas/catalogos` | Obtiene laboratorios, equipos operativos y usuarios activos. |
| `GET` | `/api/reservas` | Lista todas las reservas del sistema (sincroniza vencidas). |
| `GET` | `/api/reservas/usuario/:usuCodigo` | Consulta el historial de reservas de un usuario. |
| `POST` | `/api/reservas/docente` | Registra una solicitud de laboratorio completo en estado `P`. |
| `POST` | `/api/reservas/estudiante` | Registra y confirma automáticamente (`A`) la reserva de un equipo. |
| `PUT` | `/api/reservas/:id/responder` | Aprueba (`A`) o rechaza (`R`) una solicitud pendiente con mensaje. |
| `PUT` | `/api/reservas/:id/cancelar` | Cancela (`C`) una reserva futura del usuario. |
| `POST` | `/api/reservas/finalizar-vencidas` | Marca como finalizadas (`F`) las reservas aprobadas cuyo horario culminó. |

---

### Vistas y Rutas Frontend (Angular)
* `/horarios/calendario` — Calendario semanal de disponibilidad por laboratorio.
* `/horarios/gestion` — Administración de franjas horarias y bloqueos.
* `/reservas/docente` — Formulario de solicitud de laboratorio completo (Docente).
* `/reservas/estudiante` — Formulario de reserva de equipo individual (Estudiante).
* `/reservas/admin` — Bandeja de aprobación/rechazo de solicitudes y listado general (Administrador).
* `/reservas/historial` — Historial personal de reservas y cancelación.

---

### Pruebas automatizadas de reglas de negocio
Para ejecutar la suite de 10 pruebas unitarias/integración (`backend/pruebas/reglas_negocio.test.js`) con el corredor nativo de Node.js:

```bash
cd backend
npm test
```

---

### Credenciales de prueba (Semilla)
* **Administrador:** `admin` / `Admin123*`
* **Docente:** `docente1` / `Docente123*`
* **Estudiante:** `estudiante1` / `Estudiante123*`

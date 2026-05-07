# EcoAcademy

Plataforma educativa PWA orientada a la educación ambiental y sostenibilidad ecológica, diseñada para estudiantes de bachillerato en México (DGETI/CBTis). Proyecto de emprendimiento social, Ciudad Victoria, Tamaulipas.

---

## Descripción

EcoAcademy permite a instituciones educativas crear, organizar y distribuir cursos de educación ambiental a sus estudiantes. Los docentes pueden construir cursos con distintos tipos de lecciones (lecturas, videos, quizzes), agrupar alumnos por grupo escolar y hacer seguimiento de su progreso en tiempo real.

---

## Características principales

### Para estudiantes

- Catálogo público de cursos disponibles
- Inscripción individual y asignada por grupo
- Progreso por lección con seguimiento granular
- Diagnóstico inicial para recomendar cursos según nivel de conocimiento
- Experiencia de app nativa (PWA instalable, modo standalone)

### Para docentes

- Creación de lecciones: lecturas con bloques de contenido, videos de YouTube, quizzes
- Constructor de cursos con ordenamiento drag-and-drop de lecciones
- Panel de gestión de grupos escolares
- Seguimiento de progreso por alumno y por grupo
- Publicación/despublicación de cursos con un clic

### Para administradores

- Gestión de organizaciones educativas con código de acceso
- Creación y administración de grupos y sus miembros
- Visibilidad sobre todos los cursos de la organización
- Asignación de cursos a grupos (inscripción automática de alumnos)

---

## Stack tecnológico

| Capa               | Tecnología                                                |
| ------------------ | --------------------------------------------------------- |
| Frontend           | React 19, React Router v7 (Data Mode), Vite 7             |
| PWA                | vite-plugin-pwa + Workbox (Service Worker, caché offline) |
| Estilos            | CSS puro con variables CSS (sin frameworks)               |
| Backend            | Node.js + Express.js (ES Modules)                         |
| Base de datos      | PostgreSQL con node-postgres (pg)                         |
| Autenticación      | JWT (jsonwebtoken) + bcryptjs                             |
| Subida de archivos | multer con diskStorage                                    |

---

## Requisitos previos

- Node.js 18+
- PostgreSQL 14+
- npm

---

## Instalación y configuración

### 1. Clonar el repositorio

```bash
git clone https://github.com/tu-usuario/EcoAcademy-PWA.git
cd EcoAcademy-PWA
```

### 2. Instalar dependencias

```bash
# Frontend (raíz del proyecto)
npm install

# Backend
cd server
npm install
```

### 3. Configurar variables de entorno

Crea el archivo `server/.env`:

```env
PORT=3000
JWT_SECRET=tu_secreto_largo_y_seguro
DATABASE_URL=postgresql://usuario:password@localhost:5432/EcoAcademy
NODE_ENV=development
BASE_URL=http://localhost:3000
```

Crea el archivo `.env` en la raíz del proyecto:

```env
VITE_APP_NAME=EcoAcademy
VITE_API_BASE_URL=http://localhost:3000/api
VITE_ENABLE_MOCK=false
```

### 4. Configurar la base de datos

Crea la base de datos y ejecuta el schema:

```bash
createdb EcoAcademy
psql -d EcoAcademy -f server/queries.sql
```

### 5. Ejecutar el proyecto

```bash
# Terminal 1 — Backend (desde /server)
npm run dev
# Corre en http://localhost:3000

# Terminal 2 — Frontend (desde raíz)
npm run dev
# Corre en http://localhost:5173
```

---

## Estructura del proyecto

```
EcoAcademy-PWA/
├── server/                    # Backend Express
│   ├── middleware/
│   │   ├── auth.js            # Verificación JWT
│   │   ├── requireRole.js     # Control de acceso por rol
│   │   └── snakeToCamelParser.js  # Transforma respuestas a camelCase
│   ├── routes/
│   │   ├── auth.js            # Login y registro
│   │   ├── courses.js         # CRUD de cursos y lecciones del curso
│   │   ├── diagnostic.js      # Diagnóstico inicial
│   │   ├── enrollments.js     # Inscripciones y progreso
│   │   ├── groups.js          # Grupos escolares
│   │   ├── lessons.js         # CRUD de lecciones
│   │   ├── organizations.js   # Organizaciones educativas
│   │   ├── upload.js          # Subida de foto de perfil
│   │   └── users.js           # Perfil de usuario
│   ├── db.js                  # Pool de conexión PostgreSQL
│   ├── index.js               # Entry point
│   └── queries.sql            # Schema completo de la DB
│
├── src/                       # Frontend React
│   ├── api/                   # Funciones fetch por dominio
│   ├── auth/                  # AuthContext, ProtectedRoute, RoleRoute
│   ├── components/            # Componentes reutilizables
│   ├── hooks/                 # Custom hooks
│   ├── loaders/               # React Router loaders
│   ├── pages/                 # Páginas de la aplicación
│   ├── utils/                 # Utilidades (getToken, validators, etc.)
│   ├── main.jsx
│   └── router.jsx
│
├── public/
│   └── icons/                 # Iconos PWA (192×192, 512×512)
└── vite.config.js             # Configuración Vite + PWA manifest
```

---

## Roles de usuario

| Rol       | Descripción                                                               |
| --------- | ------------------------------------------------------------------------- |
| `student` | Puede inscribirse a cursos, ver lecciones y completar su progreso         |
| `teacher` | Todo lo de student + crear lecciones y cursos, gestionar grupos propios   |
| `admin`   | Todo lo de teacher + gestionar la organización, todos los cursos y grupos |

---

## Rutas principales

| Ruta                        | Descripción                           | Acceso                |
| --------------------------- | ------------------------------------- | --------------------- |
| `/`                         | Página de inicio                      | Pública               |
| `/catalog`                  | Catálogo de cursos publicados         | Pública               |
| `/auth/login`               | Inicio de sesión                      | Pública               |
| `/auth/signup`              | Registro                              | Pública               |
| `/dashboard`                | Dashboard de cursos inscritos         | Autenticado           |
| `/diagnostic`               | Diagnóstico inicial                   | Autenticado           |
| `/courses/:id/presentation` | Presentación del curso                | Autenticado           |
| `/courses/:id`              | Reproductor de lecciones              | Autenticado           |
| `/profile`                  | Perfil y foto de usuario              | Autenticado           |
| `/my-content`               | Gestión de cursos y lecciones propias | Teacher/Admin         |
| `/courses/new`              | Constructor de nuevo curso            | Teacher/Admin         |
| `/courses/:id/edit`         | Editar curso existente                | Teacher/Admin (dueño) |
| `/lessons/new`              | Creador de lecciones                  | Teacher/Admin         |
| `/teacher`                  | Panel del docente                     | Teacher               |
| `/admin`                    | Panel de administración               | Admin                 |
| `/groups/:id`               | Gestión de grupo                      | Teacher/Admin         |

---

## Variables de entorno

### `server/.env`

| Variable       | Descripción                                     |
| -------------- | ----------------------------------------------- |
| `PORT`         | Puerto del servidor (default: 3000)             |
| `JWT_SECRET`   | Secreto para firmar tokens JWT                  |
| `DATABASE_URL` | URL de conexión a PostgreSQL                    |
| `NODE_ENV`     | Entorno (`development` / `production`)          |
| `BASE_URL`     | URL base del servidor (para imágenes de perfil) |

### `.env` (raíz)

| Variable            | Descripción                                  |
| ------------------- | -------------------------------------------- |
| `VITE_APP_NAME`     | Nombre de la app                             |
| `VITE_API_BASE_URL` | URL base de la API                           |
| `VITE_ENABLE_MOCK`  | Habilitar datos mock (`false` en producción) |

---

## PWA

EcoAcademy es instalable como aplicación nativa en dispositivos Android e iOS. El Service Worker (generado por Workbox) implementa:

- **Precaché** del app shell (HTML, CSS, JS, iconos)
- **NetworkFirst** para llamadas a la API (con fallback a caché de 24h)
- **CacheFirst** para imágenes (caché de 30 días)
- **autoUpdate** — el SW se actualiza en segundo plano sin interrumpir al usuario

---

## Pendiente (roadmap)

- Sistema de invitaciones a grupo por email
- Migración de uploads a almacenamiento en la nube (Cloudflare R2 / AWS S3)
- Perfiles públicos de usuarios
- Sistema de puntos, badges y retos _(feature principal del MVP final)_

---

## Licencia

Este proyecto se distribuye bajo la licencia **MIT**. Consulta el archivo [LICENSE](LICENSE) para más detalles.

---

_EcoAcademy — Proyecto de emprendimiento verde · DGETI/CBTis · Ciudad Victoria, Tamaulipas, México_

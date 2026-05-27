# EcoAcademy

Plataforma educativa PWA orientada a la educación ambiental y sostenibilidad ecológica, diseñada para estudiantes de bachillerato en México (DGETI/CBTis). Proyecto de emprendimiento social, Ciudad Victoria, Tamaulipas.

---

## Descripción

EcoAcademy permite a instituciones educativas crear, organizar y distribuir cursos de educación ambiental a sus estudiantes. Combina:

- **Aprendizaje estructurado** — docentes construyen cursos con lecciones modulares (lecturas, videos, quizzes).
- **Gamificación completa** — puntos, badges, retos diarios/semanales/estacionales, racha de días y leaderboard de grupo.
- **Gestión organizacional** — admins gestionan organizaciones, docentes gestionan grupos, estudiantes ven progreso individual y de equipo.
- **Diagnóstico inicial** — examen al onboarding que recomienda cursos según áreas a reforzar.
- **Experiencia PWA** — instalable como app nativa, modo standalone, caché offline.

---

## Características principales

### Para estudiantes

- Catálogo público de cursos con páginas de presentación tipo Coursera/Udemy (objetivos, requisitos, audiencia, contenido)
- Inscripción individual y asignada por grupo
- Diagnóstico inicial con recomendaciones por categoría
- **Sistema de puntos**: 10 pts por lección, 25 pts por quiz aprobado, 100 pts bonus por curso completado
- **20 badges desbloqueables** en 6 categorías (onboarding, consistencia, maestría, especialización temática, social, especial)
- **12 retos rotativos**: 4 diarios (expiran a las 24h), 4 semanales (expiran el domingo), 4 estacionales (fechas conmemorativas)
- **Racha de días** con animación de llama en el Header
- **Leaderboard del grupo** — top 10 por puntos
- Vista "Mi grupo" con docente, compañeros y cursos asignados
- Perfil propio + perfiles públicos de compañeros (acceso restringido al grupo)
- Cambio de contraseña + actualización de foto (almacenamiento R2)

### Para docentes

- Creación de lecciones modulares: bloques de lectura, videos de YouTube embed, quizzes con preguntas y opciones
- Constructor de cursos con ordenamiento de lecciones (subir/bajar/quitar)
- Edición de metadatos del curso (objetivos, requisitos, audiencia)
- Panel de gestión de grupos escolares con progreso por alumno
- Invitación a alumnos por email con flujo de aceptación
- Publicación/despublicación de cursos con un clic
- Vista "Mis contenidos" — cursos y lecciones propias

### Para administradores

- Gestión de organización educativa con código de acceso
- Creación y administración de grupos y sus miembros
- Visibilidad sobre todos los cursos de la organización
- Asignación de cursos a grupos (inscripción automática de alumnos)
- Mismo nivel de creación de contenido que docentes

---

## Stack tecnológico

| Capa               | Tecnología                                                |
| ------------------ | --------------------------------------------------------- |
| Frontend           | React 19, React Router v7 (Data Mode), Vite 7             |
| PWA                | vite-plugin-pwa + Workbox (Service Worker, caché offline) |
| Estilos            | CSS puro con variables CSS (sin frameworks)               |
| Backend            | Node.js + Express.js (ES Modules)                         |
| Base de datos      | PostgreSQL 15 con node-postgres (pg)                      |
| Autenticación      | JWT (jsonwebtoken) + bcryptjs                             |
| Almacenamiento     | Cloudflare R2 (S3-compatible) via `@aws-sdk/client-s3`    |
| Subida de archivos | multer (memoryStorage) — pasa directo a R2                |

---

## Requisitos previos

- Node.js 18+
- PostgreSQL 14+
- npm
- Cuenta de Cloudflare R2 (para fotos de perfil en producción; opcional en dev)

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

Crea `server/.env`:

```env
PORT=3000
JWT_SECRET=tu_secreto_largo_y_seguro
DATABASE_URL=postgresql://usuario:password@localhost:5432/EcoAcademy
NODE_ENV=development
BASE_URL=http://localhost:3000

# Cloudflare R2 (subida de fotos de perfil)
R2_ACCOUNT_ID=tu_account_id
R2_BUCKET_NAME=ecoacademy-uploads
R2_PUBLIC_URL=https://pub-xxx.r2.dev
R2_ACCESS_KEY_ID=tu_access_key
R2_SECRET_ACCESS_KEY=tu_secret_key
```

Crea `.env` en la raíz:

```env
VITE_APP_NAME=EcoAcademy
VITE_API_BASE_URL=http://localhost:3000/api
```

### 4. Configurar la base de datos

```bash
createdb EcoAcademy
psql -d EcoAcademy -f server/queries.sql
```

`queries.sql` incluye schema completo (19 tablas) + seed masivo con 22 usuarios, 12 cursos, 39 lecciones, 2 organizaciones, 4 grupos, 15 preguntas diagnósticas, 20 badges, 12 retos.

### 5. Ejecutar el proyecto

```bash
# Terminal 1 — Backend (desde /server)
npm run dev          # http://localhost:3000

# Terminal 2 — Frontend (desde raíz)
npm run dev          # http://localhost:5173
```

---

## Estructura del proyecto

```
EcoAcademy-PWA/
├── server/                       # Backend Express
│   ├── config/
│   │   └── r2.js                 # S3Client para Cloudflare R2
│   ├── middleware/
│   │   ├── auth.js               # requireAuth (JWT)
│   │   ├── requireRole.js        # requireRole(...roles)
│   │   └── snakeToCamelParser.js # camelCaseMiddleware
│   ├── routes/
│   │   ├── auth.js               # /login, /signup
│   │   ├── courses.js            # CRUD cursos
│   │   ├── diagnostic.js         # Diagnóstico inicial
│   │   ├── enrollments.js        # Inscripciones y progreso (dispara point engine)
│   │   ├── groups.js             # Grupos escolares
│   │   ├── invitations.js        # Invitaciones por email
│   │   ├── lessons.js            # CRUD lecciones
│   │   ├── me.js                 # /points, /badges, /challenges, /leaderboard
│   │   ├── organizations.js      # Organizaciones
│   │   ├── upload.js             # Upload a R2
│   │   └── users.js              # Perfil, cambio de contraseña
│   ├── services/
│   │   └── pointEngine.js        # awardPoints, evaluateBadges, updateChallenges
│   ├── db.js                     # Pool PostgreSQL
│   ├── index.js                  # Entry point
│   └── queries.sql               # Schema completo + seed masivo
│
├── src/                          # Frontend React
│   ├── api/                      # Fetch wrappers por dominio
│   ├── auth/                     # AuthContext, ProtectedRoute, RoleRoute
│   ├── components/               # 30+ componentes reutilizables
│   │   ├── BadgeIcon, BadgeGrid          # Sistema de badges
│   │   ├── ChallengeCard, ChallengeList  # Retos
│   │   ├── Leaderboard                   # Top 10 del grupo
│   │   ├── PointsCounter, StreakBadge    # Indicadores del Header
│   │   └── ...
│   ├── hooks/                    # Custom hooks por feature
│   ├── loaders/                  # React Router loaders
│   ├── pages/
│   │   ├── Achievements/         # /me/achievements — vista completa
│   │   ├── ...                   # 20+ páginas
│   ├── utils/                    # getToken, validators, randomArray
│   ├── main.jsx
│   └── router.jsx
│
├── public/icons/                 # Iconos PWA
└── vite.config.js                # Vite + PWA manifest
```

---

## Roles de usuario

| Rol       | Descripción                                                                   |
| --------- | ----------------------------------------------------------------------------- |
| `student` | Inscripción a cursos, ve progreso, gana puntos/badges/retos, ve leaderboard   |
| `teacher` | Todo lo de student + crea lecciones/cursos, gestiona sus grupos               |
| `admin`   | Todo lo de teacher + gestiona la organización, ve todos los cursos del centro |

> Solo students participan en el sistema de gamificación. Teachers y admins no acumulan puntos.

---

## Rutas principales

| Ruta                        | Descripción                                       | Acceso                |
| --------------------------- | ------------------------------------------------- | --------------------- |
| `/`                         | Página de inicio                                  | Pública               |
| `/catalog`                  | Catálogo de cursos publicados                     | Pública               |
| `/auth/login`               | Inicio de sesión                                  | Pública               |
| `/auth/signup`              | Registro                                          | Pública               |
| `/dashboard`                | Dashboard (cursos, invitaciones, retos, badges)   | Autenticado           |
| `/diagnostic`               | Diagnóstico inicial                               | Autenticado           |
| `/courses/:id/presentation` | Presentación del curso (Coursera-style)           | Autenticado           |
| `/courses/:id`              | Reproductor de lecciones                          | Autenticado           |
| `/groups/me`                | Mi grupo (docente, compañeros, cursos asignados)  | Student               |
| `/users/:id`                | Perfil público de un compañero                    | Autenticado           |
| `/me/achievements`          | Stats, badges, retos, leaderboard, actividad      | Student               |
| `/profile`                  | Editar perfil, foto, contraseña, unirse a org     | Autenticado           |
| `/my-content`               | Cursos y lecciones propias                        | Teacher/Admin         |
| `/courses/new`              | Constructor de nuevo curso                        | Teacher/Admin         |
| `/courses/:id/edit`         | Editar curso existente                            | Teacher/Admin (dueño) |
| `/lessons/new`              | Creador de lecciones                              | Teacher/Admin         |
| `/teacher`                  | Panel del docente con grupos y progreso           | Teacher               |
| `/admin`                    | Panel de administración de organización           | Admin                 |
| `/groups/:id`               | Gestión de un grupo (miembros, invitaciones)      | Teacher/Admin         |
| `/groups/:id/assign-course` | Asignar curso a un grupo                          | Teacher/Admin         |

---

## Sistema de gamificación

### Puntos

| Acción                          | Puntos              |
| ------------------------------- | ------------------- |
| Completar lección (lecture/video) | 10                 |
| Aprobar quiz (≥80%)               | 25                 |
| Completar curso entero            | +100 bonus         |
| Desbloquear badge                 | varía (15–500)     |
| Completar reto                    | varía (5–200)      |

Los puntos se acumulan en `users.total_points` (denormalizado para O(1) en el Header) con `point_events` como audit log inmutable.

### Badges (20 disponibles)

- **Onboarding**: Primer paso, Bienvenida, Explorador
- **Consistencia**: Comienzo firme (3 días), Constante (7), Imparable (14), Leyenda (30)
- **Maestría**: Aprendiz, Estudioso (5 cursos), Maestro (10), Perfeccionista, Acertadísimo
- **Especialización**: Guardián del Bosque, Defensor del Clima, Eco-Energía, Ciclo del Agua, Cero Residuos
- **Social**: Compañero, Equipo Verde
- **Especial**: Pionero (primeros 100 usuarios)

### Retos

- **Diarios** (15-20 pts c/u): Una lección, Un quiz, Visita a tu equipo, Tres aciertos
- **Semanales** (50-120 pts): Maratón ligero, Un curso, Cinco días firmes, Doscientos puntos
- **Estacionales** (100-200 pts): Día Mundial del Agua, Día de la Tierra, Semana del Reciclaje, Día de la Biodiversidad

---

## Variables de entorno

### `server/.env`

| Variable                  | Descripción                                |
| ------------------------- | ------------------------------------------ |
| `PORT`                    | Puerto del servidor (default: 3000)        |
| `JWT_SECRET`              | Secreto para firmar tokens JWT             |
| `DATABASE_URL`            | URL de conexión a PostgreSQL               |
| `NODE_ENV`                | `development` / `production`               |
| `BASE_URL`                | URL base del servidor                      |
| `R2_ACCOUNT_ID`           | Account ID de Cloudflare R2                |
| `R2_BUCKET_NAME`          | Nombre del bucket R2                       |
| `R2_PUBLIC_URL`           | URL pública del bucket (pub-xxx.r2.dev)    |
| `R2_ACCESS_KEY_ID`        | Access Key del API token R2                |
| `R2_SECRET_ACCESS_KEY`    | Secret Key del API token R2                |

### `.env` (raíz)

| Variable            | Descripción              |
| ------------------- | ------------------------ |
| `VITE_APP_NAME`     | Nombre de la app         |
| `VITE_API_BASE_URL` | URL base de la API       |

---

## PWA

EcoAcademy es instalable como aplicación nativa en Android e iOS. El Service Worker (Workbox):

- **Precaché** del app shell (HTML, CSS, JS, iconos)
- **NetworkFirst** para llamadas a la API (fallback a caché de 24h)
- **CacheFirst** para imágenes (caché de 30 días)
- **autoUpdate** en segundo plano

---

## Estado del desarrollo

### Completado

- **Fase 0**: Setup, PWA, auth JWT, layout dinámico
- **Fase 1**: Catálogo, presentación, dashboard, progreso por lección
- **Fase 2**: Organizaciones, grupos, paneles, asignación de cursos
- **Fase 3**: Cursos personalizados, CourseBuilder, MyContent, publicación
- **Fase 4**: Invitaciones a grupo por email
- **Fase 5**: Almacenamiento de fotos en Cloudflare R2
- **Fase 6**: Perfiles públicos, vista "Mi grupo", cambio de contraseña
- **Fase 7**: **Sistema de gamificación completo** — puntos, 20 badges, 12 retos, racha, leaderboard

### Pendiente (roadmap)

- **Tutor IA personal** — chatbot que recomienda cursos, evalúa progreso y guía el aprendizaje _(en análisis)_

---

## Licencia

Distribuido bajo licencia **MIT**. Ver [LICENSE](LICENSE).

---

_EcoAcademy — Proyecto de emprendimiento verde · DGETI/CBTis · Ciudad Victoria, Tamaulipas, México_

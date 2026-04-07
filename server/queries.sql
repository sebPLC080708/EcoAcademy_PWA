-- ─── Schema ──────────────────────────────────────────────────────────────────
-- Run all CREATE TABLE statements first, then the INSERT blocks.
-- IF NOT EXISTS makes every CREATE safe to re-run.

CREATE TABLE IF NOT EXISTS users (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL,
  username    TEXT UNIQUE NOT NULL,
  email       TEXT UNIQUE NOT NULL,
  password    TEXT NOT NULL,
  role        TEXT NOT NULL DEFAULT 'alumno' CHECK (role IN ('alumno', 'docente', 'admin')),
  school      TEXT,
  profile_img TEXT,
  created_at  TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS courses (
  id          SERIAL PRIMARY KEY,
  title       TEXT NOT NULL,
  description TEXT,
  image_url   TEXT,
  author      TEXT,
  hours       INTEGER,
  created_at  TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS enrollments (
  id          SERIAL PRIMARY KEY,
  user_id     INTEGER NOT NULL REFERENCES users(id)   ON DELETE CASCADE,
  course_id   INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  progress    INTEGER NOT NULL DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
  completed   BOOLEAN NOT NULL DEFAULT false,
  enrolled_at TIMESTAMP DEFAULT NOW(),
  UNIQUE (user_id, course_id)  -- a user can only enroll in a course once
);

-- ─── Lessons ─────────────────────────────────────────────────────────────────
-- lesson_content is a JSONB column. The shape depends on the category:
--
-- category = 'lecture':
--   { "title": "...", "rawContent": "Long text or Markdown..." }
--
-- category = 'video':
--   { "title": "...", "rawContent": "https://youtube.com/..." }
--   Frontend reads rawContent as the video URL and renders an <iframe>.
--   For YouTube: use the /embed/ URL (e.g. https://www.youtube.com/embed/VIDEO_ID)
--   For direct video files: use the direct .mp4 URL → render <video>
--
-- category = 'quiz':
--   { "title": "...", "questions": [
--       { "text": "¿Cuántos tipos de ecosistemas existen?",
--         "options": ["3", "5", "8", "12"],
--         "correctIndex": 1 }
--     ]
--   }
--   This is the most important missing type — required for progress tracking.
--
-- category = 'resource':
--   { "title": "...", "fileUrl": "https://...", "fileType": "pdf" }
--   Downloadable files (worksheets, reading material, etc.)
--
-- category = 'interactive':
--   { "title": "...", "embedUrl": "https://..." }
--   External interactive tools embedded via <iframe>:
--   Genially, PhET simulations, ArcGIS, Google Earth, etc.
--   These are especially valuable for environmental education.

CREATE TABLE IF NOT EXISTS lessons (
  id             SERIAL PRIMARY KEY,
  course_id      INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  category       VARCHAR(50) NOT NULL
                   CHECK (category IN ('lecture', 'video', 'quiz', 'resource', 'interactive')),
  lesson_content JSONB NOT NULL,
  numeric_order  INTEGER NOT NULL,
  UNIQUE (course_id, numeric_order)  -- two lessons in the same course cannot share an order number
);

-- ─── Test Data ────────────────────────────────────────────────────────────────
-- Run this ONCE after creating the tables.
-- ON CONFLICT (email) DO NOTHING makes the user insert safe to re-run.

-- Test user — email: carl@gmail.com / password: Test@1234
INSERT INTO users (name, username, email, password, role, school, profile_img)
VALUES (
  'Carlos Mendoza',
  'CarlMend',
  'carl@gmail.com',
  '$2b$10$feLN4m3aoXpxt8HmOcJEAuVgsWmPAWJX4p/9zN.nj6q0iftur5c7q',
  'alumno',
  'Cbtis271',
  'https://picsum.photos/seed/user1/200/200'
)
ON CONFLICT (email) DO NOTHING;

-- Courses — run only ONCE (no unique constraint → re-running creates duplicates)
INSERT INTO courses (title, description, image_url, author, hours)
VALUES
  (
    'Ecosistemas y Biodiversidad',
    'Aprende sobre los diferentes ecosistemas del planeta y la importancia de la biodiversidad.',
    'https://picsum.photos/seed/eco1/400/250',
    'Dr. Carlos Mendoza',
    15
  ),
  (
    'Cambio Climático',
    'Entiende las causas y consecuencias del cambio climático y qué podemos hacer al respecto.',
    'https://picsum.photos/seed/eco2/400/250',
    'Dra. Ana García',
    18
  ),
  (
    'Energías Renovables',
    'Explora las fuentes de energía limpia y su papel en la transición energética global.',
    'https://picsum.photos/seed/eco3/400/250',
    'Ing. Roberto Silva',
    20
  );

-- Lessons for course 1 — run only ONCE
-- Assumes course 1 has id = 1 after the INSERT above.
-- If your course IDs differ, update the course_id values accordingly.
INSERT INTO lessons (course_id, category, lesson_content, numeric_order)
VALUES
  (
    1,
    'lecture',
    '{"title": "¿Qué es un ecosistema?", "rawContent": "Un ecosistema es el conjunto formado por todos los seres vivos (biocenosis) de una zona y el medio físico donde se relacionan (biotopo). Los ecosistemas pueden ser terrestres, acuáticos o mixtos, y en todos ellos existe un flujo constante de energía y materia entre los organismos y su entorno."}',
    1
  ),
  (
    1,
    'video',
    '{"title": "Los ecosistemas del planeta", "rawContent": "https://www.youtube.com/embed/dQw4w9WgXcQ"}',
    2
  ),
  (
    1,
    'lecture',
    '{"title": "Biodiversidad y su importancia", "rawContent": "La biodiversidad es la variedad de formas de vida que existen en la Tierra: diversidad genética, de especies y de ecosistemas. México es uno de los 12 países megadiversos del mundo, albergando alrededor del 10% de las especies conocidas del planeta."}',
    3
  );

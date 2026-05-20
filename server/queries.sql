-- ─── DROP ALL (reverse dependency order) ──────────────────────────────────

DROP TABLE IF EXISTS lesson_completions  CASCADE;
DROP TABLE IF EXISTS group_courses       CASCADE;
DROP TABLE IF EXISTS group_members       CASCADE;
DROP TABLE IF EXISTS groups              CASCADE;
DROP TABLE IF EXISTS organization_members CASCADE;
DROP TABLE IF EXISTS organizations       CASCADE;
DROP TABLE IF EXISTS enrollments         CASCADE;
DROP TABLE IF EXISTS course_lessons      CASCADE;
DROP TABLE IF EXISTS lessons             CASCADE;
DROP TABLE IF EXISTS courses             CASCADE;
DROP TABLE IF EXISTS users               CASCADE;

-- Users -----------------------------------------------------------------------
CREATE TABLE users (
  id          SERIAL PRIMARY KEY,
  name        TEXT        NOT NULL,
  username    TEXT        UNIQUE NOT NULL,
  email       TEXT        UNIQUE NOT NULL,
  password    TEXT        NOT NULL,                  -- bcrypt hash
  role        TEXT        NOT NULL DEFAULT 'student'
                CHECK (role IN ('student', 'teacher', 'admin')),
  school      TEXT,
  profile_img TEXT,
  user_type   VARCHAR(20) NOT NULL DEFAULT 'independent',
                -- 'independent' | 'organizational'
  created_at  TIMESTAMP   NOT NULL DEFAULT NOW(),
  has_taken_diagnostic BOOLEAN NOT NULL DEFAULT 'false'
);

CREATE INDEX idx_users_email    ON users (email);
CREATE INDEX idx_users_username ON users (username);
CREATE INDEX idx_users_role     ON users (role);

-- Courses ---------------------------------------------------------------------
CREATE TABLE courses (
  id           SERIAL PRIMARY KEY,
  title        TEXT        NOT NULL,
  description  TEXT,
  image_url    TEXT,
  author       TEXT,
  hours        INTEGER,
  level        VARCHAR(20) NOT NULL DEFAULT 'basico'
                 CHECK (level IN ('basico', 'intermedio', 'avanzado')),
  category     VARCHAR(50),                           -- 'biodiversidad', 'clima', etc.
  is_published BOOLEAN     NOT NULL DEFAULT false,    -- draft workflow
  updated_at   TIMESTAMP   NOT NULL DEFAULT NOW(),
  created_at   TIMESTAMP   NOT NULL DEFAULT NOW(),
  created_by INTEGER REFERENCES users(id)
);

CREATE INDEX idx_courses_published ON courses (is_published);
CREATE INDEX idx_courses_category  ON courses (category);

-- Lessons ---------------------------------------------------------------------
-- lesson_content JSONB shapes by category:
--
-- 'lecture':
--   { "title": "...", "rawContent": [
--       { "type": "paragraph", "text": "..." },
--       { "type": "heading",   "text": "..." },
--       { "type": "list",      "items": ["...", "..."] },
--       { "type": "callout",   "text": "..." }
--     ]
--   }
--
-- 'video':
--   { "title": "...", "rawContent": "https://www.youtube.com/embed/VIDEO_ID" }
--
-- 'quiz':
--   { "title": "...", "rawContent": [
--       {
--         "statement": "¿Pregunta?",
--         "options": [
--           { "answer": "Opción A", "isCorrect": false },
--           { "answer": "Opción B", "isCorrect": true  }
--         ]
--       }
--     ]
--   }

CREATE TABLE lessons (
  id             SERIAL PRIMARY KEY,
  category       VARCHAR(50) NOT NULL
                   CHECK (category IN ('lecture', 'video', 'quiz', 'resource', 'interactive')),
  lesson_content JSONB       NOT NULL,
  created_at     TIMESTAMP   NOT NULL DEFAULT NOW(),
  created_by INTEGER REFERENCES users(id)
);

-- Many-to-many: courses ↔ lessons (lessons are reusable across courses)
CREATE TABLE course_lessons (
  course_id     INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  lesson_id     INTEGER NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  numeric_order INTEGER NOT NULL,
  PRIMARY KEY (course_id, lesson_id),
  UNIQUE (course_id, numeric_order)
);

CREATE INDEX idx_course_lessons_course ON course_lessons (course_id);

-- Enrollments -----------------------------------------------------------------
CREATE TABLE enrollments (
  id              SERIAL PRIMARY KEY,
  user_id         INTEGER     NOT NULL REFERENCES users(id)   ON DELETE CASCADE,
  course_id       INTEGER     NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  progress        INTEGER     NOT NULL DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
  completed       BOOLEAN     NOT NULL DEFAULT false,
  enrolled_at     TIMESTAMP   NOT NULL DEFAULT NOW(),
  enrollment_type VARCHAR(20) NOT NULL DEFAULT 'self',
                   -- 'self' = self-enrolled | 'assigned' = admin-assigned
  UNIQUE (user_id, course_id)
);

CREATE INDEX idx_enrollments_user   ON enrollments (user_id);
CREATE INDEX idx_enrollments_course ON enrollments (course_id);

-- Per-lesson completion tracking (idempotent via UNIQUE) ----------------------
CREATE TABLE lesson_completions (
  id           SERIAL PRIMARY KEY,
  user_id      INTEGER   NOT NULL REFERENCES users(id)   ON DELETE CASCADE,
  lesson_id    INTEGER   NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  course_id    INTEGER   NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  completed_at TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, lesson_id, course_id)
);

CREATE INDEX idx_lesson_completions_user_course
  ON lesson_completions (user_id, course_id);

-- Organizations ---------------------------------------------------------------
CREATE TABLE organizations (
  id         SERIAL PRIMARY KEY,
  name       TEXT        NOT NULL,
  address    TEXT,
  code       VARCHAR(20) UNIQUE NOT NULL,   -- uppercase join code
  admin_id   INTEGER     NOT NULL REFERENCES users(id),
  logo_url   TEXT,
  created_at TIMESTAMP   NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_organizations_code     ON organizations (code);
CREATE INDEX idx_organizations_admin_id ON organizations (admin_id);

-- Organization membership -----------------------------------------------------
CREATE TABLE organization_members (
  user_id         INTEGER     NOT NULL REFERENCES users(id)           ON DELETE CASCADE,
  organization_id INTEGER     NOT NULL REFERENCES organizations(id)   ON DELETE CASCADE,
  role            VARCHAR(20) NOT NULL DEFAULT 'student',
                   -- 'admin' | 'teacher' | 'student'
  joined_at       TIMESTAMP   NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, organization_id)
);

CREATE INDEX idx_org_members_org ON organization_members (organization_id);

-- Groups ----------------------------------------------------------------------
CREATE TABLE groups (
  id              SERIAL PRIMARY KEY,
  name            TEXT      NOT NULL,
  organization_id INTEGER   NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  created_by      INTEGER   REFERENCES users(id),
  created_at      TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_groups_org ON groups (organization_id);

-- Group members ---------------------------------------------------------------
CREATE TABLE group_members (
  group_id INTEGER NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  user_id  INTEGER NOT NULL REFERENCES users(id)  ON DELETE CASCADE,
  PRIMARY KEY (group_id, user_id)
);

CREATE INDEX idx_group_members_group ON group_members (group_id);
CREATE INDEX idx_group_members_user  ON group_members (user_id);

-- Group courses ---------------------------------------------------------------
CREATE TABLE group_courses (
  group_id    INTEGER   NOT NULL REFERENCES groups(id)  ON DELETE CASCADE,
  course_id   INTEGER   NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  assigned_at TIMESTAMP NOT NULL DEFAULT NOW(),
  PRIMARY KEY (group_id, course_id)
);

-- Banco de preguntas del diagnóstico
CREATE TABLE diagnostic_questions (
  id         SERIAL PRIMARY KEY,
  statement  TEXT        NOT NULL,
  options    JSONB       NOT NULL,   -- [{ "answer": "...", "isCorrect": bool }]
  category   VARCHAR(50) NOT NULL,  -- 'biodiversidad', 'clima', 'energia'...
  created_at TIMESTAMP   NOT NULL DEFAULT NOW()
);

-- Group Invitations --------------------------------------------------------------

CREATE TABLE group_invitations (
  id SERIAL PRIMARY KEY,
  group_id INTEGER NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  invited_by INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  invitee_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'cancelled')),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE(group_id, invitee_id) -- sin duplicados por grupo
);

-- Una fila por pregunta respondida, por alumno
CREATE TABLE diagnostic_results (
  id              SERIAL PRIMARY KEY,
  user_id         INTEGER   NOT NULL REFERENCES users(id)   ON DELETE CASCADE,
  question_id     INTEGER   NOT NULL REFERENCES diagnostic_questions(id),
  is_correct      BOOLEAN   NOT NULL,
  taken_at        TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, question_id)   -- cada alumno responde cada pregunta solo una vez
);

-- CONSTRAINTS ---------------------------------------------------------------------------------

ALTER TABLE course_lessons
ADD CONSTRAINT fk_course_lessons_lesson
FOREIGN KEY (lesson_id)
REFERENCES lessons(id)
ON DELETE CASCADE;

ALTER TABLE lesson_completions
ADD CONSTRAINT fk_lesson_completions_lesson
FOREIGN KEY (lesson_id)
REFERENCES lessons(id)
ON DELETE CASCADE;

-- ─── 3. SEED DATA ────────────────────────────────────────────────────────────
-- All INSERTs use ON CONFLICT … DO NOTHING so they are safe to re-run.
-- Run AFTER the CREATE block.

-- ─── Users ───────────────────────────────────────────────────────────────────

-- Sebastian Alejandro Quintero Garza — student / project owner
-- password: Test@1234
INSERT INTO users (name, username, email, password, role, school, user_type)
VALUES (
  'Sebastian Alejandro Quintero Garza',
  'SebastianQ',
  'sebastianqg113@gmail.com',
  '$2b$10$KcT5HSs8CE3FEpE1fIVIve1yNZ2/t839ab3QxEKw0H9up1SZOsRXG',
  'student',
  'CBTIS 271',
  'organizational'
) ON CONFLICT (email) DO NOTHING;

-- Admin — password: Test@1234
INSERT INTO users (name, username, email, password, role, school, user_type)
VALUES (
  'Lucía Ramírez Torres',
  'LuciaAdmin',
  'lucia.ramirez@cbtis271.edu.mx',
  '$2b$10$Zjq1QyBbR9FNklTIzrwHlOCl9U3BpuI.4i7EyXpBDqnbWXS3WeCXe',
  'admin',
  'CBTIS 271',
  'organizational'
) ON CONFLICT (email) DO NOTHING;

-- Teacher — password: Test@1234
INSERT INTO users (name, username, email, password, role, school, user_type)
VALUES (
  'Profesor Martín Herrera Vega',
  'ProfeMartin',
  'martin.herrera@cbtis271.edu.mx',
  '$2b$10$nX3kPb8eYpLqZ7CJF2sGuuRl4oqSTxwUyHB0Fl.BVPF2GCrJLWvhi',
  'teacher',
  'CBTIS 271',
  'organizational'
) ON CONFLICT (email) DO NOTHING;

INSERT INTO users (name, username, email, password, role, school, user_type)
VALUES (
  'Profesora Valeria Soto Campos',
  'ProfeValeria',
  'valeria.soto@cbtis271.edu.mx',
  '$2b$10$nX3kPb8eYpLqZ7CJF2sGuuRl4oqSTxwUyHB0Fl.BVPF2GCrJLWvhi',
  'teacher',
  'CBTIS 271',
  'organizational'
) ON CONFLICT (email) DO NOTHING;

-- Students — password: Student@1234 (all share same hash for seed simplicity)
INSERT INTO users (name, username, email, password, role, school, user_type) VALUES
  ('Carlos Eduardo Mendoza Ruiz',   'CarlosMR',    'carlos.mendoza@alumno.cbtis271.edu.mx',   '$2b$10$feLN4m3aoXpxt8HmOcJEAuVgsWmPAWJX4p/9zN.nj6q0iftur5c7q', 'student', 'CBTIS 271', 'organizational'),
  ('Fernanda López Castillo',       'FerLopez',    'fernanda.lopez@alumno.cbtis271.edu.mx',   '$2b$10$feLN4m3aoXpxt8HmOcJEAuVgsWmPAWJX4p/9zN.nj6q0iftur5c7q', 'student', 'CBTIS 271', 'organizational'),
  ('Emiliano Torres Alvarado',      'EmiTorres',   'emiliano.torres@alumno.cbtis271.edu.mx',  '$2b$10$feLN4m3aoXpxt8HmOcJEAuVgsWmPAWJX4p/9zN.nj6q0iftur5c7q', 'student', 'CBTIS 271', 'organizational'),
  ('Sofía Martínez Gutiérrez',      'SofiaMtz',    'sofia.martinez@alumno.cbtis271.edu.mx',   '$2b$10$feLN4m3aoXpxt8HmOcJEAuVgsWmPAWJX4p/9zN.nj6q0iftur5c7q', 'student', 'CBTIS 271', 'organizational'),
  ('Alejandro Vargas Sánchez',      'AlejVargas',  'alejandro.vargas@alumno.cbtis271.edu.mx', '$2b$10$feLN4m3aoXpxt8HmOcJEAuVgsWmPAWJX4p/9zN.nj6q0iftur5c7q', 'student', 'CBTIS 271', 'organizational'),
  ('Daniela Cruz Morales',          'DaniCruz',    'daniela.cruz@alumno.cbtis271.edu.mx',     '$2b$10$feLN4m3aoXpxt8HmOcJEAuVgsWmPAWJX4p/9zN.nj6q0iftur5c7q', 'student', 'CBTIS 271', 'organizational'),
  ('Rodrigo Jiménez Flores',        'RodriJF',     'rodrigo.jimenez@alumno.cbtis271.edu.mx',  '$2b$10$feLN4m3aoXpxt8HmOcJEAuVgsWmPAWJX4p/9zN.nj6q0iftur5c7q', 'student', 'CBTIS 271', 'organizational'),
  ('Valentina Reyes Domínguez',     'ValeReyes',   'valentina.reyes@alumno.cbtis271.edu.mx',  '$2b$10$feLN4m3aoXpxt8HmOcJEAuVgsWmPAWJX4p/9zN.nj6q0iftur5c7q', 'student', 'CBTIS 271', 'organizational'),
  ('Diego Hernández Moreno',        'DiegoHM',     'diego.hernandez@alumno.cbtis271.edu.mx',  '$2b$10$feLN4m3aoXpxt8HmOcJEAuVgsWmPAWJX4p/9zN.nj6q0iftur5c7q', 'student', 'CBTIS 271', 'organizational'),
  ('Isabella Guerrero Pacheco',     'IsabellaGP',  'isabella.guerrero@alumno.cbtis271.edu.mx','$2b$10$feLN4m3aoXpxt8HmOcJEAuVgsWmPAWJX4p/9zN.nj6q0iftur5c7q', 'student', 'CBTIS 271', 'organizational'),
  ('Mateo Ramos Espinoza',          'MateoRE',     'mateo.ramos@alumno.cbtis271.edu.mx',      '$2b$10$feLN4m3aoXpxt8HmOcJEAuVgsWmPAWJX4p/9zN.nj6q0iftur5c7q', 'student', 'CBTIS 271', 'organizational'),
  ('Camila Núñez Ibarra',           'CamNunez',    'camila.nunez@alumno.cbtis271.edu.mx',     '$2b$10$feLN4m3aoXpxt8HmOcJEAuVgsWmPAWJX4p/9zN.nj6q0iftur5c7q', 'student', 'CBTIS 271', 'organizational'),
  -- Independent students (self-enrolled via catalog)
  ('Ana Sofía Delgado Ríos',        'AnaSDelgado', 'ana.delgado@gmail.com',                   '$2b$10$feLN4m3aoXpxt8HmOcJEAuVgsWmPAWJX4p/9zN.nj6q0iftur5c7q', 'student', 'Preparatoria Federal', 'independent'),
  ('Tomás Villanueva Contreras',    'TomasVC',     'tomas.villanueva@gmail.com',               '$2b$10$feLN4m3aoXpxt8HmOcJEAuVgsWmPAWJX4p/9zN.nj6q0iftur5c7q', 'student', 'CECYTE Tamaulipas',    'independent')
ON CONFLICT (email) DO NOTHING;


-- ─── Courses ─────────────────────────────────────────────────────────────────

INSERT INTO courses (title, description, image_url, author, hours, level, category, is_published) VALUES
(
  'Ecosistemas y Biodiversidad',
  'Explora los diferentes ecosistemas del planeta, comprende qué es la biodiversidad y por qué su conservación es urgente. Aprenderás sobre las redes tróficas, las especies indicadoras y las estrategias de protección que México y el mundo están implementando.',
  'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&q=80',
  'Dra. Elena Castillo Vega',
  12,
  'basico',
  'biodiversidad',
  true
),
(
  'Cambio Climático: Causas, Efectos y Soluciones',
  'Entiende la ciencia detrás del cambio climático: efecto invernadero, gases de efecto invernadero, retroalimentaciones climáticas y los escenarios del IPCC. Analiza los impactos locales en México y las soluciones tecnológicas y políticas disponibles.',
  'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&q=80',
  'Dr. Arturo Mendoza Reyes',
  16,
  'intermedio',
  'clima',
  true
),
(
  'Energías Renovables y Transición Energética',
  'Descubre cómo la energía solar, eólica, hidroeléctrica y geotérmica están transformando el sistema energético global. Analiza costos, barreras y oportunidades de la transición energética en México.',
  'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800&q=80',
  'Ing. Roberto Sandoval Ríos',
  18,
  'intermedio',
  'energia',
  true
),
(
  'Residuos Sólidos y Economía Circular',
  'Aprende el ciclo de vida de los productos, los problemas de la contaminación por residuos plásticos y electrónicos, y cómo la economía circular propone rediseñar los sistemas productivos para eliminar el desperdicio.',
  'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=800&q=80',
  'Mtra. Patricia Fuentes Lara',
  10,
  'basico',
  'residuos',
  true
),
(
  'Agua: El Recurso Más Valioso',
  'Estudia el ciclo hidrológico, la distribución del agua dulce en México y el mundo, las causas de la escasez hídrica y las estrategias de gestión sustentable del agua a nivel comunitario e industrial.',
  'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=800&q=80',
  'Dr. Jorge Peña Alcántara',
  14,
  'basico',
  'agua',
  true
),
(
  'Contaminación Atmosférica y Salud',
  'Curso avanzado sobre los contaminantes criterio, su origen, dispersión y efectos en la salud humana y los ecosistemas. Incluye análisis de datos de calidad del aire de Ciudad Victoria y estrategias de mitigación.',
  'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=800&q=80',
  'Dra. Carmen Rosas Linares',
  20,
  'avanzado',
  'contaminacion',
  false   -- draft, not published yet
);


-- ─── Lessons ─────────────────────────────────────────────────────────────────
-- Course 1: Ecosistemas y Biodiversidad (6 lessons)

INSERT INTO lessons (category, lesson_content) VALUES

-- Lesson 1-1: Lecture — ¿Qué es un ecosistema?
('lecture', '{
  "title": "¿Qué es un ecosistema?",
  "rawContent": [
    { "type": "paragraph", "text": "Un ecosistema es el sistema formado por un conjunto de organismos vivos (biocenosis) y el medio físico donde se relacionan (biotopo). El término fue acuñado por el ecólogo Arthur Tansley en 1935 y hoy es el concepto central de la ecología moderna." },
    { "type": "heading",   "text": "Componentes de un ecosistema" },
    { "type": "paragraph", "text": "Todo ecosistema tiene dos grandes tipos de componentes: bióticos (seres vivos: plantas, animales, hongos, bacterias) y abióticos (factores físicos: luz solar, temperatura, agua, suelo, minerales y gases atmosféricos)." },
    { "type": "list",      "items": ["Productores: organismos fotosintéticos que convierten energía solar en materia orgánica (plantas, algas, cianobacterias).", "Consumidores: animales que se alimentan de productores (herbívoros) o de otros consumidores (carnívoros, omnívoros).", "Descomponedores: hongos y bacterias que desintegran la materia orgánica muerta y reciclan nutrientes al suelo.", "Detritívoros: organismos como las lombrices y milpiés que fragmentan la materia en descomposición."] },
    { "type": "heading",   "text": "Flujo de energía y ciclos de materia" },
    { "type": "paragraph", "text": "La energía fluye en una sola dirección: del Sol → productores → consumidores → descomponedores. En cada nivel trófico se pierde entre el 80 y 90% de la energía en forma de calor (Ley del 10%). La materia, en cambio, se recicla: los nutrientes como el carbono, el nitrógeno y el fósforo circulan continuamente entre los seres vivos y el ambiente." },
    { "type": "callout",   "text": "México es uno de los 12 países megadiversos del mundo. Alberga entre el 10 y 12% de las especies conocidas del planeta en apenas el 1.5% de la superficie terrestre. Esta riqueza se debe a su posición geográfica entre dos zonas biogeográficas y a su enorme variedad de ecosistemas." }
  ]
}'),

-- Lesson 1-2: Video — Ecosistemas del planeta
('video', '{
  "title": "Documental: Los ecosistemas del planeta",
  "rawContent": "https://www.youtube.com/embed/GK_vRtHJZu4"
}'),

-- Lesson 1-3: Lecture — Biodiversidad y su importancia
('lecture', '{
  "title": "Biodiversidad: qué es y por qué importa",
  "rawContent": [
    { "type": "paragraph", "text": "La biodiversidad (o diversidad biológica) se define como la variedad de vida en la Tierra a todos sus niveles: genes, especies y ecosistemas. Es el resultado de 3.8 mil millones de años de evolución." },
    { "type": "heading",   "text": "Tres niveles de biodiversidad" },
    { "type": "list",      "items": ["Diversidad genética: variación en el material genético dentro de una misma especie. Cuanta más diversidad genética, más capacidad de adaptación.", "Diversidad de especies: número total de especies en un área determinada (riqueza específica). México tiene más de 200,000 especies descritas.", "Diversidad de ecosistemas: variedad de hábitats, comunidades y procesos ecológicos en una región."] },
    { "type": "heading",   "text": "Servicios ecosistémicos" },
    { "type": "paragraph", "text": "La biodiversidad provee servicios que sustentan la vida humana: regulación del clima, purificación del agua, polinización de cultivos, control natural de plagas, formación de suelos fértiles y recursos medicinales. Se estima que el valor económico de los servicios ecosistémicos globales supera los 125 billones de dólares anuales." },
    { "type": "callout",   "text": "La tasa actual de extinción de especies es entre 100 y 1,000 veces mayor que la tasa de extinción natural de fondo. Los científicos denominan este fenómeno la Sexta Extinción Masiva, la primera causada directamente por una sola especie: Homo sapiens." }
  ]
}'),

-- Lesson 1-4: Video — Biodiversidad en México
('video', '{
  "title": "Video: Biodiversidad en México — CONABIO",
  "rawContent": "https://www.youtube.com/embed/EWrF9-kpAZQ"
}'),

-- Lesson 1-5: Lecture — Amenazas a la biodiversidad
('lecture', '{
  "title": "Principales amenazas a la biodiversidad global",
  "rawContent": [
    { "type": "paragraph", "text": "El Marco Global de Biodiversidad de Kunming-Montreal (2022) identifica cinco grandes conductores directos de pérdida de biodiversidad, ordenados por impacto:" },
    { "type": "list",      "items": ["1. Cambio de uso de suelo: conversión de bosques, humedales y praderas a tierras agrícolas, urbanas e industriales. Es la principal causa.", "2. Sobreexplotación: pesca excesiva, caza furtiva y extracción no sostenible de plantas y animales.", "3. Cambio climático: desplazamiento de rangos de distribución, blanqueamiento de corales, alteración de ciclos estacionales.", "4. Contaminación: plaguicidas, plásticos, metales pesados, fertilizantes nitrogenados (hipoxia en zonas costeras).", "5. Especies invasoras: introducción de especies exóticas que desplazan a las nativas. México tiene más de 1,000 especies invasoras registradas."] },
    { "type": "heading",   "text": "Estrategias de conservación" },
    { "type": "paragraph", "text": "Las estrategias incluyen la conservación in situ (Áreas Naturales Protegidas, corredores biológicos) y ex situ (bancos de germoplasma, criaderos, zoológicos). En México, la CONANP administra 182 ANPs que cubren el 12.9% del territorio nacional." },
    { "type": "callout",   "text": "El Convenio sobre Diversidad Biológica (CDB), firmado en la Cumbre de la Tierra de Río 1992, es el tratado internacional más importante en materia de biodiversidad. México lo ratificó ese mismo año." }
  ]
}'),

-- Lesson 1-6: Quiz — Evaluación final
('quiz', '{
  "title": "Evaluación: Ecosistemas y Biodiversidad",
  "rawContent": [
    {
      "statement": "¿Cuál es el principal conductor de pérdida de biodiversidad según el Marco Global de Kunming-Montreal 2022?",
      "options": [
        { "answer": "Cambio climático",                     "isCorrect": false },
        { "answer": "Cambio de uso de suelo",               "isCorrect": true  },
        { "answer": "Especies invasoras",                   "isCorrect": false },
        { "answer": "Contaminación por plásticos",          "isCorrect": false }
      ]
    },
    {
      "statement": "¿Qué porcentaje de la energía se transfiere de un nivel trófico al siguiente según la Ley del 10%?",
      "options": [
        { "answer": "10%",  "isCorrect": true  },
        { "answer": "50%",  "isCorrect": false },
        { "answer": "25%",  "isCorrect": false },
        { "answer": "90%",  "isCorrect": false }
      ]
    },
    {
      "statement": "¿Cómo se llama la variación en el material genético dentro de una misma especie?",
      "options": [
        { "answer": "Diversidad de ecosistemas", "isCorrect": false },
        { "answer": "Diversidad de especies",    "isCorrect": false },
        { "answer": "Diversidad genética",       "isCorrect": true  },
        { "answer": "Endemismo",                 "isCorrect": false }
      ]
    },
    {
      "statement": "¿En qué año acuñó Arthur Tansley el término 'ecosistema'?",
      "options": [
        { "answer": "1905", "isCorrect": false },
        { "answer": "1935", "isCorrect": true  },
        { "answer": "1960", "isCorrect": false },
        { "answer": "1972", "isCorrect": false }
      ]
    },
    {
      "statement": "¿Qué porcentaje de la superficie terrestre de México está protegida por Áreas Naturales Protegidas?",
      "options": [
        { "answer": "5.2%",  "isCorrect": false },
        { "answer": "12.9%", "isCorrect": true  },
        { "answer": "22%",   "isCorrect": false },
        { "answer": "30%",   "isCorrect": false }
      ]
    }
  ]
}');

-- Wire course 1 lessons (IDs 1-6)
INSERT INTO course_lessons (course_id, lesson_id, numeric_order) VALUES
  (1, 1, 1),
  (1, 2, 2),
  (1, 3, 3),
  (1, 4, 4),
  (1, 5, 5),
  (1, 6, 6)
ON CONFLICT DO NOTHING;


-- ─── Course 2: Cambio Climático (6 lessons) ──────────────────────────────────

INSERT INTO lessons (category, lesson_content) VALUES

-- Lesson 2-1
('lecture', '{
  "title": "El efecto invernadero y los gases GEI",
  "rawContent": [
    { "type": "paragraph", "text": "El efecto invernadero es un proceso natural y necesario para la vida: ciertos gases en la atmósfera retienen parte de la radiación infrarroja emitida por la superficie terrestre, manteniendo la temperatura promedio en +15°C. Sin él, la temperatura sería de -18°C y la Tierra sería inhabitable." },
    { "type": "heading",   "text": "Los principales gases de efecto invernadero" },
    { "type": "list",      "items": ["CO₂ (dióxido de carbono): combustión de fósiles, deforestación. Vida media de hasta 200 años en la atmósfera.", "CH₄ (metano): ganadería, arrozales, rellenos sanitarios, extracción de gas natural. 28 veces más potente que el CO₂ en 100 años.", "N₂O (óxido nitroso): fertilizantes nitrogenados, quema de biomasa. 273 veces más potente que el CO₂.", "HFCs, PFCs, SF₆: gases industriales con potencial de calentamiento miles de veces mayor que el CO₂, aunque en menores concentraciones.", "Vapor de agua: el GEI más abundante; funciona como retroalimentación positiva, amplificando el calentamiento inicial."] },
    { "type": "callout",   "text": "En mayo de 2023 la concentración de CO₂ en la atmósfera alcanzó 424 ppm (partes por millón), el nivel más alto en 3 millones de años. En la era preindustrial (1750) era de 280 ppm." }
  ]
}'),

-- Lesson 2-2
('video', '{
  "title": "Video: Cómo funciona el efecto invernadero",
  "rawContent": "https://www.youtube.com/embed/oHvLlS_Sc54"
}'),

-- Lesson 2-3
('lecture', '{
  "title": "Impactos del cambio climático en México y Tamaulipas",
  "rawContent": [
    { "type": "paragraph", "text": "México es altamente vulnerable al cambio climático por su geografía, extensión costera, dependencia de la agricultura de temporal y la concentración de población en zonas de riesgo. El INECC proyecta que el país experimentará entre +1.5°C y +4°C para finales del siglo XXI bajo distintos escenarios de emisiones." },
    { "type": "heading",   "text": "Impactos regionales en Tamaulipas" },
    { "type": "list",      "items": ["Incremento en la intensidad de huracanes en el Golfo de México, afectando la zona costera tamaulipeca.", "Reducción de precipitaciones en el norte árido y semiárido, agravando la escasez hídrica en el río San Fernando y la cuenca del Conchos.", "Aumento de temperaturas extremas: oleadas de calor más frecuentes e intensas en Ciudad Victoria (ya se registran máximas de 45°C).", "Pérdida de cobertura forestal en la Sierra Madre Oriental, hábitat de especies endémicas.", "Impacto en la agricultura de sorgo y maíz, los cultivos principales del estado."] },
    { "type": "callout",   "text": "Tamaulipas es el segundo estado con mayor extensión de manglar en México. Los manglares son sumideros de carbono (almacenan hasta 4 veces más carbono que los bosques tropicales) y la primera línea de defensa costera ante huracanes. Su pérdida es doblemente crítica." }
  ]
}'),

-- Lesson 2-4
('video', '{
  "title": "Video: Consecuencias del cambio climático en América Latina",
  "rawContent": "https://www.youtube.com/embed/zORv8wwiadQ"
}'),

-- Lesson 2-5
('lecture', '{
  "title": "El Acuerdo de París y las NDC de México",
  "rawContent": [
    { "type": "paragraph", "text": "El Acuerdo de París (2015) es el tratado climático internacional vigente. Su objetivo central es limitar el aumento de la temperatura global a bien por debajo de 2°C respecto a los niveles preindustriales, y proseguir los esfuerzos para limitarlo a 1.5°C." },
    { "type": "heading",   "text": "Contribuciones Determinadas a Nivel Nacional (NDC)" },
    { "type": "paragraph", "text": "Cada país debe presentar sus NDC: planes de reducción de emisiones y adaptación. La NDC actualizada de México (2022) establece una reducción incondicional del 35% de emisiones de GEI al 2030 respecto al escenario tendencial, y hasta un 40% condicional a financiamiento internacional." },
    { "type": "list",      "items": ["Sector energía: transición hacia fuentes limpias al 35% de la generación para 2024 (meta pendiente).", "Sector forestal: cero deforestación neta para 2030 mediante programas de restauración.", "Sector transporte: electromovilidad y normas de eficiencia para vehículos nuevos.", "Sector residuos: captura de metano en rellenos sanitarios."] },
    { "type": "callout",   "text": "México emite el 1.4% de las emisiones globales de GEI, pero es el 12° mayor emisor del mundo. Su posición geográfica, biodiversidad y vulnerabilidad climática le dan un rol estratégico en las negociaciones internacionales." }
  ]
}'),

-- Lesson 2-6: Quiz
('quiz', '{
  "title": "Evaluación: Cambio Climático",
  "rawContent": [
    {
      "statement": "¿Cuánto más potente que el CO₂ es el metano (CH₄) como gas de efecto invernadero en un horizonte de 100 años?",
      "options": [
        { "answer": "7 veces",  "isCorrect": false },
        { "answer": "28 veces", "isCorrect": true  },
        { "answer": "80 veces", "isCorrect": false },
        { "answer": "273 veces","isCorrect": false }
      ]
    },
    {
      "statement": "¿Cuál era la concentración preindustrial de CO₂ en la atmósfera (alrededor de 1750)?",
      "options": [
        { "answer": "180 ppm", "isCorrect": false },
        { "answer": "280 ppm", "isCorrect": true  },
        { "answer": "350 ppm", "isCorrect": false },
        { "answer": "424 ppm", "isCorrect": false }
      ]
    },
    {
      "statement": "¿Cuál es la meta de temperatura del Acuerdo de París?",
      "options": [
        { "answer": "Limitar el aumento a 3°C respecto a niveles preindustriales",       "isCorrect": false },
        { "answer": "Limitar el aumento a bien por debajo de 2°C, esforzándose por 1.5°C","isCorrect": true  },
        { "answer": "Reducir la temperatura actual en 1°C",                               "isCorrect": false },
        { "answer": "Mantener el aumento entre 2°C y 4°C",                               "isCorrect": false }
      ]
    },
    {
      "statement": "¿Qué característica hace especialmente valioso al manglar tamaulipeco ante el cambio climático?",
      "options": [
        { "answer": "Genera el 50% del oxígeno de la región",                               "isCorrect": false },
        { "answer": "Es hábitat exclusivo del jaguar",                                       "isCorrect": false },
        { "answer": "Almacena hasta 4 veces más carbono que los bosques tropicales y protege la costa de huracanes", "isCorrect": true },
        { "answer": "Purifica el agua del río San Fernando",                                 "isCorrect": false }
      ]
    }
  ]
}');

-- Wire course 2 lessons (IDs 7-12)
INSERT INTO course_lessons (course_id, lesson_id, numeric_order) VALUES
  (2, 7,  1),
  (2, 8,  2),
  (2, 9,  3),
  (2, 10, 4),
  (2, 11, 5),
  (2, 12, 6)
ON CONFLICT DO NOTHING;


-- ─── Course 3: Energías Renovables (5 lessons) ───────────────────────────────

INSERT INTO lessons (category, lesson_content) VALUES

-- Lesson 3-1
('lecture', '{
  "title": "Panorama energético mundial y la urgencia de la transición",
  "rawContent": [
    { "type": "paragraph", "text": "El sistema energético global sigue dominado por los combustibles fósiles (carbón, petróleo y gas natural), que aportan el 80% de la energía primaria mundial y son responsables del 73% de las emisiones globales de GEI. La transición energética es la transformación estructural de este sistema hacia fuentes limpias, eficientes y descarbonizadas." },
    { "type": "heading",   "text": "Estado actual de las renovables" },
    { "type": "paragraph", "text": "En 2023, las energías renovables superaron el 30% de la generación eléctrica global por primera vez, lideradas por la hidroeléctrica, la eólica y la solar fotovoltaica. La capacidad solar instalada se duplicó entre 2020 y 2023, impulsada por la caída del 90% en el costo de los paneles solares en la última década." },
    { "type": "list",      "items": ["Solar fotovoltaica: tecnología más barata de generación eléctrica en la historia humana (LCOE < $0.03 USD/kWh en zonas óptimas).", "Eólica terrestre y marina: segundo costo más bajo; la eólica marina está creciendo explosivamente.", "Hidroeléctrica: mayor fuente renovable del mundo pero con impactos ecosistémicos significativos.", "Geotérmica: estable, con bajo impacto visual; México es el 5° productor mundial.", "Biomasa y biogás: flexibles para la red pero con cuidados en la cadena de abastecimiento."] },
    { "type": "callout",   "text": "México tiene uno de los recursos solares más ricos del planeta: el norte del país recibe más de 5.5 kWh/m²/día en promedio anual, comparable con el Sahara. El Estado de Tamaulipas también tiene alto potencial eólico en la costa del Golfo y la Sierra Madre Oriental." }
  ]
}'),

-- Lesson 3-2
('video', '{
  "title": "Video: ¿Cómo funciona un panel solar?",
  "rawContent": "https://www.youtube.com/embed/xKxrkht7CpY"
}'),

-- Lesson 3-3
('lecture', '{
  "title": "Energía solar fotovoltaica: principios y aplicaciones",
  "rawContent": [
    { "type": "paragraph", "text": "La energía solar fotovoltaica convierte la luz solar directamente en electricidad mediante el efecto fotoeléctrico. Una celda fotovoltaica típica de silicio genera entre 0.5 y 0.6 V; varias celdas forman un módulo (panel), y varios módulos forman un arreglo (sistema)." },
    { "type": "heading",   "text": "Tipos de instalaciones solares" },
    { "type": "list",      "items": ["Sistemas aislados (off-grid): ideales para comunidades rurales sin acceso a la red. Requieren baterías para almacenamiento.", "Sistemas interconectados (on-grid): conectados a la red eléctrica. El excedente se inyecta y se descuenta de la factura (net metering).", "Sistemas híbridos: combinan red eléctrica y baterías. Aumentan la resiliencia ante cortes.", "Plantas fotovoltaicas a escala: parques solares de decenas o cientos de MW que alimentan directamente la red."] },
    { "type": "callout",   "text": "En México, la Ley de Transición Energética permite a los usuarios residenciales e industriales instalar sistemas fotovoltaicos y vender excedentes a CFE mediante la modalidad de generación distribuida. Un sistema de 3 kWp puede reducir la factura eléctrica entre un 70% y 100% en una vivienda típica." }
  ]
}'),

-- Lesson 3-4
('video', '{
  "title": "Video: El futuro de la energía eólica",
  "rawContent": "https://www.youtube.com/embed/bvuMdlGBBio"
}'),

-- Lesson 3-5: Quiz
('quiz', '{
  "title": "Evaluación: Energías Renovables",
  "rawContent": [
    {
      "statement": "¿Qué porcentaje de la generación eléctrica global representaron las renovables en 2023?",
      "options": [
        { "answer": "Más del 30%", "isCorrect": true  },
        { "answer": "Más del 50%", "isCorrect": false },
        { "answer": "Alrededor del 15%","isCorrect": false },
        { "answer": "Menos del 10%","isCorrect": false }
      ]
    },
    {
      "statement": "¿Qué fenómeno físico aprovechan las celdas fotovoltaicas para generar electricidad?",
      "options": [
        { "answer": "Efecto Joule",         "isCorrect": false },
        { "answer": "Efecto Coriolis",      "isCorrect": false },
        { "answer": "Efecto fotoeléctrico", "isCorrect": true  },
        { "answer": "Efecto Doppler",       "isCorrect": false }
      ]
    },
    {
      "statement": "¿En qué posición se encuentra México como productor de energía geotérmica a nivel mundial?",
      "options": [
        { "answer": "2°", "isCorrect": false },
        { "answer": "5°", "isCorrect": true  },
        { "answer": "10°","isCorrect": false },
        { "answer": "15°","isCorrect": false }
      ]
    }
  ]
}');

-- Wire course 3 lessons (IDs 13-17)
INSERT INTO course_lessons (course_id, lesson_id, numeric_order) VALUES
  (3, 13, 1),
  (3, 14, 2),
  (3, 15, 3),
  (3, 16, 4),
  (3, 17, 5)
ON CONFLICT DO NOTHING;


-- ─── Course 4: Residuos Sólidos (4 lessons) ──────────────────────────────────

INSERT INTO lessons (category, lesson_content) VALUES

-- Lesson 4-1
('lecture', '{
  "title": "El problema global de los residuos sólidos",
  "rawContent": [
    { "type": "paragraph", "text": "El mundo genera aproximadamente 2,100 millones de toneladas de residuos sólidos municipales por año, de los cuales solo el 13.5% es reciclado y el 5.5% compostado. El resto termina en rellenos sanitarios, basureros a cielo abierto, incineradoras o directamente en el ambiente." },
    { "type": "heading",   "text": "Composición típica de los residuos urbanos en México" },
    { "type": "list",      "items": ["Residuos orgánicos: 52% (restos de alimentos, jardín).", "Papel y cartón: 14%.", "Plásticos: 11% — pero generan desproporcionada contaminación visual y ambiental.", "Vidrio: 6%.", "Metales: 3%.", "Otros (textiles, electrónicos, peligrosos): 14%."] },
    { "type": "callout",   "text": "México genera alrededor de 120,000 toneladas de residuos sólidos urbanos por día. Solo el 10% es reciclado formalmente. La mayor parte del reciclaje lo realizan los pepenadores (recolectores informales), un sector de más de 100,000 personas sin protección social ni seguridad laboral." }
  ]
}'),

-- Lesson 4-2
('video', '{
  "title": "Video: Economía circular — De la cuna a la cuna",
  "rawContent": "https://www.youtube.com/embed/zCRKvDyyHmI"
}'),

-- Lesson 4-3
('lecture', '{
  "title": "Economía circular: principios y casos de éxito",
  "rawContent": [
    { "type": "paragraph", "text": "La economía circular (EC) es un modelo económico que busca eliminar los residuos rediseñando los sistemas productivos para que los materiales permanezcan en uso el mayor tiempo posible. Contrasta con la economía lineal tradicional: extraer → fabricar → usar → tirar." },
    { "type": "heading",   "text": "Los tres principios de la Fundación Ellen MacArthur" },
    { "type": "list",      "items": ["1. Eliminar residuos y contaminación desde el diseño: los productos se diseñan para ser reparados, reutilizados o reciclados.", "2. Mantener productos y materiales en uso: reparar, renovar, remanufacturar y compartir antes de reciclar.", "3. Regenerar sistemas naturales: devolver nutrientes biológicos al ecosistema y evitar materiales tóxicos."] },
    { "type": "callout",   "text": "La empresa holandesa Fairphone fabrica teléfonos modulares diseñados para durar 10 años, con piezas intercambiables por el usuario sin herramientas especiales. Es un ejemplo de diseño para la circularidad que ya es económicamente viable." }
  ]
}'),

-- Lesson 4-4: Quiz
('quiz', '{
  "title": "Evaluación: Residuos y Economía Circular",
  "rawContent": [
    {
      "statement": "¿Qué porcentaje de los residuos sólidos municipales globales se recicla actualmente?",
      "options": [
        { "answer": "13.5%", "isCorrect": true  },
        { "answer": "35%",   "isCorrect": false },
        { "answer": "50%",   "isCorrect": false },
        { "answer": "5%",    "isCorrect": false }
      ]
    },
    {
      "statement": "¿Cuál es el residuo más abundante en los residuos urbanos de México?",
      "options": [
        { "answer": "Plásticos",          "isCorrect": false },
        { "answer": "Residuos orgánicos", "isCorrect": true  },
        { "answer": "Papel y cartón",     "isCorrect": false },
        { "answer": "Metales",            "isCorrect": false }
      ]
    },
    {
      "statement": "¿Cuál de las siguientes frases describe mejor la economía circular?",
      "options": [
        { "answer": "Extraer → Fabricar → Usar → Tirar",                                              "isCorrect": false },
        { "answer": "Reducir → Reusar → Reciclar",                                                    "isCorrect": false },
        { "answer": "Rediseñar para eliminar residuos, mantener materiales en uso y regenerar sistemas naturales", "isCorrect": true },
        { "answer": "Compensar emisiones con reforestación",                                           "isCorrect": false }
      ]
    }
  ]
}');

-- Wire course 4 lessons (IDs 18-21)
INSERT INTO course_lessons (course_id, lesson_id, numeric_order) VALUES
  (4, 18, 1),
  (4, 19, 2),
  (4, 20, 3),
  (4, 21, 4)
ON CONFLICT DO NOTHING;


-- ─── Course 5: Agua (4 lessons) ──────────────────────────────────────────────

INSERT INTO lessons (category, lesson_content) VALUES

-- Lesson 5-1
('lecture', '{
  "title": "El ciclo hidrológico y la distribución del agua dulce",
  "rawContent": [
    { "type": "paragraph", "text": "El agua es el único recurso que no puede ser sustituido por ningún otro para la vida. El 97.5% del agua de la Tierra es salada; del 2.5% restante de agua dulce, el 68.7% está inmovilizado en glaciares y casquetes polares, el 30.1% en acuíferos subterráneos, y apenas el 0.3% fluye en ríos y lagos accesibles para el consumo humano directo." },
    { "type": "heading",   "text": "El ciclo hidrológico" },
    { "type": "list",      "items": ["Evaporación y transpiración: el sol calienta el agua superficial y las plantas liberan vapor; el 86% de la evaporación ocurre en los océanos.", "Condensación y precipitación: el vapor se eleva, enfría y forma nubes; precipita como lluvia, nieve o granizo.", "Escorrentía e infiltración: el agua fluye por la superficie (ríos, arroyos) o se infiltra al subsuelo recargando acuíferos.", "Almacenamiento: glaciares, lagos, pantanos, acuíferos. El tiempo de residencia varía: días en ríos, miles de años en acuíferos fósiles."] },
    { "type": "callout",   "text": "El acuífero del Valle de Juárez, en Tamaulipas-Coahuila, ha perdido el 40% de su nivel histórico en los últimos 30 años por sobre-extracción agrícola. Una vez un acuífero fósil es agotado, puede tardar siglos en recuperarse." }
  ]
}'),

-- Lesson 5-2
('video', '{
  "title": "Video: La crisis global del agua — DW Documental",
  "rawContent": "https://www.youtube.com/embed/FCBgzQlSCNI"
}'),

-- Lesson 5-3
('lecture', '{
  "title": "Escasez hídrica y gestión sustentable del agua",
  "rawContent": [
    { "type": "paragraph", "text": "La escasez hídrica afecta a más de 2 mil millones de personas en el mundo. El IPCC proyecta que para 2050 entre 3,300 y 5,600 millones de personas vivirán en regiones con estrés hídrico severo al menos un mes al año, agravado por el cambio climático." },
    { "type": "heading",   "text": "Estrategias de gestión sustentable" },
    { "type": "list",      "items": ["Eficiencia en riego: México destina el 75% del agua extraída al sector agrícola. La irrigación por goteo puede reducir el consumo hasta un 50% respecto al riego por inundación.", "Cosecha de agua de lluvia: sistemas de captación en techos (rooftop harvesting) para uso doméstico o riego. Ya son obligatorios en nuevas construcciones en la CDMX.", "Reúso de aguas residuales tratadas: para riego de parques, industria o recarga de acuíferos. Israel reúsa el 87% de sus aguas residuales, el porcentaje más alto del mundo.", "Tarifas progresivas: estructuras tarifarias que encarecen el consumo excesivo y subsidian el acceso básico."] },
    { "type": "callout",   "text": "El derecho humano al agua y al saneamiento fue reconocido por la Asamblea General de la ONU en 2010. México lo incorporó en el Artículo 4° constitucional en 2012, garantizando a toda persona el acceso a agua suficiente, salubre, aceptable y asequible para uso personal y doméstico." }
  ]
}'),

-- Lesson 5-4: Quiz
('quiz', '{
  "title": "Evaluación: El Recurso Agua",
  "rawContent": [
    {
      "statement": "¿Qué porcentaje del agua dulce de la Tierra fluye en ríos y lagos accesibles para consumo humano?",
      "options": [
        { "answer": "2.5%",  "isCorrect": false },
        { "answer": "30%",   "isCorrect": false },
        { "answer": "0.3%",  "isCorrect": true  },
        { "answer": "10%",   "isCorrect": false }
      ]
    },
    {
      "statement": "¿Qué sector consume el mayor porcentaje del agua extraída en México?",
      "options": [
        { "answer": "Doméstico",  "isCorrect": false },
        { "answer": "Industrial", "isCorrect": false },
        { "answer": "Agrícola",   "isCorrect": true  },
        { "answer": "Energético", "isCorrect": false }
      ]
    },
    {
      "statement": "¿En qué año la ONU reconoció el derecho humano al agua y al saneamiento?",
      "options": [
        { "answer": "2000", "isCorrect": false },
        { "answer": "2010", "isCorrect": true  },
        { "answer": "2015", "isCorrect": false },
        { "answer": "2020", "isCorrect": false }
      ]
    }
  ]
}');

-- Wire course 5 lessons (IDs 22-25)
INSERT INTO course_lessons (course_id, lesson_id, numeric_order) VALUES
  (5, 22, 1),
  (5, 23, 2),
  (5, 24, 3),
  (5, 25, 4)
ON CONFLICT DO NOTHING;


-- ─── Organization ────────────────────────────────────────────────────────────
-- Admin user id = 2 (Lucía Ramírez Torres)

INSERT INTO organizations (name, address, code, admin_id)
VALUES (
  'CBTIS 271 — Ciudad Victoria',
  'Av. Ingenieros s/n, Ciudad Victoria, Tamaulipas, México',
  'CBTIS271',
  2
) ON CONFLICT (code) DO NOTHING;


-- ─── Organization members ────────────────────────────────────────────────────
-- org_id = 1 | admin=2, teachers=3,4 | students: 1 (Sebastian), 5-16

INSERT INTO organization_members (user_id, organization_id, role) VALUES
  (2,  1, 'admin'),
  (3,  1, 'teacher'),
  (4,  1, 'teacher'),
  (1,  1, 'student'),
  (5,  1, 'student'),
  (6,  1, 'student'),
  (7,  1, 'student'),
  (8,  1, 'student'),
  (9,  1, 'student'),
  (10, 1, 'student'),
  (11, 1, 'student'),
  (12, 1, 'student'),
  (13, 1, 'student'),
  (14, 1, 'student'),
  (16, 1, 'student')
ON CONFLICT DO NOTHING;


-- ─── Groups ──────────────────────────────────────────────────────────────────
-- Teacher Martín (id=3) manages Grupo A y Grupo B
-- Teacher Valeria (id=4) manages Grupo C

INSERT INTO groups (name, organization_id, created_by) VALUES
  ('Grupo A — 4° Semestre', 1, 3),
  ('Grupo B — 6° Semestre', 1, 3),
  ('Grupo C — 2° Semestre', 1, 4)
ON CONFLICT DO NOTHING;


-- ─── Group members ───────────────────────────────────────────────────────────
-- group 1: Sebastian(1), Carlos(5), Fernanda(6), Emiliano(7), Sofía(8)
-- group 2: Alejandro(9), Daniela(10), Rodrigo(11), Valentina(12)
-- group 3: Diego(13), Isabella(14), Mateo(15)... wait, Mateo=15 not in org yet
-- Let's add Mateo(15) and Camila(16) to org first, and use 15 and 16 for group 3

-- (Mateo id=15, Camila id=16 — add to org if not already)
INSERT INTO organization_members (user_id, organization_id, role)
VALUES (15, 1, 'student')
ON CONFLICT DO NOTHING;

INSERT INTO group_members (group_id, user_id) VALUES
  -- Grupo A
  (1, 1),  -- Sebastian
  (1, 5),  -- Carlos
  (1, 6),  -- Fernanda
  (1, 7),  -- Emiliano
  (1, 8),  -- Sofía
  (1, 9),  -- Alejandro
  -- Grupo B
  (2, 10), -- Daniela
  (2, 11), -- Rodrigo
  (2, 12), -- Valentina
  (2, 13), -- Diego
  (2, 14), -- Isabella
  -- Grupo C
  (3, 15), -- Mateo
  (3, 16)  -- Camila
ON CONFLICT DO NOTHING;


-- ─── Group courses ───────────────────────────────────────────────────────────
-- Grupo A → Curso 1 (Ecosistemas) + Curso 2 (Cambio Climático)
-- Grupo B → Curso 2 (Cambio Climático) + Curso 3 (Energías)
-- Grupo C → Curso 4 (Residuos) + Curso 5 (Agua)

INSERT INTO group_courses (group_id, course_id) VALUES
  (1, 1), (1, 2),
  (2, 2), (2, 3),
  (3, 4), (3, 5)
ON CONFLICT DO NOTHING;


-- ─── Enrollments ─────────────────────────────────────────────────────────────
-- Organizational students enrolled via group assignment (enrollment_type = 'assigned')
-- Independent students self-enrolled (enrollment_type = 'self')
-- Progress values simulate a realistic classroom mid-semester state.

INSERT INTO enrollments (user_id, course_id, progress, completed, enrollment_type) VALUES
  -- Sebastian (1) — Grupo A: cursos 1 y 2
  (1, 1, 100, true,  'assigned'),
  (1, 2, 50,  false, 'assigned'),
  -- Carlos (5)
  (5, 1, 83,  false, 'assigned'),
  (5, 2, 33,  false, 'assigned'),
  -- Fernanda (6)
  (6, 1, 100, true,  'assigned'),
  (6, 2, 67,  false, 'assigned'),
  -- Emiliano (7)
  (7, 1, 50,  false, 'assigned'),
  (7, 2, 17,  false, 'assigned'),
  -- Sofía (8)
  (8, 1, 67,  false, 'assigned'),
  (8, 2, 50,  false, 'assigned'),
  -- Alejandro (9)
  (9, 1, 33,  false, 'assigned'),
  (9, 2, 0,   false, 'assigned'),
  -- Daniela (10) — Grupo B: cursos 2 y 3
  (10, 2, 100, true,  'assigned'),
  (10, 3, 60,  false, 'assigned'),
  -- Rodrigo (11)
  (11, 2, 83,  false, 'assigned'),
  (11, 3, 40,  false, 'assigned'),
  -- Valentina (12)
  (12, 2, 67,  false, 'assigned'),
  (12, 3, 80,  false, 'assigned'),
  -- Diego (13)
  (13, 2, 50,  false, 'assigned'),
  (13, 3, 20,  false, 'assigned'),
  -- Isabella (14)
  (14, 2, 17,  false, 'assigned'),
  (14, 3, 0,   false, 'assigned'),
  -- Mateo (15) — Grupo C: cursos 4 y 5
  (15, 4, 75,  false, 'assigned'),
  (15, 5, 50,  false, 'assigned'),
  -- Camila (16)
  (16, 4, 100, true,  'assigned'),
  (16, 5, 75,  false, 'assigned'),
  -- Independent students — self-enrolled
  (17, 1, 100, true,  'self'),    -- Ana Sofía Delgado: completed course 1
  (17, 3, 40,  false, 'self'),    -- and started course 3
  (18, 2, 67,  false, 'self'),    -- Tomás Villanueva: mid-way through course 2
  (18, 5, 25,  false, 'self')
ON CONFLICT (user_id, course_id) DO NOTHING;


-- ─── Lesson completions ──────────────────────────────────────────────────────
-- These must match the progress percentages above.
-- Course 1 has 6 lessons → 17% each (rounded).
-- Course 2 has 6 lessons → 17% each.
-- Course 3 has 5 lessons → 20% each.
-- Course 4 has 4 lessons → 25% each.
-- Course 5 has 4 lessons → 25% each.

INSERT INTO lesson_completions (user_id, lesson_id, course_id) VALUES
  -- ── Sebastian (1) ── Course 1: 100% → all 6 lessons (ids 1-6)
  (1, 1, 1), (1, 2, 1), (1, 3, 1), (1, 4, 1), (1, 5, 1), (1, 6, 1),
  -- Course 2: 50% → lessons 7, 8, 9 (3 of 6)
  (1, 7, 2), (1, 8, 2), (1, 9, 2),

  -- ── Carlos (5) ── Course 1: 83% → 5 of 6
  (5, 1, 1), (5, 2, 1), (5, 3, 1), (5, 4, 1), (5, 5, 1),
  -- Course 2: 33% → 2 of 6
  (5, 7, 2), (5, 8, 2),

  -- ── Fernanda (6) ── Course 1: 100% → all 6
  (6, 1, 1), (6, 2, 1), (6, 3, 1), (6, 4, 1), (6, 5, 1), (6, 6, 1),
  -- Course 2: 67% → 4 of 6
  (6, 7, 2), (6, 8, 2), (6, 9, 2), (6, 10, 2),

  -- ── Emiliano (7) ── Course 1: 50% → 3 of 6
  (7, 1, 1), (7, 2, 1), (7, 3, 1),
  -- Course 2: 17% → 1 of 6
  (7, 7, 2),

  -- ── Sofía (8) ── Course 1: 67% → 4 of 6
  (8, 1, 1), (8, 2, 1), (8, 3, 1), (8, 4, 1),
  -- Course 2: 50% → 3 of 6
  (8, 7, 2), (8, 8, 2), (8, 9, 2),

  -- ── Alejandro (9) ── Course 1: 33% → 2 of 6
  (9, 1, 1), (9, 2, 1),
  -- Course 2: 0% → none

  -- ── Daniela (10) ── Course 2: 100% → all 6
  (10, 7, 2), (10, 8, 2), (10, 9, 2), (10, 10, 2), (10, 11, 2), (10, 12, 2),
  -- Course 3: 60% → 3 of 5 (ids 13-17)
  (10, 13, 3), (10, 14, 3), (10, 15, 3),

  -- ── Rodrigo (11) ── Course 2: 83% → 5 of 6
  (11, 7, 2), (11, 8, 2), (11, 9, 2), (11, 10, 2), (11, 11, 2),
  -- Course 3: 40% → 2 of 5
  (11, 13, 3), (11, 14, 3),

  -- ── Valentina (12) ── Course 2: 67% → 4 of 6
  (12, 7, 2), (12, 8, 2), (12, 9, 2), (12, 10, 2),
  -- Course 3: 80% → 4 of 5
  (12, 13, 3), (12, 14, 3), (12, 15, 3), (12, 16, 3),

  -- ── Diego (13) ── Course 2: 50% → 3 of 6
  (13, 7, 2), (13, 8, 2), (13, 9, 2),
  -- Course 3: 20% → 1 of 5
  (13, 13, 3),

  -- ── Isabella (14) ── Course 2: 17% → 1 of 6
  (14, 7, 2),
  -- Course 3: 0% → none

  -- ── Mateo (15) ── Course 4: 75% → 3 of 4 (ids 18-21)
  (15, 18, 4), (15, 19, 4), (15, 20, 4),
  -- Course 5: 50% → 2 of 4 (ids 22-25)
  (15, 22, 5), (15, 23, 5),

  -- ── Camila (16) ── Course 4: 100% → all 4
  (16, 18, 4), (16, 19, 4), (16, 20, 4), (16, 21, 4),
  -- Course 5: 75% → 3 of 4
  (16, 22, 5), (16, 23, 5), (16, 24, 5),

  -- ── Ana Sofía Delgado (17) ── Course 1: 100% → all 6
  (17, 1, 1), (17, 2, 1), (17, 3, 1), (17, 4, 1), (17, 5, 1), (17, 6, 1),
  -- Course 3: 40% → 2 of 5
  (17, 13, 3), (17, 14, 3),

  -- ── Tomás Villanueva (18) ── Course 2: 67% → 4 of 6
  (18, 7, 2), (18, 8, 2), (18, 9, 2), (18, 10, 2),
  -- Course 5: 25% → 1 of 4
  (18, 22, 5)

ON CONFLICT DO NOTHING;


-- ─── Courses 7-16 (new categories) ──────────────────────────────────────────
-- Each course has 3 lessons: lecture (odd), video, quiz.
-- Lesson IDs continue from 26.

INSERT INTO courses (title, description, image_url, author, hours, level, category, is_published) VALUES
(
  'Océanos: El Gran Regulador del Planeta',
  'Descubre cómo los océanos controlan el clima, sustentan el 50% del oxígeno que respiramos y albergan más del 80% de la vida de la Tierra. Analiza las amenazas actuales: acidificación, plásticos, zonas muertas y blanqueamiento de corales.',
  'https://images.unsplash.com/photo-1518020382113-a7e8fc38eac9?w=800&q=80',
  'Dra. Verónica Ibáñez Salinas',
  14,
  'basico',
  'oceanos',
  true
),
(
  'Suelos: La Piel Viva de la Tierra',
  'El suelo es el recurso más subestimado del planeta. Aprende cómo se forma (tarda 1,000 años en producir 1 cm de tierra fértil), qué organismos lo habitan, por qué la erosión es una crisis silenciosa y qué prácticas lo regeneran.',
  'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=800&q=80',
  'Dr. Felipe Zamora Cortez',
  10,
  'basico',
  'suelos',
  true
),
(
  'Agroecología y Agricultura Sustentable',
  'Explora los principios de la agroecología, los sistemas tradicionales como la milpa mesoamericana, la permacultura y las prácticas que permiten producir alimentos sin destruir los ecosistemas. Una alternativa real a la agricultura industrial.',
  'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=800&q=80',
  'Mtra. Claudia Hernández Bravo',
  16,
  'intermedio',
  'agroecologia',
  true
),
(
  'Sostenibilidad Urbana y Ciudades Verdes',
  'Más del 55% de la humanidad vive en ciudades. Analiza cómo el diseño urbano, la movilidad, la gestión de residuos y los espacios verdes determinan la huella ecológica de una ciudad y qué hace que una ciudad sea realmente sostenible.',
  'https://images.unsplash.com/photo-1517935706615-2717063c2225?w=800&q=80',
  'Arq. Ignacio Rueda Montoya',
  12,
  'intermedio',
  'sostenibilidad_urbana',
  true
),
(
  'Legislación Ambiental en México',
  'Comprende el marco jurídico ambiental mexicano: la LGEEPA, la SEMARNAT, las NOM ambientales, el Artículo 4° constitucional y los tratados internacionales que México ha ratificado. Conoce tus derechos y los mecanismos de denuncia ciudadana.',
  'https://images.unsplash.com/photo-1589994965851-a8f479c573a9?w=800&q=80',
  'Lic. Sandra Morales Pedraza',
  8,
  'intermedio',
  'legislacion_ambiental',
  true
),
(
  'Huella de Carbono y Consumo Responsable',
  'Calcula tu huella de carbono personal, entiende la diferencia entre huella individual y estructural, y aprende estrategias reales de reducción: dieta, transporte, energía y consumo de productos. Más allá del reciclaje.',
  'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&q=80',
  'Ing. Marcos Delgado Ríos',
  6,
  'basico',
  'clima',
  true
),
(
  'Bosques Tropicales y Deforestación',
  'Los bosques tropicales cubren el 7% de la superficie terrestre pero albergan más del 50% de las especies del planeta. Analiza las causas y tasas de deforestación, los servicios ecosistémicos que prestan y los proyectos de restauración más exitosos.',
  'https://images.unsplash.com/photo-1448375240586-882707db888b?w=800&q=80',
  'Dr. Alonso Pedraza Fuentes',
  12,
  'intermedio',
  'biodiversidad',
  true
),
(
  'Contaminación del Agua y Tratamiento',
  'Estudia los principales contaminantes hídricos (nitratos, metales pesados, microplásticos, patógenos), sus fuentes, sus efectos en la salud y los ecosistemas acuáticos, y los sistemas de tratamiento de aguas residuales disponibles.',
  'https://images.unsplash.com/photo-1527489377706-5bf97e608852?w=800&q=80',
  'Dra. Patricia Núñez Garza',
  14,
  'intermedio',
  'agua',
  true
),
(
  'Economía Verde y Negocios Sustentables',
  'Descubre cómo la economía verde busca reconciliar el crecimiento económico con la sostenibilidad ambiental. Casos reales de empresas B, certificaciones, bonos verdes, ecotiquetas y cómo el mercado está respondiendo a la crisis ambiental.',
  'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=800&q=80',
  'Mtra. Laura Vega Sánchez',
  10,
  'avanzado',
  'sostenibilidad_urbana',
  true
),
(
  'Microplásticos: La Contaminación Invisible',
  'Los microplásticos están en el agua que bebemos, el aire que respiramos y la comida que consumimos. Explora qué son, cómo llegan a los ecosistemas, sus efectos en la cadena trófica y las estrategias de reducción desde el diseño.',
  'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=800&q=80',
  'Dr. Ernesto Campos Leal',
  8,
  'avanzado',
  'contaminacion',
  true
)
ON CONFLICT DO NOTHING;


-- ─── Lessons for courses 7-16 ────────────────────────────────────────────────
-- IDs 26-55 (3 lessons × 10 courses)

INSERT INTO lessons (category, lesson_content) VALUES

-- ── Course 7: Océanos (lessons 26-28) ──────────────────────────────────────
('lecture', '{
  "title": "Los océanos: motor del clima y depósito de vida",
  "rawContent": [
    { "type": "paragraph", "text": "Los océanos cubren el 71% de la superficie terrestre y contienen el 96.5% del agua del planeta. Son el principal regulador climático de la Tierra: absorben el 93% del exceso de calor generado por el efecto invernadero antropogénico y capturan alrededor del 25% del CO₂ emitido por los humanos cada año." },
    { "type": "heading", "text": "Biodiversidad marina" },
    { "type": "paragraph", "text": "Los océanos albergan más del 80% de la vida conocida en la Tierra y producen el 50% del oxígeno atmosférico (principalmente a través del fitoplancton). Se estiman entre 700,000 y 1 millón de especies marinas, de las cuales apenas se han descrito el 33%." },
    { "type": "list", "items": ["Zona fótica (0-200 m): recibe luz solar; concentra la mayor parte de la vida y la fotosíntesis marina.", "Zona mesopelágica (200-1,000 m): zona de penumbra; rica en biomasa de peces y crustáceos.", "Zona batipelágica (1,000-4,000 m): oscuridad total; organismos bioluminiscentes adaptados a alta presión.", "Zona abisal (4,000-6,000 m) y hadal (>6,000 m): las fosas oceánicas, el ecosistema más extremo del planeta."] },
    { "type": "heading", "text": "Amenazas principales" },
    { "type": "list", "items": ["Acidificación oceánica: el CO₂ absorbido forma ácido carbónico, reduciendo el pH del océano en 0.1 unidades desde 1850 (un 26% más ácido). Disuelve los caparazones de calcita de moluscos y corales.", "Blanqueamiento de corales: el aumento de temperatura marina causa que los corales expulsen las algas simbióticas (zooxantelas) que les dan color y nutrientes. El Gran Arrecife de Coral australiano perdió el 50% de sus corales entre 2016-2022.", "Zonas muertas (hipóxicas): exceso de nutrientes agrícolas provoca explosiones de algas que al descomponerse agotan el oxígeno disuelto. Existen más de 700 zonas muertas registradas en el mundo.", "Plásticos: 8-10 millones de toneladas de plástico llegan al océano cada año. El Giro Subtropical del Pacífico Norte acumula 80,000 toneladas formando el llamado Gran Parche de Basura del Pacífico."] },
    { "type": "callout", "text": "México posee 11,592 km de litoral y es el 4° país del mundo con mayor extensión de arrecifes de coral. El Sistema Arrecifal Mesoamericano, que bordea Quintana Roo, es el segundo arrecife de barrera más grande del mundo, después del australiano." }
  ]
}'),

('video', '{
  "title": "Video: Los océanos y el cambio climático — National Geographic",
  "rawContent": "https://www.youtube.com/embed/vEsiL_al8NE"
}'),

('quiz', '{
  "title": "Evaluación: Océanos",
  "rawContent": [
    {
      "statement": "¿Qué porcentaje del oxígeno atmosférico producen los océanos (principalmente a través del fitoplancton)?",
      "options": [
        { "answer": "20%", "isCorrect": false },
        { "answer": "50%", "isCorrect": true },
        { "answer": "75%", "isCorrect": false },
        { "answer": "10%", "isCorrect": false }
      ]
    },
    {
      "statement": "¿Qué fenómeno ocurre cuando los corales expulsan sus algas simbióticas debido al aumento de temperatura?",
      "options": [
        { "answer": "Acidificación oceánica", "isCorrect": false },
        { "answer": "Eutrofización",          "isCorrect": false },
        { "answer": "Blanqueamiento de coral","isCorrect": true },
        { "answer": "Hipoxia marina",         "isCorrect": false }
      ]
    },
    {
      "statement": "¿Cuántas toneladas de plástico llegan al océano aproximadamente cada año?",
      "options": [
        { "answer": "1-2 millones de toneladas",  "isCorrect": false },
        { "answer": "8-10 millones de toneladas", "isCorrect": true },
        { "answer": "50 millones de toneladas",   "isCorrect": false },
        { "answer": "500,000 toneladas",           "isCorrect": false }
      ]
    }
  ]
}'),


-- ── Course 8: Suelos (lessons 29-31) ───────────────────────────────────────
('lecture', '{
  "title": "El suelo: un ecosistema bajo nuestros pies",
  "rawContent": [
    { "type": "paragraph", "text": "El suelo es mucho más que tierra: es un ecosistema complejo y dinámico donde interactúan minerales, agua, aire, materia orgánica y billones de organismos vivos. Un solo cucharadita de suelo fértil contiene más microorganismos que personas en la Tierra." },
    { "type": "heading", "text": "Formación del suelo" },
    { "type": "paragraph", "text": "El suelo se forma por la meteorización de la roca madre (proceso geológico), la acumulación de materia orgánica (proceso biológico) y la acción del agua y el viento. Tardan entre 100 y 1,000 años en formarse apenas 1 cm de suelo fértil, lo que lo convierte en un recurso prácticamente no renovable en escala humana." },
    { "type": "list", "items": ["Horizonte O: capa superficial de materia orgánica sin descomponer (hojarasca).", "Horizonte A: topsoil o tierra vegetal; la capa más fértil con mayor concentración de humus y microorganismos.", "Horizonte B: subsuelo; acumulación de minerales lixiviados del horizonte A.", "Horizonte C: roca madre fragmentada, en proceso de meteorización.", "Horizonte R: roca madre sólida."] },
    { "type": "heading", "text": "Degradación del suelo en México" },
    { "type": "paragraph", "text": "México tiene el 45% de su territorio con algún grado de degradación del suelo. Las causas principales son: deforestación, ganadería extensiva, agricultura convencional intensiva (labranza excesiva, agroquímicos), y la expansión urbana sobre suelos agrícolas fértiles." },
    { "type": "callout", "text": "La compactación por maquinaria agrícola pesada destruye los canales porosos del suelo que permiten la infiltración de agua y el intercambio de gases. Un suelo compactado puede perder hasta el 70% de su capacidad de infiltración, convirtiendo la lluvia en escorrentía superficial que arrastra nutrientes y causa inundaciones." }
  ]
}'),

('video', '{
  "title": "Video: ¿Qué hay dentro del suelo? — Kurzgesagt",
  "rawContent": "https://www.youtube.com/embed/tHr66NzJhZU"
}'),

('quiz', '{
  "title": "Evaluación: Suelos",
  "rawContent": [
    {
      "statement": "¿Cuánto tiempo tarda en formarse 1 cm de suelo fértil?",
      "options": [
        { "answer": "1 año",          "isCorrect": false },
        { "answer": "10-50 años",     "isCorrect": false },
        { "answer": "100-1,000 años", "isCorrect": true },
        { "answer": "10,000 años",    "isCorrect": false }
      ]
    },
    {
      "statement": "¿Cuál es el horizonte del suelo con mayor concentración de humus y microorganismos (la capa más fértil)?",
      "options": [
        { "answer": "Horizonte O", "isCorrect": false },
        { "answer": "Horizonte A", "isCorrect": true },
        { "answer": "Horizonte B", "isCorrect": false },
        { "answer": "Horizonte C", "isCorrect": false }
      ]
    },
    {
      "statement": "¿Qué porcentaje del territorio de México tiene algún grado de degradación del suelo?",
      "options": [
        { "answer": "10%", "isCorrect": false },
        { "answer": "25%", "isCorrect": false },
        { "answer": "45%", "isCorrect": true },
        { "answer": "70%", "isCorrect": false }
      ]
    }
  ]
}'),


-- ── Course 9: Agroecología (lessons 32-34) ─────────────────────────────────
('lecture', '{
  "title": "Agroecología: ciencia, práctica y movimiento social",
  "rawContent": [
    { "type": "paragraph", "text": "La agroecología es una disciplina científica, un conjunto de prácticas y un movimiento social que busca transformar los sistemas alimentarios hacia la sostenibilidad. Se basa en aplicar principios ecológicos al diseño y gestión de los agroecosistemas, reduciendo la dependencia de insumos externos (agroquímicos, combustibles fósiles) y restaurando la fertilidad de los suelos." },
    { "type": "heading", "text": "La milpa: el sistema agroecológico mesoamericano" },
    { "type": "paragraph", "text": "La milpa es el sistema de cultivo tradicional mesoamericano que combina maíz, frijol y calabaza (la ''tríada sagrada'' o ''las tres hermanas''). Es un ejemplo perfecto de agroecología ancestral: el maíz provee estructura, el frijol fija nitrógeno al suelo y la calabaza cubre el suelo reduciendo la evaporación y controlando las malezas." },
    { "type": "list", "items": ["Policultivo: cultivar varias especies juntas maximiza el uso del espacio, la luz y los nutrientes.", "Labranza mínima o cero labranza: no voltear el suelo preserva su estructura, reduce la erosión y mantiene la biota.", "Compostaje: convertir residuos orgánicos en abono mejora la materia orgánica del suelo sin fertilizantes sintéticos.", "Control biológico: usar depredadores naturales (insectos benéficos, hongos entomopatógenos) en lugar de pesticidas.", "Agrosilvopastoril: integrar árboles, cultivos y ganadería en el mismo sistema para maximizar la productividad y los servicios ecosistémicos."] },
    { "type": "callout", "text": "Un metaanálisis de la Universidad de California revisó 115 estudios y encontró que los sistemas agroecológicos producen en promedio el 80% de los rendimientos de la agricultura convencional, pero con el 30-50% menos de emisiones, mayor resiliencia ante sequías y mayor biodiversidad en los predios." }
  ]
}'),

('video', '{
  "title": "Video: Agricultura regenerativa — el suelo es la solución",
  "rawContent": "https://www.youtube.com/embed/fKmNHhyxEY8"
}'),

('quiz', '{
  "title": "Evaluación: Agroecología",
  "rawContent": [
    {
      "statement": "¿Cuál es la función del frijol en el sistema de milpa mesoamericano?",
      "options": [
        { "answer": "Cubrir el suelo para evitar la evaporación",      "isCorrect": false },
        { "answer": "Fijar nitrógeno atmosférico al suelo",            "isCorrect": true },
        { "answer": "Proveer estructura vertical al sistema",           "isCorrect": false },
        { "answer": "Atraer insectos polinizadores al cultivo",         "isCorrect": false }
      ]
    },
    {
      "statement": "¿Qué práctica agroecológica consiste en no voltear el suelo para preservar su estructura y biota?",
      "options": [
        { "answer": "Policultivo",         "isCorrect": false },
        { "answer": "Compostaje",          "isCorrect": false },
        { "answer": "Labranza cero",       "isCorrect": true },
        { "answer": "Control biológico",   "isCorrect": false }
      ]
    },
    {
      "statement": "¿Qué porcentaje de los rendimientos de la agricultura convencional logran los sistemas agroecológicos, en promedio?",
      "options": [
        { "answer": "30%",  "isCorrect": false },
        { "answer": "80%",  "isCorrect": true },
        { "answer": "110%", "isCorrect": false },
        { "answer": "50%",  "isCorrect": false }
      ]
    }
  ]
}'),


-- ── Course 10: Sostenibilidad Urbana (lessons 35-37) ───────────────────────
('lecture', '{
  "title": "Ciudades sostenibles: reto y oportunidad del siglo XXI",
  "rawContent": [
    { "type": "paragraph", "text": "En 2023, el 56% de la humanidad vive en ciudades; para 2050 será el 68%. Las ciudades consumen el 75% de los recursos naturales globales y generan el 70% de los GEI. Pero también concentran la innovación, la densidad que reduce la huella per cápita, y la masa crítica para transformaciones sistémicas." },
    { "type": "heading", "text": "Dimensiones de la sostenibilidad urbana" },
    { "type": "list", "items": ["Movilidad sostenible: transporte público masivo, ciclovías, peatonalización y electromovilidad. El BRT (Bus Rapid Transit) puede transportar 45,000 pasajeros/hora en un solo carril, más que cualquier autopista.", "Edificios verdes: certificaciones LEED y EDGE, techos verdes, paneles solares integrados, ventilación natural. Los edificios consumen el 40% de la energía global.", "Espacios verdes urbanos: parques, corredores ecológicos, huertos urbanos. La OMS recomienda 9 m² de área verde por habitante; Ciudad Victoria tiene 4.2 m².", "Gestión de residuos: separación en origen, compostaje municipal, planes de residuo cero (Zero Waste).", "Drenaje sustentable: pavimentos permeables, jardines de lluvia, humedales artificiales para retener el agua en lugar de evacuarla rápidamente."] },
    { "type": "callout", "text": "Copenhague se comprometió a ser la primera capital carbono neutral del mundo para 2025. El 62% de sus ciudadanos usa la bicicleta para ir al trabajo. La infraestructura ciclista de la ciudad genera €0.64 por km recorrido en beneficios de salud y reducción de emisiones, frente a una pérdida de €0.71 por km en automóvil." }
  ]
}'),

('video', '{
  "title": "Video: Así serán las ciudades del futuro — DW Documental",
  "rawContent": "https://www.youtube.com/embed/oXqWGCpFjNk"
}'),

('quiz', '{
  "title": "Evaluación: Sostenibilidad Urbana",
  "rawContent": [
    {
      "statement": "¿Qué porcentaje de la humanidad vivirá en ciudades para 2050, según las proyecciones actuales?",
      "options": [
        { "answer": "50%", "isCorrect": false },
        { "answer": "56%", "isCorrect": false },
        { "answer": "68%", "isCorrect": true },
        { "answer": "80%", "isCorrect": false }
      ]
    },
    {
      "statement": "¿Cuántos m² de área verde por habitante recomienda la OMS?",
      "options": [
        { "answer": "4.2 m²", "isCorrect": false },
        { "answer": "9 m²",   "isCorrect": true },
        { "answer": "15 m²",  "isCorrect": false },
        { "answer": "25 m²",  "isCorrect": false }
      ]
    },
    {
      "statement": "¿Qué porcentaje de la energía global consumen los edificios?",
      "options": [
        { "answer": "15%", "isCorrect": false },
        { "answer": "25%", "isCorrect": false },
        { "answer": "40%", "isCorrect": true },
        { "answer": "60%", "isCorrect": false }
      ]
    }
  ]
}'),


-- ── Course 11: Legislación Ambiental (lessons 38-40) ──────────────────────
('lecture', '{
  "title": "El marco jurídico ambiental mexicano",
  "rawContent": [
    { "type": "paragraph", "text": "México cuenta con uno de los marcos jurídicos ambientales más completos de América Latina, aunque su aplicación efectiva es el principal desafío. La Constitución Política reconoce el derecho a un medio ambiente sano en el Artículo 4°, y existe una estructura de leyes, reglamentos y normas que lo desarrollan." },
    { "type": "heading", "text": "Leyes ambientales principales" },
    { "type": "list", "items": ["LGEEPA (Ley General del Equilibrio Ecológico y la Protección al Ambiente, 1988): la ley ambiental marco de México. Define las bases para la política ambiental, las ANPs, el ordenamiento ecológico, el SEIA (evaluación de impacto ambiental) y las infracciones.", "LGDFS (Ley General de Desarrollo Forestal Sustentable): regula el aprovechamiento, conservación y restauración de los ecosistemas forestales.", "LGA (Ley General de Aguas Nacionales): regula el uso, explotación y conservación del agua en México.", "LGPGIR (Ley General para la Prevención y Gestión Integral de los Residuos): residuos peligrosos, sólidos urbanos y de manejo especial.", "Ley de Transición Energética: establece metas de energía limpia y el marco para las energías renovables."] },
    { "type": "heading", "text": "Instituciones clave" },
    { "type": "list", "items": ["SEMARNAT: Secretaría de Medio Ambiente y Recursos Naturales. Máxima autoridad ambiental federal.", "PROFEPA: Procuraduría Federal de Protección al Ambiente. Inspección, vigilancia y sanción.", "CONANP: Comisión Nacional de Áreas Naturales Protegidas. Administra las 182 ANPs.", "CONAGUA: Comisión Nacional del Agua. Administra las aguas nacionales.", "INECC: Instituto Nacional de Ecología y Cambio Climático. Investiga y asesora en política climática."] },
    { "type": "callout", "text": "Cualquier ciudadano puede presentar una denuncia ambiental ante la PROFEPA de forma gratuita y anónima. En 2022 se presentaron 6,847 denuncias ciudadanas en México. La participación ciudadana es un mecanismo fundamental de aplicación de la ley ambiental." }
  ]
}'),

('video', '{
  "title": "Video: Derecho ambiental en México — SEMARNAT explica",
  "rawContent": "https://www.youtube.com/embed/3j5zcMZPHUQ"
}'),

('quiz', '{
  "title": "Evaluación: Legislación Ambiental",
  "rawContent": [
    {
      "statement": "¿Cuál es la ley ambiental marco de México, promulgada en 1988?",
      "options": [
        { "answer": "Ley de Transición Energética",                              "isCorrect": false },
        { "answer": "Ley General del Equilibrio Ecológico y Protección al Ambiente (LGEEPA)", "isCorrect": true },
        { "answer": "Ley General de Aguas Nacionales",                           "isCorrect": false },
        { "answer": "Ley General de Desarrollo Forestal Sustentable",            "isCorrect": false }
      ]
    },
    {
      "statement": "¿Qué artículo de la Constitución Política de México garantiza el derecho a un medio ambiente sano?",
      "options": [
        { "answer": "Artículo 1°",  "isCorrect": false },
        { "answer": "Artículo 4°",  "isCorrect": true },
        { "answer": "Artículo 27°", "isCorrect": false },
        { "answer": "Artículo 73°", "isCorrect": false }
      ]
    },
    {
      "statement": "¿Qué institución es responsable de la inspección, vigilancia y sanción ambiental en México?",
      "options": [
        { "answer": "SEMARNAT", "isCorrect": false },
        { "answer": "CONANP",   "isCorrect": false },
        { "answer": "PROFEPA",  "isCorrect": true },
        { "answer": "INECC",    "isCorrect": false }
      ]
    }
  ]
}'),


-- ── Course 12: Huella de Carbono (lessons 41-43) ───────────────────────────
('lecture', '{
  "title": "Huella de carbono: midiendo nuestro impacto climático",
  "rawContent": [
    { "type": "paragraph", "text": "La huella de carbono es la cantidad total de gases de efecto invernadero (expresados en CO₂ equivalente) emitidos directa o indirectamente por una persona, organización, evento o producto durante su ciclo de vida. Es la métrica más usada para comunicar el impacto climático de las actividades humanas." },
    { "type": "heading", "text": "Fuentes principales de la huella personal" },
    { "type": "list", "items": ["Alimentación (25-30%): la producción de 1 kg de carne de res emite 60 kg de CO₂eq, frente a 2.5 kg de legumbres. Una dieta plant-based puede reducir la huella alimentaria hasta un 73%.", "Transporte (25-30%): un vuelo transatlántico redondo emite aprox. 1.5 toneladas de CO₂ por persona; un auto promedio emite 2.4 t/año en México.", "Energía en el hogar (20-25%): calefacción, refrigeración, electrodomésticos y electricidad.", "Bienes y servicios (15-20%): la ''fast fashion'' emite más GEI que la aviación y el transporte marítimo juntos."] },
    { "type": "heading", "text": "Huella individual vs. responsabilidad estructural" },
    { "type": "paragraph", "text": "El concepto de huella de carbono individual fue popularizado por BP (British Petroleum) en 2004 como estrategia de marketing para desviar la responsabilidad de la industria hacia los consumidores. El 71% de las emisiones globales son generadas por apenas 100 empresas. Esto no elimina la responsabilidad individual, pero nos recuerda que el cambio sistémico requiere políticas públicas, no solo decisiones de consumo." },
    { "type": "callout", "text": "La huella de carbono promedio de un mexicano es de 3.7 toneladas de CO₂eq/año, inferior al promedio mundial (4.7 t) y muy por debajo de la de un estadounidense (14.5 t) o un canadiense (15.7 t). Sin embargo, para limitar el calentamiento a 1.5°C se requiere bajar a 2.3 t por persona para 2030." }
  ]
}'),

('video', '{
  "title": "Video: ¿Qué es la huella de carbono y cómo reducirla?",
  "rawContent": "https://www.youtube.com/embed/8q7_aV8eLUE"
}'),

('quiz', '{
  "title": "Evaluación: Huella de Carbono",
  "rawContent": [
    {
      "statement": "¿Cuántos kg de CO₂eq emite la producción de 1 kg de carne de res, aproximadamente?",
      "options": [
        { "answer": "5 kg",  "isCorrect": false },
        { "answer": "20 kg", "isCorrect": false },
        { "answer": "60 kg", "isCorrect": true },
        { "answer": "2.5 kg","isCorrect": false }
      ]
    },
    {
      "statement": "¿Cuál es la huella de carbono promedio de un mexicano?",
      "options": [
        { "answer": "14.5 t CO₂eq/año", "isCorrect": false },
        { "answer": "3.7 t CO₂eq/año",  "isCorrect": true },
        { "answer": "1.2 t CO₂eq/año",  "isCorrect": false },
        { "answer": "7.5 t CO₂eq/año",  "isCorrect": false }
      ]
    },
    {
      "statement": "¿Qué porcentaje de las emisiones globales generan las 100 empresas más contaminantes del mundo?",
      "options": [
        { "answer": "30%", "isCorrect": false },
        { "answer": "50%", "isCorrect": false },
        { "answer": "71%", "isCorrect": true },
        { "answer": "90%", "isCorrect": false }
      ]
    }
  ]
}'),


-- ── Course 13: Bosques Tropicales (lessons 44-46) ─────────────────────────
('lecture', '{
  "title": "Bosques tropicales: biodiversidad, carbono y deforestación",
  "rawContent": [
    { "type": "paragraph", "text": "Los bosques tropicales y subtropicales cubren apenas el 7% de la superficie terrestre, pero albergan más del 50% de todas las especies conocidas del planeta y almacenan el 25% del carbono terrestre. Son los ecosistemas más biodiversos y productivos de la Tierra, y están desapareciendo a una tasa alarmante." },
    { "type": "heading", "text": "Tasas de deforestación global y en México" },
    { "type": "paragraph", "text": "El mundo pierde alrededor de 10 millones de hectáreas de bosque por año (equivalente a 27 campos de fútbol por minuto). Las causas principales son: agricultura industrial (80%), ganadería extensiva, minería, y expansión urbana. México pierde entre 200,000 y 400,000 hectáreas de bosque anualmente, con Chiapas, Oaxaca y Guerrero como los estados más afectados." },
    { "type": "list", "items": ["REDD+: programa de la ONU que paga a países en desarrollo por Reducir Emisiones por Deforestación y Degradación forestal, con incentivos económicos para conservar los bosques en pie.", "Restauración activa: siembra de semillas y plántulas de especies nativas para acelerar la recuperación del bosque.", "Agroforestería: combinar cultivos agrícolas con árboles nativos para producir alimentos mientras se restaura la cubierta forestal.", "Certificación FSC: garantiza que la madera proviene de bosques gestionados de forma responsable."] },
    { "type": "callout", "text": "La Selva Lacandona en Chiapas es el bosque tropical más grande de México y uno de los más biodiversos de América del Norte. Alberga el 20% de las especies de México en apenas 0.16% del territorio nacional. Ha perdido el 90% de su extensión original en el último siglo." }
  ]
}'),

('video', '{
  "title": "Video: La deforestación del Amazonas — BBC Earth",
  "rawContent": "https://www.youtube.com/embed/aRiJ8-FU2KM"
}'),

('quiz', '{
  "title": "Evaluación: Bosques Tropicales",
  "rawContent": [
    {
      "statement": "¿Qué porcentaje de todas las especies conocidas del planeta albergan los bosques tropicales?",
      "options": [
        { "answer": "7%",   "isCorrect": false },
        { "answer": "25%",  "isCorrect": false },
        { "answer": "50%",  "isCorrect": true },
        { "answer": "100%", "isCorrect": false }
      ]
    },
    {
      "statement": "¿Cuántas hectáreas de bosque pierde el mundo cada año, aproximadamente?",
      "options": [
        { "answer": "1 millón de hectáreas",  "isCorrect": false },
        { "answer": "10 millones de hectáreas","isCorrect": true },
        { "answer": "50 millones de hectáreas","isCorrect": false },
        { "answer": "500,000 hectáreas",       "isCorrect": false }
      ]
    },
    {
      "statement": "¿Cuál es la causa principal de la deforestación global?",
      "options": [
        { "answer": "Minería",                      "isCorrect": false },
        { "answer": "Expansión urbana",             "isCorrect": false },
        { "answer": "Agricultura industrial (80%)", "isCorrect": true },
        { "answer": "Incendios naturales",          "isCorrect": false }
      ]
    }
  ]
}'),


-- ── Course 14: Contaminación del Agua (lessons 47-49) ─────────────────────
('lecture', '{
  "title": "Contaminación hídrica: fuentes, efectos y tratamiento",
  "rawContent": [
    { "type": "paragraph", "text": "El agua limpia es esencial para la vida, pero la actividad humana ha convertido ríos, lagos y acuíferos en receptores de contaminantes. A nivel global, el 80% de las aguas residuales se descarga sin tratamiento a ríos y océanos. En México, solo el 63% de las aguas residuales municipales recibe algún tipo de tratamiento." },
    { "type": "heading", "text": "Principales tipos de contaminantes hídricos" },
    { "type": "list", "items": ["Patógenos biológicos: bacterias (E. coli, Salmonella), virus y parásitos provenientes de aguas residuales no tratadas. Causan enfermedades diarreicas que matan a 485,000 personas/año globalmente.", "Nitratos y fosfatos: fertilizantes agrícolas que provocan eutrofización (proliferación masiva de algas que agota el oxígeno disuelto).", "Metales pesados: plomo, mercurio, cadmio y arsénico de industrias mineras y manufactureras. Bioacumulan en la cadena trófica.", "Microplásticos: partículas menores a 5 mm que atraviesan los filtros de tratamiento convencional; ya se detectan en el agua potable de todo el mundo.", "Fármacos y disruptores endocrinos: residuos de medicamentos y hormonas que alteran los sistemas reproductivos de peces y anfibios."] },
    { "type": "heading", "text": "Tratamiento de aguas residuales" },
    { "type": "list", "items": ["Tratamiento primario: eliminación de sólidos en suspensión por sedimentación y flotación.", "Tratamiento secundario: degradación biológica de la materia orgánica disuelta mediante microorganismos (lodos activados, biofiltros).", "Tratamiento terciario o avanzado: eliminación de nutrientes, patógenos residuales y microcontaminantes; produce agua apta para reúso.", "Humedales artificiales: sistemas naturales de bajo costo que purifican el agua mediante plantas acuáticas y microorganismos del suelo."] },
    { "type": "callout", "text": "El río Atoyac en Puebla-Tlaxcala es uno de los ríos más contaminados de México: recibe descargas de más de 3,000 industrias textiles y químicas. En 2019 la CNDH emitió una recomendación histórica declarándolo violación al derecho humano al agua de las poblaciones ribereñas." }
  ]
}'),

('video', '{
  "title": "Video: La crisis del agua contaminada en México",
  "rawContent": "https://www.youtube.com/embed/bD4L8oMKbP4"
}'),

('quiz', '{
  "title": "Evaluación: Contaminación del Agua",
  "rawContent": [
    {
      "statement": "¿Qué porcentaje de las aguas residuales globales se descarga sin tratamiento?",
      "options": [
        { "answer": "20%", "isCorrect": false },
        { "answer": "50%", "isCorrect": false },
        { "answer": "80%", "isCorrect": true },
        { "answer": "10%", "isCorrect": false }
      ]
    },
    {
      "statement": "¿Qué fenómeno provoca el exceso de nitratos y fosfatos en cuerpos de agua?",
      "options": [
        { "answer": "Acidificación",   "isCorrect": false },
        { "answer": "Eutrofización",   "isCorrect": true },
        { "answer": "Salinización",    "isCorrect": false },
        { "answer": "Bioacumulación",  "isCorrect": false }
      ]
    },
    {
      "statement": "¿Cuál es la etapa del tratamiento de aguas residuales que utiliza microorganismos para degradar materia orgánica disuelta?",
      "options": [
        { "answer": "Tratamiento primario",   "isCorrect": false },
        { "answer": "Tratamiento secundario", "isCorrect": true },
        { "answer": "Tratamiento terciario",  "isCorrect": false },
        { "answer": "Pretratamiento",         "isCorrect": false }
      ]
    }
  ]
}'),


-- ── Course 15: Economía Verde (lessons 50-52) ──────────────────────────────
('lecture', '{
  "title": "Economía verde: reconciliar crecimiento y sostenibilidad",
  "rawContent": [
    { "type": "paragraph", "text": "La economía verde, definida por el PNUMA como aquella que mejora el bienestar humano y la equidad social, mientras reduce significativamente los riesgos ambientales y la escasez ecológica, busca superar la falsa dicotomía entre desarrollo económico y protección ambiental." },
    { "type": "heading", "text": "Instrumentos de la economía verde" },
    { "type": "list", "items": ["Bonos verdes: instrumentos de deuda que financian proyectos con beneficios ambientales. México emitió el primer bono verde soberano de América Latina en 2020 por 750 millones de dólares.", "Impuestos al carbono: gravan las emisiones de GEI, incentivando la descarbonización. México aplica un impuesto al carbono desde 2014 (aunque con una tarifa baja).", "Etiquetas y certificaciones: FSC (forestal), MSC (pesca), Fairtrade, Rainforest Alliance, orgánico. Guían decisiones de compra responsable.", "Empresas B (Benefit Corporation): certificación que evalúa el impacto social y ambiental junto a los resultados financieros. Hay más de 7,000 empresas B certificadas en 90 países.", "Inversión de Impacto: capital que busca simultáneamente retorno financiero e impacto social/ambiental medible."] },
    { "type": "callout", "text": "La industria de las energías renovables empleó a 13.7 millones de personas en el mundo en 2022, más que toda la industria de combustibles fósiles. La transición energética ya es uno de los mayores generadores de empleo del siglo XXI." }
  ]
}'),

('video', '{
  "title": "Video: ¿Qué es la economía verde? — PNUMA",
  "rawContent": "https://www.youtube.com/embed/OJMiIEMxJpE"
}'),

('quiz', '{
  "title": "Evaluación: Economía Verde",
  "rawContent": [
    {
      "statement": "¿Qué son los bonos verdes?",
      "options": [
        { "answer": "Subsidios gubernamentales a empresas sostenibles",                              "isCorrect": false },
        { "answer": "Instrumentos de deuda que financian proyectos con beneficios ambientales",    "isCorrect": true },
        { "answer": "Moneda alternativa usada en mercados de carbono",                              "isCorrect": false },
        { "answer": "Certificaciones de sostenibilidad para empresas",                             "isCorrect": false }
      ]
    },
    {
      "statement": "¿Cuántas personas empleó la industria de energías renovables en 2022?",
      "options": [
        { "answer": "2 millones",    "isCorrect": false },
        { "answer": "7,000",         "isCorrect": false },
        { "answer": "13.7 millones", "isCorrect": true },
        { "answer": "500,000",       "isCorrect": false }
      ]
    },
    {
      "statement": "¿Qué evalúa la certificación de Empresa B (Benefit Corporation)?",
      "options": [
        { "answer": "Solo los resultados financieros de la empresa",                          "isCorrect": false },
        { "answer": "El impacto social y ambiental junto a los resultados financieros",       "isCorrect": true },
        { "answer": "La calidad de los productos fabricados",                                 "isCorrect": false },
        { "answer": "El cumplimiento de la legislación ambiental vigente",                    "isCorrect": false }
      ]
    }
  ]
}'),


-- ── Course 16: Microplásticos (lessons 53-55) ──────────────────────────────
('lecture', '{
  "title": "Microplásticos: la contaminación que no se ve",
  "rawContent": [
    { "type": "paragraph", "text": "Los microplásticos son fragmentos de plástico menores a 5 mm de diámetro. Pueden ser primarios (diseñados a esa escala: microperlas en cosméticos, pellets industriales, fibras textiles sintéticas) o secundarios (fragmentación de plásticos más grandes por acción del sol, el viento y las olas)." },
    { "type": "heading", "text": "¿Dónde se encuentran?" },
    { "type": "list", "items": ["Océanos: se estiman 170 billones de partículas de microplástico flotando en la superficie oceánica.", "Agua dulce: ríos, lagos y agua potable. Un estudio encontró microplásticos en el 83% de las muestras de agua del grifo analizadas en el mundo.", "Suelo: la agricultura con lodos de depuradora introduce microplásticos al suelo; los plásticos agrícolas (mulching) se degradan in situ.", "Aire: fibras sintéticas de la ropa y del desgaste de neumáticos se suspenden en el aire. Inhalamos entre 74,000 y 121,000 microplásticos por año.", "Cuerpo humano: se han encontrado microplásticos en sangre, pulmones, placenta y leche materna."] },
    { "type": "heading", "text": "Efectos ecológicos y en la salud" },
    { "type": "paragraph", "text": "Los organismos marinos los confunden con alimento. Bioacumulan a lo largo de la cadena trófica. Funcionan como vectores de contaminantes orgánicos persistentes (POPs) que se adhieren a su superficie. En humanos, los estudios muestran asociación con inflamación, estrés oxidativo y efectos endocrinos, aunque la causalidad aún se investiga." },
    { "type": "callout", "text": "Una lavada de ropa de materiales sintéticos libera entre 700,000 y 2,000,000 microfibras plásticas al agua. Los filtros de lavadora especializados (como el Cora Ball o el filtro PlanetCare) pueden capturar hasta el 90% de estas fibras antes de que lleguen a la red de alcantarillado." }
  ]
}'),

('video', '{
  "title": "Video: Microplásticos — ¿qué hacemos con ellos? — DW",
  "rawContent": "https://www.youtube.com/embed/Yomf5pBN8dY"
}'),

('quiz', '{
  "title": "Evaluación: Microplásticos",
  "rawContent": [
    {
      "statement": "¿Cuál es el tamaño máximo que define a un microplástico?",
      "options": [
        { "answer": "1 mm",  "isCorrect": false },
        { "answer": "5 mm",  "isCorrect": true },
        { "answer": "10 mm", "isCorrect": false },
        { "answer": "1 cm",  "isCorrect": false }
      ]
    },
    {
      "statement": "¿Cuántos microplásticos se estima que inhala una persona promedio al año?",
      "options": [
        { "answer": "1,000 - 5,000",          "isCorrect": false },
        { "answer": "74,000 - 121,000",        "isCorrect": true },
        { "answer": "500 - 1,000",             "isCorrect": false },
        { "answer": "1 millón o más",          "isCorrect": false }
      ]
    },
    {
      "statement": "¿Cuántas microfibras plásticas puede liberar una sola lavada de ropa sintética al agua?",
      "options": [
        { "answer": "100 - 1,000",            "isCorrect": false },
        { "answer": "5,000 - 10,000",         "isCorrect": false },
        { "answer": "700,000 - 2,000,000",    "isCorrect": true },
        { "answer": "50,000 - 100,000",       "isCorrect": false }
      ]
    }
  ]
}')

ON CONFLICT DO NOTHING;


-- Wire lessons to courses 7-16
INSERT INTO course_lessons (course_id, lesson_id, numeric_order) VALUES
  -- Course 7: Océanos (lessons 26-28)
  (7,  26, 1), (7,  27, 2), (7,  28, 3),
  -- Course 8: Suelos (lessons 29-31)
  (8,  29, 1), (8,  30, 2), (8,  31, 3),
  -- Course 9: Agroecología (lessons 32-34)
  (9,  32, 1), (9,  33, 2), (9,  34, 3),
  -- Course 10: Sostenibilidad Urbana (lessons 35-37)
  (10, 35, 1), (10, 36, 2), (10, 37, 3),
  -- Course 11: Legislación Ambiental (lessons 38-40)
  (11, 38, 1), (11, 39, 2), (11, 40, 3),
  -- Course 12: Huella de Carbono (lessons 41-43)
  (12, 41, 1), (12, 42, 2), (12, 43, 3),
  -- Course 13: Bosques Tropicales (lessons 44-46)
  (13, 44, 1), (13, 45, 2), (13, 46, 3),
  -- Course 14: Contaminación del Agua (lessons 47-49)
  (14, 47, 1), (14, 48, 2), (14, 49, 3),
  -- Course 15: Economía Verde (lessons 50-52)
  (15, 50, 1), (15, 51, 2), (15, 52, 3),
  -- Course 16: Microplásticos (lessons 53-55)
  (16, 53, 1), (16, 54, 2), (16, 55, 3)
ON CONFLICT DO NOTHING;


-- ─── Diagnostic questions (41 total, all categories) ─────────────────────────

INSERT INTO diagnostic_questions (statement, options, category) VALUES

-- biodiversidad (5 preguntas)
(
  '¿Cuántos países forman el grupo de países ''megadiversos'' del mundo?',
  '[{"answer":"5","isCorrect":false},{"answer":"12","isCorrect":true},{"answer":"20","isCorrect":false},{"answer":"50","isCorrect":false}]',
  'biodiversidad'
),
(
  '¿Qué institución administra las Áreas Naturales Protegidas en México?',
  '[{"answer":"SEMARNAT","isCorrect":false},{"answer":"PROFEPA","isCorrect":false},{"answer":"CONANP","isCorrect":true},{"answer":"CONAGUA","isCorrect":false}]',
  'biodiversidad'
),
(
  '¿Cuál es el principal impulsor de pérdida de biodiversidad según el Marco Global de Kunming-Montreal (2022)?',
  '[{"answer":"Cambio climático","isCorrect":false},{"answer":"Cambio de uso de suelo","isCorrect":true},{"answer":"Especies invasoras","isCorrect":false},{"answer":"Contaminación","isCorrect":false}]',
  'biodiversidad'
),
(
  '¿Qué porcentaje de las especies conocidas del planeta alberga México?',
  '[{"answer":"1-2%","isCorrect":false},{"answer":"5%","isCorrect":false},{"answer":"10-12%","isCorrect":true},{"answer":"25%","isCorrect":false}]',
  'biodiversidad'
),
(
  '¿Cómo se denomina la variedad de vida en la Tierra a nivel de genes, especies y ecosistemas?',
  '[{"answer":"Endemismo","isCorrect":false},{"answer":"Biomasa","isCorrect":false},{"answer":"Biodiversidad","isCorrect":true},{"answer":"Biocenosis","isCorrect":false}]',
  'biodiversidad'
),

-- clima (5 preguntas)
(
  '¿Cuál es el gas de efecto invernadero más abundante en la atmósfera terrestre?',
  '[{"answer":"CO₂","isCorrect":false},{"answer":"CH₄ (metano)","isCorrect":false},{"answer":"Vapor de agua","isCorrect":true},{"answer":"N₂O","isCorrect":false}]',
  'clima'
),
(
  '¿Cuánto más potente que el CO₂ es el óxido nitroso (N₂O) como GEI en un horizonte de 100 años?',
  '[{"answer":"28 veces","isCorrect":false},{"answer":"80 veces","isCorrect":false},{"answer":"273 veces","isCorrect":true},{"answer":"7 veces","isCorrect":false}]',
  'clima'
),
(
  '¿Qué significa la sigla IPCC?',
  '[{"answer":"Instituto de Política y Cambio Climático de la ONU","isCorrect":false},{"answer":"Panel Intergubernamental sobre Cambio Climático","isCorrect":true},{"answer":"Iniciativa de Países para el Control del Carbono","isCorrect":false},{"answer":"Instituto de Proyecciones de Calentamiento y Clima","isCorrect":false}]',
  'clima'
),
(
  '¿Cuál es la concentración actual de CO₂ en la atmósfera (registrada en 2023)?',
  '[{"answer":"280 ppm","isCorrect":false},{"answer":"350 ppm","isCorrect":false},{"answer":"424 ppm","isCorrect":true},{"answer":"500 ppm","isCorrect":false}]',
  'clima'
),
(
  '¿Qué sector económico es responsable del mayor porcentaje de emisiones globales de GEI?',
  '[{"answer":"Transporte","isCorrect":false},{"answer":"Agricultura y ganadería","isCorrect":false},{"answer":"Energía (producción y uso)","isCorrect":true},{"answer":"Industria manufacturera","isCorrect":false}]',
  'clima'
),

-- energia (5 preguntas)
(
  '¿Qué porcentaje de la energía primaria mundial proviene actualmente de combustibles fósiles?',
  '[{"answer":"50%","isCorrect":false},{"answer":"65%","isCorrect":false},{"answer":"80%","isCorrect":true},{"answer":"30%","isCorrect":false}]',
  'energia'
),
(
  '¿Qué tipo de energía renovable tiene el menor costo de generación eléctrica en la actualidad?',
  '[{"answer":"Eólica terrestre","isCorrect":false},{"answer":"Hidroeléctrica","isCorrect":false},{"answer":"Solar fotovoltaica","isCorrect":true},{"answer":"Geotérmica","isCorrect":false}]',
  'energia'
),
(
  '¿Qué fenómeno físico aprovechan las celdas fotovoltaicas para generar electricidad?',
  '[{"answer":"Efecto Joule","isCorrect":false},{"answer":"Efecto fotoeléctrico","isCorrect":true},{"answer":"Efecto Coriolis","isCorrect":false},{"answer":"Efecto Doppler","isCorrect":false}]',
  'energia'
),
(
  '¿En qué posición mundial se ubica México como productor de energía geotérmica?',
  '[{"answer":"1°","isCorrect":false},{"answer":"3°","isCorrect":false},{"answer":"5°","isCorrect":true},{"answer":"10°","isCorrect":false}]',
  'energia'
),
(
  '¿Cuál fue el porcentaje de la generación eléctrica global cubierto por energías renovables en 2023?',
  '[{"answer":"Más del 30%","isCorrect":true},{"answer":"Más del 50%","isCorrect":false},{"answer":"Menos del 10%","isCorrect":false},{"answer":"Alrededor del 20%","isCorrect":false}]',
  'energia'
),

-- residuos (4 preguntas)
(
  '¿Cuántas toneladas de residuos sólidos urbanos genera México aproximadamente cada día?',
  '[{"answer":"10,000 toneladas","isCorrect":false},{"answer":"50,000 toneladas","isCorrect":false},{"answer":"120,000 toneladas","isCorrect":true},{"answer":"500,000 toneladas","isCorrect":false}]',
  'residuos'
),
(
  '¿Qué porcentaje de los residuos sólidos municipales globales se recicla actualmente?',
  '[{"answer":"5%","isCorrect":false},{"answer":"13.5%","isCorrect":true},{"answer":"35%","isCorrect":false},{"answer":"50%","isCorrect":false}]',
  'residuos'
),
(
  '¿Cuál es el residuo más abundante en la basura urbana de México?',
  '[{"answer":"Plásticos","isCorrect":false},{"answer":"Papel y cartón","isCorrect":false},{"answer":"Residuos orgánicos (alimentos)","isCorrect":true},{"answer":"Vidrio","isCorrect":false}]',
  'residuos'
),
(
  '¿Qué principio NO corresponde a la economía circular según la Fundación Ellen MacArthur?',
  '[{"answer":"Eliminar residuos y contaminación desde el diseño","isCorrect":false},{"answer":"Mantener productos y materiales en uso","isCorrect":false},{"answer":"Extraer, fabricar, usar y tirar","isCorrect":true},{"answer":"Regenerar sistemas naturales","isCorrect":false}]',
  'residuos'
),

-- agua (4 preguntas)
(
  '¿Qué porcentaje del agua dulce de la Tierra está disponible en ríos y lagos para consumo humano directo?',
  '[{"answer":"2.5%","isCorrect":false},{"answer":"30%","isCorrect":false},{"answer":"0.3%","isCorrect":true},{"answer":"68.7%","isCorrect":false}]',
  'agua'
),
(
  '¿Qué sector consume aproximadamente el 75% del agua extraída en México?',
  '[{"answer":"Doméstico","isCorrect":false},{"answer":"Industrial","isCorrect":false},{"answer":"Agrícola","isCorrect":true},{"answer":"Servicios","isCorrect":false}]',
  'agua'
),
(
  '¿En qué año la Asamblea General de la ONU reconoció el derecho humano al agua y al saneamiento?',
  '[{"answer":"1992","isCorrect":false},{"answer":"2000","isCorrect":false},{"answer":"2010","isCorrect":true},{"answer":"2015","isCorrect":false}]',
  'agua'
),
(
  '¿Qué técnica de riego puede reducir el consumo de agua hasta un 50% respecto al riego por inundación?',
  '[{"answer":"Riego por aspersión","isCorrect":false},{"answer":"Riego por goteo","isCorrect":true},{"answer":"Riego por surcos","isCorrect":false},{"answer":"Cosecha de agua de lluvia","isCorrect":false}]',
  'agua'
),

-- contaminacion (3 preguntas)
(
  '¿Qué siglas identifican las partículas finas con diámetro menor a 2.5 micrómetros, las más dañinas para la salud?',
  '[{"answer":"NOx","isCorrect":false},{"answer":"COV","isCorrect":false},{"answer":"PM2.5","isCorrect":true},{"answer":"SO₂","isCorrect":false}]',
  'contaminacion'
),
(
  '¿Cuál es la principal fuente de contaminación del aire en ciudades mexicanas?',
  '[{"answer":"Industria química","isCorrect":false},{"answer":"Transporte vehicular","isCorrect":true},{"answer":"Quema de basura","isCorrect":false},{"answer":"Plantas termoeléctricas","isCorrect":false}]',
  'contaminacion'
),
(
  '¿Qué contaminante atmosférico, resultado de la mezcla de NOx y COVs bajo luz solar, forma el smog fotoquímico?',
  '[{"answer":"Dióxido de azufre (SO₂)","isCorrect":false},{"answer":"Monóxido de carbono (CO)","isCorrect":false},{"answer":"Ozono troposférico (O₃)","isCorrect":true},{"answer":"Dióxido de nitrógeno (NO₂)","isCorrect":false}]',
  'contaminacion'
),

-- oceanos (3 preguntas)
(
  '¿Qué porcentaje de la superficie de la Tierra cubren los océanos?',
  '[{"answer":"50%","isCorrect":false},{"answer":"60%","isCorrect":false},{"answer":"71%","isCorrect":true},{"answer":"85%","isCorrect":false}]',
  'oceanos'
),
(
  '¿Qué proceso reduce el pH del océano debido a la absorción de CO₂?',
  '[{"answer":"Eutrofización oceánica","isCorrect":false},{"answer":"Acidificación oceánica","isCorrect":true},{"answer":"Blanqueamiento de corales","isCorrect":false},{"answer":"Hipoxia marina","isCorrect":false}]',
  'oceanos'
),
(
  '¿Qué porcentaje del oxígeno atmosférico es producido por los océanos (principalmente fitoplancton)?',
  '[{"answer":"20%","isCorrect":false},{"answer":"35%","isCorrect":false},{"answer":"50%","isCorrect":true},{"answer":"80%","isCorrect":false}]',
  'oceanos'
),

-- suelos (3 preguntas)
(
  '¿Cuánto tiempo tarda en formarse 1 cm de suelo fértil?',
  '[{"answer":"10 años","isCorrect":false},{"answer":"100-1,000 años","isCorrect":true},{"answer":"1 año","isCorrect":false},{"answer":"10,000 años","isCorrect":false}]',
  'suelos'
),
(
  '¿Cuál es el horizonte del suelo con mayor fertilidad y concentración de humus?',
  '[{"answer":"Horizonte O","isCorrect":false},{"answer":"Horizonte A","isCorrect":true},{"answer":"Horizonte B","isCorrect":false},{"answer":"Horizonte C","isCorrect":false}]',
  'suelos'
),
(
  '¿Qué porcentaje del territorio de México presenta algún grado de degradación del suelo?',
  '[{"answer":"10%","isCorrect":false},{"answer":"25%","isCorrect":false},{"answer":"45%","isCorrect":true},{"answer":"80%","isCorrect":false}]',
  'suelos'
),

-- agroecologia (3 preguntas)
(
  '¿Cuál es la función del frijol en el sistema de milpa mesoamericano?',
  '[{"answer":"Proveer estructura vertical al sistema","isCorrect":false},{"answer":"Fijar nitrógeno atmosférico al suelo","isCorrect":true},{"answer":"Cubrir el suelo para evitar la evaporación","isCorrect":false},{"answer":"Atraer insectos polinizadores","isCorrect":false}]',
  'agroecologia'
),
(
  '¿Qué práctica agrícola consiste en no voltear el suelo para preservar su estructura y biota?',
  '[{"answer":"Policultivo","isCorrect":false},{"answer":"Compostaje","isCorrect":false},{"answer":"Labranza cero o mínima","isCorrect":true},{"answer":"Agrosilvopastoril","isCorrect":false}]',
  'agroecologia'
),
(
  '¿Qué sistema agrícola combina cultivos, árboles y ganadería en el mismo predio para maximizar la productividad?',
  '[{"answer":"Monocultivo","isCorrect":false},{"answer":"Agricultura hidropónica","isCorrect":false},{"answer":"Sistema agrosilvopastoril","isCorrect":true},{"answer":"Agricultura vertical","isCorrect":false}]',
  'agroecologia'
),

-- sostenibilidad_urbana (3 preguntas)
(
  '¿Qué porcentaje de la humanidad vivirá en ciudades para 2050, según proyecciones actuales?',
  '[{"answer":"50%","isCorrect":false},{"answer":"56%","isCorrect":false},{"answer":"68%","isCorrect":true},{"answer":"90%","isCorrect":false}]',
  'sostenibilidad_urbana'
),
(
  '¿Cuántos m² de área verde por habitante recomienda la Organización Mundial de la Salud (OMS)?',
  '[{"answer":"4.2 m²","isCorrect":false},{"answer":"9 m²","isCorrect":true},{"answer":"20 m²","isCorrect":false},{"answer":"1 m²","isCorrect":false}]',
  'sostenibilidad_urbana'
),
(
  '¿Qué porcentaje de los recursos naturales globales consumen las ciudades?',
  '[{"answer":"30%","isCorrect":false},{"answer":"50%","isCorrect":false},{"answer":"75%","isCorrect":true},{"answer":"90%","isCorrect":false}]',
  'sostenibilidad_urbana'
),

-- legislacion_ambiental (3 preguntas)
(
  '¿Cuál es la ley ambiental marco de México, promulgada en 1988?',
  '[{"answer":"Ley de Transición Energética","isCorrect":false},{"answer":"LGEEPA","isCorrect":true},{"answer":"Ley General de Aguas Nacionales","isCorrect":false},{"answer":"LGDFS","isCorrect":false}]',
  'legislacion_ambiental'
),
(
  '¿Qué artículo constitucional garantiza el derecho a un medio ambiente sano en México?',
  '[{"answer":"Artículo 1°","isCorrect":false},{"answer":"Artículo 4°","isCorrect":true},{"answer":"Artículo 27°","isCorrect":false},{"answer":"Artículo 123°","isCorrect":false}]',
  'legislacion_ambiental'
),
(
  '¿Cuál es la institución responsable de la inspección y sanción ambiental en México?',
  '[{"answer":"SEMARNAT","isCorrect":false},{"answer":"CONANP","isCorrect":false},{"answer":"PROFEPA","isCorrect":true},{"answer":"INECC","isCorrect":false}]',
  'legislacion_ambiental'
)

ON CONFLICT DO NOTHING;


-- ════════════════════════════════════════════════════════════════════════════
--  Migration hints — apply to an EXISTING database (do NOT run on a fresh DB)
-- ════════════════════════════════════════════════════════════════════════════
--
-- ALTER TABLE courses
--   ADD COLUMN IF NOT EXISTS level        VARCHAR(20) NOT NULL DEFAULT 'basico'
--     CHECK (level IN ('basico', 'intermedio', 'avanzado')),
--   ADD COLUMN IF NOT EXISTS category     VARCHAR(50),
--   ADD COLUMN IF NOT EXISTS is_published BOOLEAN     NOT NULL DEFAULT false,
--   ADD COLUMN IF NOT EXISTS updated_at   TIMESTAMP   NOT NULL DEFAULT NOW();
--
-- ALTER TABLE users
--   ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true;
--
-- CREATE TABLE IF NOT EXISTS lesson_completions (
--   id           SERIAL PRIMARY KEY,
--   user_id      INTEGER   NOT NULL REFERENCES users(id)   ON DELETE CASCADE,
--   lesson_id    INTEGER   NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
--   course_id    INTEGER   NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
--   completed_at TIMESTAMP NOT NULL DEFAULT NOW(),
--   UNIQUE (user_id, lesson_id, course_id)
-- );
--
-- CREATE INDEX IF NOT EXISTS idx_lesson_completions_user_course
--   ON lesson_completions (user_id, course_id);
--
-- ALTER TABLE organization_members
--   ADD COLUMN IF NOT EXISTS role VARCHAR(20) NOT NULL DEFAULT 'student';
--
-- -- Publish existing courses (set manually as desired):
-- UPDATE courses SET is_published = true WHERE id IN (1, 2, 3, 4, 5);

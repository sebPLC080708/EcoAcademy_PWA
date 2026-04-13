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
  is_active   BOOLEAN     NOT NULL DEFAULT true,
  created_at  TIMESTAMP   NOT NULL DEFAULT NOW()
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
  level        VARCHAR(20) NOT NULL DEFAULT 'beginner'
                 CHECK (level IN ('beginner', 'intermediate', 'advanced')),
  category     VARCHAR(50),                           -- 'biodiversidad', 'clima', etc.
  is_published BOOLEAN     NOT NULL DEFAULT false,    -- draft workflow
  updated_at   TIMESTAMP   NOT NULL DEFAULT NOW(),
  created_at   TIMESTAMP   NOT NULL DEFAULT NOW()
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
  created_at     TIMESTAMP   NOT NULL DEFAULT NOW()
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
  'beginner',
  'biodiversidad',
  true
),
(
  'Cambio Climático: Causas, Efectos y Soluciones',
  'Entiende la ciencia detrás del cambio climático: efecto invernadero, gases de efecto invernadero, retroalimentaciones climáticas y los escenarios del IPCC. Analiza los impactos locales en México y las soluciones tecnológicas y políticas disponibles.',
  'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&q=80',
  'Dr. Arturo Mendoza Reyes',
  16,
  'intermediate',
  'clima',
  true
),
(
  'Energías Renovables y Transición Energética',
  'Descubre cómo la energía solar, eólica, hidroeléctrica y geotérmica están transformando el sistema energético global. Analiza costos, barreras y oportunidades de la transición energética en México.',
  'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800&q=80',
  'Ing. Roberto Sandoval Ríos',
  18,
  'intermediate',
  'energia',
  true
),
(
  'Residuos Sólidos y Economía Circular',
  'Aprende el ciclo de vida de los productos, los problemas de la contaminación por residuos plásticos y electrónicos, y cómo la economía circular propone rediseñar los sistemas productivos para eliminar el desperdicio.',
  'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=800&q=80',
  'Mtra. Patricia Fuentes Lara',
  10,
  'beginner',
  'residuos',
  true
),
(
  'Agua: El Recurso Más Valioso',
  'Estudia el ciclo hidrológico, la distribución del agua dulce en México y el mundo, las causas de la escasez hídrica y las estrategias de gestión sustentable del agua a nivel comunitario e industrial.',
  'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=800&q=80',
  'Dr. Jorge Peña Alcántara',
  14,
  'beginner',
  'agua',
  true
),
(
  'Contaminación Atmosférica y Salud',
  'Curso avanzado sobre los contaminantes criterio, su origen, dispersión y efectos en la salud humana y los ecosistemas. Incluye análisis de datos de calidad del aire de Ciudad Victoria y estrategias de mitigación.',
  'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=800&q=80',
  'Dra. Carmen Rosas Linares',
  20,
  'advanced',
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


-- ════════════════════════════════════════════════════════════════════════════
--  Migration hints — apply to an EXISTING database (do NOT run on a fresh DB)
-- ════════════════════════════════════════════════════════════════════════════
--
-- ALTER TABLE courses
--   ADD COLUMN IF NOT EXISTS level        VARCHAR(20) NOT NULL DEFAULT 'beginner',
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

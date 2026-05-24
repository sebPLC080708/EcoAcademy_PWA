-- ═══════════════════════════════════════════════════════════════════════════
-- EcoAcademy — Schema canónico + seed data masivo
--
-- Re-genera la DB completa. Para ejecutar:
--   PGPASSWORD=*** psql -U postgres -d EcoAcademy -f queries.sql
--
-- Para hacer rollback a un estado previo, restaurar desde:
--   queries_BACKUP_PRE_REWRITE.sql (generado con pg_dump)
-- ═══════════════════════════════════════════════════════════════════════════

-- ─── 1. DROP ALL (orden inverso de dependencias) ───────────────────────────

DROP TABLE IF EXISTS diagnostic_results   CASCADE;
DROP TABLE IF EXISTS group_invitations    CASCADE;
DROP TABLE IF EXISTS lesson_completions   CASCADE;
DROP TABLE IF EXISTS group_courses        CASCADE;
DROP TABLE IF EXISTS group_members        CASCADE;
DROP TABLE IF EXISTS groups               CASCADE;
DROP TABLE IF EXISTS organization_members CASCADE;
DROP TABLE IF EXISTS organizations        CASCADE;
DROP TABLE IF EXISTS enrollments          CASCADE;
DROP TABLE IF EXISTS course_lessons       CASCADE;
DROP TABLE IF EXISTS lessons              CASCADE;
DROP TABLE IF EXISTS courses              CASCADE;
DROP TABLE IF EXISTS diagnostic_questions CASCADE;
DROP TABLE IF EXISTS users                CASCADE;


-- ─── 2. CREATE TABLES ───────────────────────────────────────────────────────

-- Users ----------------------------------------------------------------------
CREATE TABLE users (
  id                    SERIAL PRIMARY KEY,
  name                  TEXT        NOT NULL,
  username              TEXT        UNIQUE NOT NULL,
  email                 TEXT        UNIQUE NOT NULL,
  password              TEXT        NOT NULL,
  role                  TEXT        NOT NULL DEFAULT 'student'
                          CHECK (role IN ('student', 'teacher', 'admin')),
  school                TEXT,
  profile_img           TEXT,
  user_type             VARCHAR(20) NOT NULL DEFAULT 'independent',
  created_at            TIMESTAMP   NOT NULL DEFAULT NOW(),
  has_taken_diagnostic  BOOLEAN     NOT NULL DEFAULT false
);

CREATE INDEX idx_users_email    ON users (email);
CREATE INDEX idx_users_username ON users (username);
CREATE INDEX idx_users_role     ON users (role);

-- Courses --------------------------------------------------------------------
-- objectives / requirements / target_audience: JSONB arrays de strings.
-- Pueblan las secciones "Lo que aprenderás", "Requisitos previos" y
-- "¿Para quién es este curso?" en CoursePresentation.
CREATE TABLE courses (
  id              SERIAL PRIMARY KEY,
  title           TEXT        NOT NULL,
  description     TEXT,
  image_url       TEXT,
  author          TEXT,
  hours           INTEGER,
  level           VARCHAR(20) NOT NULL DEFAULT 'basico'
                    CHECK (level IN ('basico', 'intermedio', 'avanzado')),
  category        VARCHAR(50),
  is_published    BOOLEAN     NOT NULL DEFAULT false,
  objectives      JSONB       NOT NULL DEFAULT '[]'::jsonb,
  requirements    JSONB       NOT NULL DEFAULT '[]'::jsonb,
  target_audience JSONB       NOT NULL DEFAULT '[]'::jsonb,
  updated_at      TIMESTAMP   NOT NULL DEFAULT NOW(),
  created_at      TIMESTAMP   NOT NULL DEFAULT NOW(),
  created_by      INTEGER     REFERENCES users(id)
);

CREATE INDEX idx_courses_published ON courses (is_published);
CREATE INDEX idx_courses_category  ON courses (category);

-- Lessons --------------------------------------------------------------------
-- lesson_content JSONB shapes (ver CLAUDE.md para esquemas completos):
--   lecture: { title, rawContent: [paragraph|heading|list|callout] }
--   video:   { title, rawContent: "https://www.youtube.com/embed/..." }
--   quiz:    { title, rawContent: [{ statement, options: [{answer, isCorrect}] }] }
CREATE TABLE lessons (
  id             SERIAL PRIMARY KEY,
  category       VARCHAR(50) NOT NULL
                   CHECK (category IN ('lecture', 'video', 'quiz', 'resource', 'interactive')),
  lesson_content JSONB       NOT NULL,
  created_at     TIMESTAMP   NOT NULL DEFAULT NOW(),
  created_by     INTEGER     REFERENCES users(id)
);

-- Many-to-many: courses ↔ lessons
CREATE TABLE course_lessons (
  course_id     INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  lesson_id     INTEGER NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  numeric_order INTEGER NOT NULL,
  PRIMARY KEY (course_id, lesson_id),
  UNIQUE (course_id, numeric_order)
);

CREATE INDEX idx_course_lessons_course ON course_lessons (course_id);

-- Enrollments ----------------------------------------------------------------
CREATE TABLE enrollments (
  id              SERIAL PRIMARY KEY,
  user_id         INTEGER     NOT NULL REFERENCES users(id)   ON DELETE CASCADE,
  course_id       INTEGER     NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  progress        INTEGER     NOT NULL DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
  completed       BOOLEAN     NOT NULL DEFAULT false,
  enrolled_at     TIMESTAMP   NOT NULL DEFAULT NOW(),
  enrollment_type VARCHAR(20) NOT NULL DEFAULT 'self',
  UNIQUE (user_id, course_id)
);

CREATE INDEX idx_enrollments_user   ON enrollments (user_id);
CREATE INDEX idx_enrollments_course ON enrollments (course_id);

-- Lesson completions ---------------------------------------------------------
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

-- Organizations --------------------------------------------------------------
CREATE TABLE organizations (
  id         SERIAL PRIMARY KEY,
  name       TEXT        NOT NULL,
  address    TEXT,
  code       VARCHAR(20) UNIQUE NOT NULL,
  admin_id   INTEGER     NOT NULL REFERENCES users(id),
  logo_url   TEXT,
  created_at TIMESTAMP   NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_organizations_code     ON organizations (code);
CREATE INDEX idx_organizations_admin_id ON organizations (admin_id);

-- Organization membership ----------------------------------------------------
CREATE TABLE organization_members (
  user_id         INTEGER     NOT NULL REFERENCES users(id)         ON DELETE CASCADE,
  organization_id INTEGER     NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  role            VARCHAR(20) NOT NULL DEFAULT 'student',
  joined_at       TIMESTAMP   NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, organization_id)
);

CREATE INDEX idx_org_members_org ON organization_members (organization_id);

-- Groups ---------------------------------------------------------------------
CREATE TABLE groups (
  id              SERIAL PRIMARY KEY,
  name            TEXT      NOT NULL,
  organization_id INTEGER   NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  created_by      INTEGER   REFERENCES users(id),
  created_at      TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_groups_org ON groups (organization_id);

CREATE TABLE group_members (
  group_id INTEGER NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  user_id  INTEGER NOT NULL REFERENCES users(id)  ON DELETE CASCADE,
  PRIMARY KEY (group_id, user_id)
);

CREATE INDEX idx_group_members_group ON group_members (group_id);
CREATE INDEX idx_group_members_user  ON group_members (user_id);

CREATE TABLE group_courses (
  group_id    INTEGER   NOT NULL REFERENCES groups(id)  ON DELETE CASCADE,
  course_id   INTEGER   NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  assigned_at TIMESTAMP NOT NULL DEFAULT NOW(),
  PRIMARY KEY (group_id, course_id)
);

-- Group invitations ----------------------------------------------------------
CREATE TABLE group_invitations (
  id         SERIAL PRIMARY KEY,
  group_id   INTEGER     NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  invited_by INTEGER     NOT NULL REFERENCES users(id)  ON DELETE CASCADE,
  invitee_id INTEGER     NOT NULL REFERENCES users(id)  ON DELETE CASCADE,
  status     VARCHAR(20) NOT NULL DEFAULT 'pending'
               CHECK (status IN ('pending', 'accepted', 'rejected', 'cancelled')),
  created_at TIMESTAMP   NOT NULL DEFAULT NOW(),
  UNIQUE (group_id, invitee_id)
);

-- Diagnostic -----------------------------------------------------------------
CREATE TABLE diagnostic_questions (
  id         SERIAL PRIMARY KEY,
  statement  TEXT        NOT NULL,
  options    JSONB       NOT NULL,
  category   VARCHAR(50) NOT NULL,
  created_at TIMESTAMP   NOT NULL DEFAULT NOW()
);

CREATE TABLE diagnostic_results (
  id              SERIAL PRIMARY KEY,
  user_id         INTEGER   NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id     INTEGER   NOT NULL REFERENCES diagnostic_questions(id),
  is_correct      BOOLEAN   NOT NULL,
  taken_at        TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, question_id)
);


-- ═══════════════════════════════════════════════════════════════════════════
-- 3. SEED DATA
-- Todas las INSERTs usan ON CONFLICT … DO NOTHING para ser re-ejecutables.
-- Passwords: bcrypt hash de "Test@1234" para admin/teachers y "Student@1234"
-- para estudiantes.
-- ═══════════════════════════════════════════════════════════════════════════

-- ─── Users ──────────────────────────────────────────────────────────────────

INSERT INTO users (name, username, email, password, role, school, user_type) VALUES
  ('Sebastian Alejandro Quintero Garza', 'SebastianQ',   'sebastianqg113@gmail.com',                '$2b$10$KcT5HSs8CE3FEpE1fIVIve1yNZ2/t839ab3QxEKw0H9up1SZOsRXG', 'student', 'CBTIS 271', 'organizational'),
  ('Lucía Ramírez Torres',               'LuciaAdmin',   'lucia.ramirez@cbtis271.edu.mx',           '$2b$10$Zjq1QyBbR9FNklTIzrwHlOCl9U3BpuI.4i7EyXpBDqnbWXS3WeCXe', 'admin',   'CBTIS 271', 'organizational'),
  ('Profesor Martín Herrera Vega',       'ProfeMartin',  'martin.herrera@cbtis271.edu.mx',          '$2b$10$nX3kPb8eYpLqZ7CJF2sGuuRl4oqSTxwUyHB0Fl.BVPF2GCrJLWvhi', 'teacher', 'CBTIS 271', 'organizational'),
  ('Profesora Valeria Soto Campos',      'ProfeValeria', 'valeria.soto@cbtis271.edu.mx',            '$2b$10$nX3kPb8eYpLqZ7CJF2sGuuRl4oqSTxwUyHB0Fl.BVPF2GCrJLWvhi', 'teacher', 'CBTIS 271', 'organizational'),
  ('Carlos Eduardo Mendoza Ruiz',        'CarlosMR',     'carlos.mendoza@alumno.cbtis271.edu.mx',   '$2b$10$feLN4m3aoXpxt8HmOcJEAuVgsWmPAWJX4p/9zN.nj6q0iftur5c7q', 'student', 'CBTIS 271', 'organizational'),
  ('Fernanda López Castillo',            'FerLopez',     'fernanda.lopez@alumno.cbtis271.edu.mx',   '$2b$10$feLN4m3aoXpxt8HmOcJEAuVgsWmPAWJX4p/9zN.nj6q0iftur5c7q', 'student', 'CBTIS 271', 'organizational'),
  ('Emiliano Torres Alvarado',           'EmiTorres',    'emiliano.torres@alumno.cbtis271.edu.mx',  '$2b$10$feLN4m3aoXpxt8HmOcJEAuVgsWmPAWJX4p/9zN.nj6q0iftur5c7q', 'student', 'CBTIS 271', 'organizational'),
  ('Sofía Martínez Gutiérrez',           'SofiaMtz',     'sofia.martinez@alumno.cbtis271.edu.mx',   '$2b$10$feLN4m3aoXpxt8HmOcJEAuVgsWmPAWJX4p/9zN.nj6q0iftur5c7q', 'student', 'CBTIS 271', 'organizational'),
  ('Alejandro Vargas Sánchez',           'AlejVargas',   'alejandro.vargas@alumno.cbtis271.edu.mx', '$2b$10$feLN4m3aoXpxt8HmOcJEAuVgsWmPAWJX4p/9zN.nj6q0iftur5c7q', 'student', 'CBTIS 271', 'organizational'),
  ('Daniela Cruz Morales',               'DaniCruz',     'daniela.cruz@alumno.cbtis271.edu.mx',     '$2b$10$feLN4m3aoXpxt8HmOcJEAuVgsWmPAWJX4p/9zN.nj6q0iftur5c7q', 'student', 'CBTIS 271', 'organizational'),
  ('Rodrigo Jiménez Flores',             'RodriJF',      'rodrigo.jimenez@alumno.cbtis271.edu.mx',  '$2b$10$feLN4m3aoXpxt8HmOcJEAuVgsWmPAWJX4p/9zN.nj6q0iftur5c7q', 'student', 'CBTIS 271', 'organizational'),
  ('Valentina Reyes Domínguez',          'ValeReyes',    'valentina.reyes@alumno.cbtis271.edu.mx',  '$2b$10$feLN4m3aoXpxt8HmOcJEAuVgsWmPAWJX4p/9zN.nj6q0iftur5c7q', 'student', 'CBTIS 271', 'organizational'),
  ('Diego Hernández Moreno',             'DiegoHM',      'diego.hernandez@alumno.cbtis271.edu.mx',  '$2b$10$feLN4m3aoXpxt8HmOcJEAuVgsWmPAWJX4p/9zN.nj6q0iftur5c7q', 'student', 'CBTIS 271', 'organizational'),
  ('Isabella Guerrero Pacheco',          'IsabellaGP',   'isabella.guerrero@alumno.cbtis271.edu.mx','$2b$10$feLN4m3aoXpxt8HmOcJEAuVgsWmPAWJX4p/9zN.nj6q0iftur5c7q', 'student', 'CBTIS 271', 'organizational'),
  ('Mateo Ramos Espinoza',               'MateoRE',      'mateo.ramos@alumno.cbtis271.edu.mx',      '$2b$10$feLN4m3aoXpxt8HmOcJEAuVgsWmPAWJX4p/9zN.nj6q0iftur5c7q', 'student', 'CBTIS 271', 'organizational'),
  ('Camila Núñez Ibarra',                'CamNunez',     'camila.nunez@alumno.cbtis271.edu.mx',     '$2b$10$feLN4m3aoXpxt8HmOcJEAuVgsWmPAWJX4p/9zN.nj6q0iftur5c7q', 'student', 'CBTIS 271', 'organizational'),
  ('Ana Sofía Delgado Ríos',             'AnaSDelgado',  'ana.delgado@gmail.com',                   '$2b$10$feLN4m3aoXpxt8HmOcJEAuVgsWmPAWJX4p/9zN.nj6q0iftur5c7q', 'student', 'Preparatoria Federal', 'independent'),
  ('Tomás Villanueva Contreras',         'TomasVC',      'tomas.villanueva@gmail.com',              '$2b$10$feLN4m3aoXpxt8HmOcJEAuVgsWmPAWJX4p/9zN.nj6q0iftur5c7q', 'student', 'CECYTE Tamaulipas',    'independent'),
  ('Roberto Núñez García',               'RobertoAdmin', 'roberto.nunez@cecyte02.edu.mx',           '$2b$10$Zjq1QyBbR9FNklTIzrwHlOCl9U3BpuI.4i7EyXpBDqnbWXS3WeCXe', 'admin',   'CECYTE 02', 'organizational'),
  ('Profesora Lourdes Martínez Real',    'ProfeLourdes', 'lourdes.martinez@cecyte02.edu.mx',        '$2b$10$nX3kPb8eYpLqZ7CJF2sGuuRl4oqSTxwUyHB0Fl.BVPF2GCrJLWvhi', 'teacher', 'CECYTE 02', 'organizational'),
  ('Mariana López Vargas',               'MarianaLV',    'mariana.lopez@alumno.cecyte02.edu.mx',    '$2b$10$feLN4m3aoXpxt8HmOcJEAuVgsWmPAWJX4p/9zN.nj6q0iftur5c7q', 'student', 'CECYTE 02', 'organizational'),
  ('Andrés Castro Vela',                 'AndresCV',     'andres.castro@alumno.cecyte02.edu.mx',    '$2b$10$feLN4m3aoXpxt8HmOcJEAuVgsWmPAWJX4p/9zN.nj6q0iftur5c7q', 'student', 'CECYTE 02', 'organizational')
ON CONFLICT (email) DO NOTHING;


-- ─── Courses (con objectives/requirements/target_audience completos) ────────

INSERT INTO courses (title, description, image_url, author, hours, level, category, is_published, objectives, requirements, target_audience, created_by) VALUES
(
  'Ecosistemas y Biodiversidad',
  'Explora los diferentes ecosistemas del planeta, comprende qué es la biodiversidad y por qué su conservación es urgente. Aprenderás sobre las redes tróficas, las especies indicadoras y las estrategias de protección que México y el mundo están implementando.',
  'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&q=80',
  'Dra. Elena Castillo Vega', 12, 'basico', 'biodiversidad', true,
  '["Identificar los componentes bióticos y abióticos de un ecosistema","Explicar los flujos de energía y los ciclos de materia en la naturaleza","Reconocer las amenazas principales a la biodiversidad global","Comprender la importancia de las Áreas Naturales Protegidas en México","Analizar el rol de México como país megadiverso"]'::jsonb,
  '["No se requieren conocimientos previos de ecología","Acceso a internet para videos y lecturas","Disposición para reflexionar sobre tu entorno natural"]'::jsonb,
  '["Estudiantes de bachillerato curiosos sobre el medio ambiente","Personas interesadas en la conservación de la naturaleza","Docentes que buscan material de apoyo en ecología"]'::jsonb,
  3
),
(
  'Cambio Climático: Causas, Efectos y Soluciones',
  'Entiende la ciencia detrás del cambio climático: efecto invernadero, gases de efecto invernadero, retroalimentaciones climáticas y los escenarios del IPCC. Analiza los impactos locales en México y las soluciones tecnológicas y políticas disponibles.',
  'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&q=80',
  'Dr. Arturo Mendoza Reyes', 16, 'intermedio', 'clima', true,
  '["Explicar la ciencia del efecto invernadero y los gases GEI","Distinguir entre clima y tiempo atmosférico","Analizar los impactos del cambio climático en México y Tamaulipas","Conocer el Acuerdo de París y las NDC mexicanas","Identificar acciones de mitigación y adaptación"]'::jsonb,
  '["Conocimientos básicos de ciencias naturales","Interés en problemáticas ambientales globales"]'::jsonb,
  '["Estudiantes preocupados por la crisis climática","Activistas ambientales en formación","Cualquier persona que quiera entender los reportes del IPCC"]'::jsonb,
  3
),
(
  'Energías Renovables y Transición Energética',
  'Descubre cómo la energía solar, eólica, hidroeléctrica y geotérmica están transformando el sistema energético global. Analiza costos, barreras y oportunidades de la transición energética en México.',
  'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800&q=80',
  'Ing. Roberto Sandoval Ríos', 18, 'intermedio', 'energia', true,
  '["Distinguir entre las distintas fuentes de energía renovable","Calcular el potencial solar y eólico de tu región","Entender la transición energética en México","Evaluar costos y beneficios de instalar paneles solares en casa","Conocer la regulación de generación distribuida con CFE"]'::jsonb,
  '["Nociones básicas de física (electricidad, energía)","Curiosidad por la innovación tecnológica"]'::jsonb,
  '["Estudiantes de bachillerato técnico interesados en energía","Familias considerando instalar paneles solares","Futuros ingenieros y tomadores de decisiones energéticas"]'::jsonb,
  4
),
(
  'Residuos Sólidos y Economía Circular',
  'Aprende el ciclo de vida de los productos, los problemas de la contaminación por residuos plásticos y electrónicos, y cómo la economía circular propone rediseñar los sistemas productivos para eliminar el desperdicio.',
  'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=800&q=80',
  'Mtra. Patricia Fuentes Lara', 10, 'basico', 'residuos', true,
  '["Comprender el ciclo de vida de los productos","Identificar los tipos de residuos urbanos en México","Aplicar los principios de la economía circular","Distinguir reciclaje, reutilización y compostaje","Diseñar acciones de reducción de residuos en tu comunidad"]'::jsonb,
  '["No se requieren conocimientos previos","Disposición para cambiar hábitos de consumo"]'::jsonb,
  '["Estudiantes interesados en sustentabilidad","Familias que quieren reducir su huella de residuos","Emprendedores con ideas de economía circular"]'::jsonb,
  4
),
(
  'Agua: El Recurso Más Valioso',
  'Estudia el ciclo hidrológico, la distribución del agua dulce en México y el mundo, las causas de la escasez hídrica y las estrategias de gestión sustentable del agua a nivel comunitario e industrial.',
  'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=800&q=80',
  'Dr. Jorge Peña Alcántara', 14, 'basico', 'agua', true,
  '["Entender el ciclo hidrológico global y regional","Identificar las causas de la escasez hídrica en México","Conocer técnicas de cosecha de agua de lluvia","Analizar la gestión sustentable del agua en agricultura","Reconocer el derecho humano al agua"]'::jsonb,
  '["Nociones básicas de geografía","Sensibilidad ante la problemática del agua"]'::jsonb,
  '["Estudiantes de zonas áridas o con estrés hídrico","Productores agrícolas y ganaderos","Cualquier persona que consume agua diariamente"]'::jsonb,
  3
),
(
  'Contaminación Atmosférica y Salud',
  'Curso avanzado sobre los contaminantes criterio, su origen, dispersión y efectos en la salud humana y los ecosistemas. Incluye análisis de datos de calidad del aire de Ciudad Victoria y estrategias de mitigación.',
  'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=800&q=80',
  'Dra. Carmen Rosas Linares', 20, 'avanzado', 'contaminacion', false,
  '["Identificar los contaminantes atmosféricos criterio","Interpretar índices de calidad del aire","Analizar datos de calidad del aire de tu ciudad","Distinguir efectos agudos y crónicos de la contaminación","Diseñar estrategias de mitigación a nivel personal y comunitario"]'::jsonb,
  '["Conocimientos de química básica","Acceso a datos de calidad del aire (apps o sitios web)"]'::jsonb,
  '["Estudiantes de carreras de salud o ambiente","Personas con padecimientos respiratorios o familiares","Activistas por la calidad del aire urbano"]'::jsonb,
  4
),
(
  'Océanos: El Gran Regulador del Planeta',
  'Conoce el papel de los océanos en la regulación climática, la importancia de los arrecifes coralinos y los manglares, y el creciente problema de la contaminación marina por plásticos.',
  'https://images.unsplash.com/photo-1530653333484-8c3d96d28b7c?w=800&q=80',
  'Dra. Mariana Cisneros Olvera', 12, 'intermedio', 'oceanos', true,
  '["Comprender el rol de los océanos en el clima global","Identificar los principales ecosistemas marinos de México","Conocer las amenazas a los océanos y sus consecuencias","Analizar el ciclo del carbono oceánico","Proponer acciones personales para proteger el océano"]'::jsonb,
  '["Conocimientos básicos de geografía","Interés por la vida marina"]'::jsonb,
  '["Estudiantes interesados en ciencias marinas","Habitantes de zonas costeras","Activistas contra la contaminación por plásticos"]'::jsonb,
  3
),
(
  'Suelos: La Piel Viva de la Tierra',
  'Estudia la formación, composición y degradación de los suelos. Aprende sobre erosión, desertificación y técnicas regenerativas para mantener suelos sanos y productivos.',
  'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=80',
  'Ing. Agr. Felipe Rangel Méndez', 10, 'basico', 'suelos', true,
  '["Comprender cómo se forma el suelo y sus componentes","Identificar tipos de suelo y sus usos","Reconocer las causas de la erosión y desertificación","Aplicar técnicas de conservación de suelos","Entender la salud del suelo como base de la seguridad alimentaria"]'::jsonb,
  '["No se requieren conocimientos previos","Interés en agricultura o jardinería"]'::jsonb,
  '["Pequeños productores agrícolas","Estudiantes de bachillerato técnico agropecuario","Personas que quieren iniciar un huerto urbano"]'::jsonb,
  3
),
(
  'Agroecología y Agricultura Sustentable',
  'Aprende los principios de la agroecología, las técnicas de policultivo, la importancia de las semillas nativas y cómo producir alimentos sin destruir el ecosistema.',
  'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?w=800&q=80',
  'Mtro. Juan Pablo Aguilar Téllez', 14, 'intermedio', 'agroecologia', true,
  '["Conocer los principios y prácticas agroecológicas","Distinguir agroecología de agricultura convencional","Diseñar un huerto familiar agroecológico","Valorar la diversidad de semillas nativas mexicanas","Identificar políticas públicas que apoyan la transición agroecológica"]'::jsonb,
  '["Curso 8 (Suelos) recomendado pero no obligatorio","Disposición práctica para experimentar"]'::jsonb,
  '["Productores rurales y urbanos","Estudiantes de agronomía","Familias interesadas en autosuficiencia alimentaria"]'::jsonb,
  4
),
(
  'Sostenibilidad Urbana y Ciudades Verdes',
  'Examina cómo las ciudades pueden reducir su huella ecológica mediante movilidad sustentable, edificios verdes, áreas naturales urbanas y gestión inteligente de recursos.',
  'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=800&q=80',
  'Arq. Daniela Romero Aldaba', 16, 'intermedio', 'ciudades', true,
  '["Analizar el metabolismo urbano y su huella ecológica","Conocer estrategias de movilidad sustentable","Identificar elementos de un edificio verde","Comprender el papel de los espacios verdes urbanos","Proponer mejoras sustentables para tu ciudad"]'::jsonb,
  '["Vivir o haber visitado una ciudad media o grande","Interés en urbanismo y planeación"]'::jsonb,
  '["Estudiantes de arquitectura y urbanismo","Ciudadanos activos en su colonia o ciudad","Tomadores de decisiones municipales"]'::jsonb,
  4
),
(
  'Legislación Ambiental en México',
  'Conoce el marco legal ambiental mexicano: LGEEPA, Ley General de Cambio Climático, Ley de Aguas, normas oficiales mexicanas y los procedimientos para denunciar daño ambiental.',
  'https://images.unsplash.com/photo-1589994965851-a8f479c573a9?w=800&q=80',
  'Lic. Esteban Vega Romero', 18, 'avanzado', 'legislacion', true,
  '["Identificar las leyes ambientales más relevantes de México","Conocer las atribuciones de SEMARNAT, PROFEPA y CONAGUA","Distinguir entre Manifestación de Impacto Ambiental y Estudio de Riesgo","Saber cómo presentar una denuncia popular","Analizar casos jurídicos ambientales emblemáticos"]'::jsonb,
  '["Lectura comprensiva de textos legales","Interés por la defensa del medio ambiente"]'::jsonb,
  '["Estudiantes de derecho con enfoque ambiental","Activistas y defensores del territorio","Empresarios que necesitan cumplir normativa ambiental"]'::jsonb,
  4
),
(
  'Huella de Carbono y Consumo Responsable',
  'Calcula tu huella de carbono personal, identifica los hábitos de mayor impacto y aprende estrategias prácticas para reducir tus emisiones desde la alimentación, el transporte y el consumo.',
  'https://images.unsplash.com/photo-1473773508845-188df298d2d1?w=800&q=80',
  'Mtra. Isabel Chávez Trejo', 8, 'basico', 'huella_carbono', true,
  '["Calcular tu huella de carbono personal","Identificar las categorías de mayor impacto en tu estilo de vida","Distinguir entre compensación y reducción de emisiones","Aplicar estrategias prácticas de reducción","Influir positivamente en tu entorno familiar y social"]'::jsonb,
  '["Acceso a calculadoras de huella de carbono","Disposición para revisar tus hábitos"]'::jsonb,
  '["Cualquier persona interesada en reducir su impacto","Familias que quieren un estilo de vida más sustentable","Profesionales del consumo responsable"]'::jsonb,
  3
);


-- ─── Lessons & course_lessons ───────────────────────────────────────────────
-- Cada curso tiene un mix de lecciones (lectures + videos + quizzes).
-- Los IDs de lecciones se asignan secuencialmente.

-- Course 1: Ecosistemas y Biodiversidad (lessons 1-5)
INSERT INTO lessons (category, lesson_content, created_by) VALUES
('lecture', '{"title":"¿Qué es un ecosistema?","rawContent":[{"type":"paragraph","text":"Un ecosistema es el sistema formado por un conjunto de organismos vivos (biocenosis) y el medio físico donde se relacionan (biotopo). El término fue acuñado por Arthur Tansley en 1935."},{"type":"heading","text":"Componentes"},{"type":"list","items":["Productores: organismos fotosintéticos.","Consumidores: herbívoros, carnívoros, omnívoros.","Descomponedores: hongos y bacterias.","Detritívoros: lombrices, milpiés."]},{"type":"callout","text":"México es uno de los 12 países megadiversos del mundo, con el 10-12% de las especies en apenas el 1.5% de la superficie terrestre."}]}', 3),
('video', '{"title":"Documental: Los ecosistemas del planeta","rawContent":"https://www.youtube.com/embed/GK_vRtHJZu4"}', 3),
('lecture', '{"title":"Biodiversidad: qué es y por qué importa","rawContent":[{"type":"paragraph","text":"La biodiversidad es la variedad de vida a todos sus niveles: genes, especies y ecosistemas. Resultado de 3.8 mil millones de años de evolución."},{"type":"heading","text":"Tres niveles"},{"type":"list","items":["Diversidad genética: variación dentro de una especie.","Diversidad de especies: número total en un área.","Diversidad de ecosistemas: variedad de hábitats."]},{"type":"callout","text":"La extinción actual es 100-1000 veces mayor que la tasa natural. Es la Sexta Extinción Masiva, la primera causada por una sola especie."}]}', 3),
('lecture', '{"title":"Principales amenazas a la biodiversidad","rawContent":[{"type":"paragraph","text":"El Marco Global de Kunming-Montreal (2022) identifica cinco conductores directos de pérdida de biodiversidad."},{"type":"list","items":["Cambio de uso de suelo (principal).","Sobreexplotación.","Cambio climático.","Contaminación.","Especies invasoras."]},{"type":"callout","text":"En México, la CONANP administra 182 Áreas Naturales Protegidas que cubren el 12.9% del territorio nacional."}]}', 3),
('quiz', '{"title":"Evaluación: Ecosistemas y Biodiversidad","rawContent":[{"statement":"¿Cuál es el principal conductor de pérdida de biodiversidad según Kunming-Montreal 2022?","options":[{"answer":"Cambio climático","isCorrect":false},{"answer":"Cambio de uso de suelo","isCorrect":true},{"answer":"Especies invasoras","isCorrect":false},{"answer":"Plásticos","isCorrect":false}]},{"statement":"¿Qué % de energía se transfiere entre niveles tróficos (Ley del 10%)?","options":[{"answer":"10%","isCorrect":true},{"answer":"50%","isCorrect":false},{"answer":"25%","isCorrect":false},{"answer":"90%","isCorrect":false}]},{"statement":"¿Cómo se llama la variación genética dentro de una misma especie?","options":[{"answer":"Diversidad de ecosistemas","isCorrect":false},{"answer":"Diversidad de especies","isCorrect":false},{"answer":"Diversidad genética","isCorrect":true},{"answer":"Endemismo","isCorrect":false}]},{"statement":"¿En qué año Tansley acuñó el término ecosistema?","options":[{"answer":"1905","isCorrect":false},{"answer":"1935","isCorrect":true},{"answer":"1960","isCorrect":false},{"answer":"1972","isCorrect":false}]},{"statement":"¿Qué % del territorio mexicano está protegido por ANPs?","options":[{"answer":"5.2%","isCorrect":false},{"answer":"12.9%","isCorrect":true},{"answer":"22%","isCorrect":false},{"answer":"30%","isCorrect":false}]}]}', 3);

INSERT INTO course_lessons (course_id, lesson_id, numeric_order) VALUES
  (1,1,1),(1,2,2),(1,3,3),(1,4,4),(1,5,5) ON CONFLICT DO NOTHING;

-- Course 2: Cambio Climático (lessons 6-10)
INSERT INTO lessons (category, lesson_content, created_by) VALUES
('lecture', '{"title":"El efecto invernadero y los gases GEI","rawContent":[{"type":"paragraph","text":"El efecto invernadero es natural y necesario: los gases atmosféricos retienen radiación infrarroja, manteniendo la temperatura en +15°C. Sin él, sería -18°C."},{"type":"heading","text":"Principales GEI"},{"type":"list","items":["CO₂: combustión fósil y deforestación. Vida media 200 años.","CH₄: ganadería, arroz, rellenos. 28x más potente que CO₂.","N₂O: fertilizantes. 273x más potente.","HFCs, PFCs, SF₆: gases industriales."]},{"type":"callout","text":"En 2023 el CO₂ atmosférico alcanzó 424 ppm — el nivel más alto en 3 millones de años. En 1750 era de 280 ppm."}]}', 3),
('video', '{"title":"Cómo funciona el efecto invernadero","rawContent":"https://www.youtube.com/embed/oHvLlS_Sc54"}', 3),
('lecture', '{"title":"Impactos en México y Tamaulipas","rawContent":[{"type":"paragraph","text":"México es altamente vulnerable: extensión costera, agricultura de temporal, concentración poblacional. INECC proyecta +1.5°C a +4°C para 2100."},{"type":"heading","text":"Impactos regionales"},{"type":"list","items":["Huracanes más intensos en el Golfo.","Reducción de precipitaciones en el norte árido.","Olas de calor: Ciudad Victoria ya registra 45°C.","Pérdida de cobertura forestal en la Sierra Madre.","Impacto en cultivos de sorgo y maíz."]},{"type":"callout","text":"Tamaulipas tiene la segunda mayor extensión de manglar en México. Almacenan 4x más carbono que los bosques tropicales y protegen la costa de huracanes."}]}', 3),
('video', '{"title":"Consecuencias del cambio climático en América Latina","rawContent":"https://www.youtube.com/embed/zORv8wwiadQ"}', 3),
('quiz', '{"title":"Evaluación: Cambio Climático","rawContent":[{"statement":"¿Cuánto más potente es el CH₄ que el CO₂ en 100 años?","options":[{"answer":"7 veces","isCorrect":false},{"answer":"28 veces","isCorrect":true},{"answer":"80 veces","isCorrect":false},{"answer":"273 veces","isCorrect":false}]},{"statement":"¿Cuál era el CO₂ preindustrial (1750)?","options":[{"answer":"180 ppm","isCorrect":false},{"answer":"280 ppm","isCorrect":true},{"answer":"350 ppm","isCorrect":false},{"answer":"424 ppm","isCorrect":false}]},{"statement":"¿Meta del Acuerdo de París?","options":[{"answer":"3°C","isCorrect":false},{"answer":"Bien por debajo de 2°C, esforzándose por 1.5°C","isCorrect":true},{"answer":"Reducir 1°C","isCorrect":false},{"answer":"2-4°C","isCorrect":false}]},{"statement":"¿Por qué es valioso el manglar tamaulipeco?","options":[{"answer":"50% del O₂ regional","isCorrect":false},{"answer":"Hábitat exclusivo del jaguar","isCorrect":false},{"answer":"Almacena 4x más carbono y protege contra huracanes","isCorrect":true},{"answer":"Purifica el río San Fernando","isCorrect":false}]}]}', 3);

INSERT INTO course_lessons (course_id, lesson_id, numeric_order) VALUES
  (2,6,1),(2,7,2),(2,8,3),(2,9,4),(2,10,5) ON CONFLICT DO NOTHING;

-- Course 3: Energías Renovables (lessons 11-14)
INSERT INTO lessons (category, lesson_content, created_by) VALUES
('lecture', '{"title":"Panorama energético global","rawContent":[{"type":"paragraph","text":"Los combustibles fósiles aportan el 80% de la energía primaria mundial y el 73% de las emisiones de GEI. La transición energética es la transformación hacia fuentes limpias."},{"type":"heading","text":"Estado de las renovables"},{"type":"paragraph","text":"En 2023 las renovables superaron el 30% de la generación eléctrica global. La solar fotovoltaica es la tecnología más barata de generación eléctrica en la historia."},{"type":"list","items":["Solar fotovoltaica: $0.03 USD/kWh.","Eólica terrestre y marina.","Hidroeléctrica: mayor fuente renovable.","Geotérmica: México es 5° productor mundial.","Biomasa y biogás."]},{"type":"callout","text":"El norte de México recibe más de 5.5 kWh/m²/día — comparable con el Sahara. Tamaulipas tiene alto potencial eólico en la costa."}]}', 4),
('video', '{"title":"¿Cómo funciona un panel solar?","rawContent":"https://www.youtube.com/embed/xKxrkht7CpY"}', 4),
('lecture', '{"title":"Solar fotovoltaica: aplicaciones","rawContent":[{"type":"paragraph","text":"Las celdas convierten luz solar en electricidad por efecto fotoeléctrico. Una celda de silicio genera 0.5-0.6V; los módulos forman arreglos."},{"type":"list","items":["Sistemas aislados (off-grid): con baterías para zonas rurales.","Interconectados (on-grid): venden excedentes mediante net metering.","Híbridos: red + baterías para resiliencia.","Plantas a escala: parques de cientos de MW."]},{"type":"callout","text":"Un sistema de 3 kWp puede reducir la factura eléctrica entre 70% y 100% en una vivienda mexicana típica."}]}', 4),
('quiz', '{"title":"Evaluación: Energías Renovables","rawContent":[{"statement":"¿% de renovables en generación eléctrica global 2023?","options":[{"answer":"Más del 30%","isCorrect":true},{"answer":"Más del 50%","isCorrect":false},{"answer":"~15%","isCorrect":false},{"answer":"<10%","isCorrect":false}]},{"statement":"¿Qué efecto físico aprovecha la celda fotovoltaica?","options":[{"answer":"Joule","isCorrect":false},{"answer":"Coriolis","isCorrect":false},{"answer":"Fotoeléctrico","isCorrect":true},{"answer":"Doppler","isCorrect":false}]},{"statement":"¿Posición de México en geotermia mundial?","options":[{"answer":"2°","isCorrect":false},{"answer":"5°","isCorrect":true},{"answer":"10°","isCorrect":false},{"answer":"15°","isCorrect":false}]}]}', 4);

INSERT INTO course_lessons (course_id, lesson_id, numeric_order) VALUES
  (3,11,1),(3,12,2),(3,13,3),(3,14,4) ON CONFLICT DO NOTHING;

-- Course 4: Residuos Sólidos (lessons 15-18)
INSERT INTO lessons (category, lesson_content, created_by) VALUES
('lecture', '{"title":"El problema global de los residuos","rawContent":[{"type":"paragraph","text":"El mundo genera 2,100 millones de toneladas/año. Solo 13.5% se recicla, 5.5% se composta. El resto va a rellenos, basureros, incineración o el ambiente."},{"type":"heading","text":"Composición urbana en México"},{"type":"list","items":["Orgánicos: 52%.","Papel y cartón: 14%.","Plásticos: 11%.","Vidrio: 6%.","Metales: 3%.","Otros: 14%."]},{"type":"callout","text":"México genera 120,000 t/día. Solo el 10% se recicla formalmente. Los pepenadores informales (100,000 personas) hacen la mayor parte sin protección social."}]}', 4),
('video', '{"title":"Economía circular: De la cuna a la cuna","rawContent":"https://www.youtube.com/embed/zCRKvDyyHmI"}', 4),
('lecture', '{"title":"Economía circular: principios","rawContent":[{"type":"paragraph","text":"La economía circular rediseña los sistemas productivos para que los materiales permanezcan en uso. Contrasta con: extraer → fabricar → usar → tirar."},{"type":"heading","text":"Tres principios (Ellen MacArthur)"},{"type":"list","items":["Eliminar residuos desde el diseño.","Mantener productos y materiales en uso.","Regenerar sistemas naturales."]},{"type":"callout","text":"Fairphone fabrica teléfonos modulares para durar 10 años, con piezas intercambiables sin herramientas. Ejemplo de diseño circular económicamente viable."}]}', 4),
('quiz', '{"title":"Evaluación: Residuos y Economía Circular","rawContent":[{"statement":"¿% de residuos urbanos globales que se recicla?","options":[{"answer":"13.5%","isCorrect":true},{"answer":"35%","isCorrect":false},{"answer":"50%","isCorrect":false},{"answer":"5%","isCorrect":false}]},{"statement":"¿Residuo más abundante en México?","options":[{"answer":"Plásticos","isCorrect":false},{"answer":"Orgánicos","isCorrect":true},{"answer":"Papel","isCorrect":false},{"answer":"Metales","isCorrect":false}]},{"statement":"¿Cuál describe mejor la economía circular?","options":[{"answer":"Extraer-fabricar-usar-tirar","isCorrect":false},{"answer":"Reducir-reusar-reciclar","isCorrect":false},{"answer":"Rediseñar para eliminar residuos, mantener materiales en uso y regenerar sistemas naturales","isCorrect":true},{"answer":"Compensar con reforestación","isCorrect":false}]}]}', 4);

INSERT INTO course_lessons (course_id, lesson_id, numeric_order) VALUES
  (4,15,1),(4,16,2),(4,17,3),(4,18,4) ON CONFLICT DO NOTHING;

-- Course 5: Agua (lessons 19-22)
INSERT INTO lessons (category, lesson_content, created_by) VALUES
('lecture', '{"title":"Ciclo hidrológico y distribución del agua dulce","rawContent":[{"type":"paragraph","text":"El 97.5% del agua es salada. Del 2.5% dulce, el 68.7% está en glaciares, el 30.1% en acuíferos, y apenas el 0.3% en ríos y lagos accesibles."},{"type":"list","items":["Evaporación y transpiración: 86% en océanos.","Condensación y precipitación.","Escorrentía e infiltración.","Almacenamiento en glaciares, lagos, acuíferos."]},{"type":"callout","text":"El acuífero del Valle de Juárez (Tamaulipas-Coahuila) perdió 40% de su nivel histórico en 30 años por sobre-extracción agrícola."}]}', 3),
('video', '{"title":"La crisis global del agua — DW","rawContent":"https://www.youtube.com/embed/FCBgzQlSCNI"}', 3),
('lecture', '{"title":"Escasez hídrica y gestión sustentable","rawContent":[{"type":"paragraph","text":"Más de 2 mil millones de personas viven con escasez. Para 2050, 3,300-5,600 millones vivirán con estrés hídrico severo."},{"type":"list","items":["Eficiencia en riego: México destina 75% del agua a agricultura. Goteo reduce hasta 50%.","Cosecha de lluvia: obligatorio en construcciones nuevas en CDMX.","Reúso: Israel reúsa 87% de aguas residuales.","Tarifas progresivas."]},{"type":"callout","text":"El derecho humano al agua fue reconocido por la ONU en 2010 y por México en el Art. 4° constitucional en 2012."}]}', 3),
('quiz', '{"title":"Evaluación: El Recurso Agua","rawContent":[{"statement":"¿% de agua dulce en ríos y lagos accesibles?","options":[{"answer":"2.5%","isCorrect":false},{"answer":"30%","isCorrect":false},{"answer":"0.3%","isCorrect":true},{"answer":"10%","isCorrect":false}]},{"statement":"¿Sector que consume más agua en México?","options":[{"answer":"Doméstico","isCorrect":false},{"answer":"Industrial","isCorrect":false},{"answer":"Agrícola","isCorrect":true},{"answer":"Energético","isCorrect":false}]},{"statement":"¿Año del reconocimiento del derecho humano al agua por ONU?","options":[{"answer":"2000","isCorrect":false},{"answer":"2010","isCorrect":true},{"answer":"2015","isCorrect":false},{"answer":"2020","isCorrect":false}]}]}', 3);

INSERT INTO course_lessons (course_id, lesson_id, numeric_order) VALUES
  (5,19,1),(5,20,2),(5,21,3),(5,22,4) ON CONFLICT DO NOTHING;

-- Course 6: Contaminación Atmosférica (DRAFT, 1 lesson, lesson 23)
INSERT INTO lessons (category, lesson_content, created_by) VALUES
('lecture', '{"title":"Contaminantes atmosféricos criterio","rawContent":[{"type":"paragraph","text":"La NOM-020-SSA1 establece los contaminantes criterio en México: O₃, NO₂, SO₂, CO, PM10, PM2.5 y Pb. Cada uno tiene umbrales máximos para proteger la salud."},{"type":"list","items":["O₃ (ozono troposférico): irritante respiratorio.","PM2.5: penetra hasta los alveolos pulmonares.","NO₂: precursor de smog fotoquímico.","CO: afecta el transporte de O₂ en sangre.","Pb (plomo): neurotóxico, especialmente en niños."]},{"type":"callout","text":"Ciudad Victoria registra picos de PM2.5 superiores a 35 µg/m³ en invierno, excediendo el umbral diario de la OMS (15 µg/m³)."}]}', 4);

INSERT INTO course_lessons (course_id, lesson_id, numeric_order) VALUES
  (6,23,1) ON CONFLICT DO NOTHING;

-- Course 7: Océanos (lessons 24-26)
INSERT INTO lessons (category, lesson_content, created_by) VALUES
('lecture', '{"title":"Los océanos como regulador climático","rawContent":[{"type":"paragraph","text":"Los océanos absorben aproximadamente el 25% del CO₂ antropogénico y más del 90% del calor extra atrapado por gases de efecto invernadero."},{"type":"heading","text":"Consecuencias del exceso de CO₂"},{"type":"list","items":["Acidificación oceánica: pH bajó 0.1 desde la era preindustrial.","Blanqueamiento de corales.","Pérdida de plancton calcáreo.","Cambios en corrientes marinas."]},{"type":"callout","text":"México tiene la segunda barrera de arrecifes más grande del mundo (Mesoamericana), en peligro por el blanqueamiento."}]}', 3),
('video', '{"title":"Plástico en los océanos","rawContent":"https://www.youtube.com/embed/HQTUWK7CM-Y"}', 3),
('quiz', '{"title":"Evaluación: Océanos","rawContent":[{"statement":"¿Qué % del calor extra capturan los océanos?","options":[{"answer":"~10%","isCorrect":false},{"answer":"~25%","isCorrect":false},{"answer":"Más del 90%","isCorrect":true},{"answer":"~50%","isCorrect":false}]},{"statement":"¿Cuál es la segunda barrera de arrecifes más grande?","options":[{"answer":"Australiana","isCorrect":false},{"answer":"Mesoamericana","isCorrect":true},{"answer":"Caribeña","isCorrect":false},{"answer":"Filipina","isCorrect":false}]}]}', 3);

INSERT INTO course_lessons (course_id, lesson_id, numeric_order) VALUES
  (7,24,1),(7,25,2),(7,26,3) ON CONFLICT DO NOTHING;

-- Course 8: Suelos (lessons 27-29)
INSERT INTO lessons (category, lesson_content, created_by) VALUES
('lecture', '{"title":"Cómo se forma el suelo","rawContent":[{"type":"paragraph","text":"El suelo es la capa superficial de la corteza terrestre, mezcla de minerales, materia orgánica, agua, aire y organismos vivos. Tarda cientos a miles de años en formarse 1 cm."},{"type":"list","items":["Horizonte O: hojarasca y materia orgánica.","Horizonte A: capa fértil, raíces y microorganismos.","Horizonte B: minerales lavados desde arriba.","Horizonte C: roca madre fragmentada."]},{"type":"callout","text":"Una cucharada de suelo sano contiene más microorganismos que personas en la Tierra."}]}', 4),
('lecture', '{"title":"Erosión y desertificación","rawContent":[{"type":"paragraph","text":"México pierde 1.1 millones de hectáreas/año por erosión. La desertificación afecta el 64% del territorio nacional, sobre todo en el norte."},{"type":"list","items":["Erosión hídrica: lluvia arrastra suelo.","Erosión eólica: viento en zonas áridas.","Salinización: sobreirrigación agrícola.","Compactación: pisoteo de ganado."]}]}', 4),
('quiz', '{"title":"Evaluación: Suelos","rawContent":[{"statement":"¿Cuánto tarda en formarse 1 cm de suelo?","options":[{"answer":"1-5 años","isCorrect":false},{"answer":"10-50 años","isCorrect":false},{"answer":"Cientos a miles de años","isCorrect":true},{"answer":"1 millón de años","isCorrect":false}]},{"statement":"¿% del territorio mexicano afectado por desertificación?","options":[{"answer":"24%","isCorrect":false},{"answer":"44%","isCorrect":false},{"answer":"64%","isCorrect":true},{"answer":"84%","isCorrect":false}]}]}', 4);

INSERT INTO course_lessons (course_id, lesson_id, numeric_order) VALUES
  (8,27,1),(8,28,2),(8,29,3) ON CONFLICT DO NOTHING;

-- Course 9: Agroecología (lessons 30-32)
INSERT INTO lessons (category, lesson_content, created_by) VALUES
('lecture', '{"title":"Principios de la agroecología","rawContent":[{"type":"paragraph","text":"La agroecología aplica principios ecológicos al diseño y manejo de sistemas alimentarios sustentables. La FAO la reconoce como vía para la transformación de los sistemas agroalimentarios."},{"type":"list","items":["Diversidad: policultivos y rotaciones.","Sinergias entre cultivos, animales y suelo.","Eficiencia en el uso de recursos.","Reciclaje de nutrientes.","Resiliencia frente al cambio climático."]},{"type":"callout","text":"La milpa mesoamericana (maíz-frijol-calabaza) es un ejemplo milenario de agroecología: simbiosis nutricional, control natural de plagas y biodiversidad."}]}', 4),
('video', '{"title":"Agroecología en México","rawContent":"https://www.youtube.com/embed/RNl_RrgkVbU"}', 4),
('quiz', '{"title":"Evaluación: Agroecología","rawContent":[{"statement":"¿Qué cultivos componen la milpa mesoamericana?","options":[{"answer":"Maíz, frijol, calabaza","isCorrect":true},{"answer":"Maíz, trigo, soya","isCorrect":false},{"answer":"Frijol, chile, tomate","isCorrect":false},{"answer":"Maíz, arroz, papa","isCorrect":false}]},{"statement":"¿Cuál NO es un principio agroecológico?","options":[{"answer":"Diversidad","isCorrect":false},{"answer":"Monocultivos extensivos","isCorrect":true},{"answer":"Reciclaje de nutrientes","isCorrect":false},{"answer":"Resiliencia climática","isCorrect":false}]}]}', 4);

INSERT INTO course_lessons (course_id, lesson_id, numeric_order) VALUES
  (9,30,1),(9,31,2),(9,32,3) ON CONFLICT DO NOTHING;

-- Course 10: Ciudades Verdes (lessons 33-35)
INSERT INTO lessons (category, lesson_content, created_by) VALUES
('lecture', '{"title":"Metabolismo urbano","rawContent":[{"type":"paragraph","text":"Las ciudades ocupan 3% del territorio pero consumen 75% de los recursos globales y generan 70% de las emisiones de GEI."},{"type":"list","items":["Entradas: energía, agua, alimentos, materiales.","Salidas: residuos, emisiones, calor.","Stocks: edificios, infraestructura, vegetación.","Ciudades circulares minimizan entradas y salidas."]}]}', 4),
('lecture', '{"title":"Movilidad sustentable","rawContent":[{"type":"paragraph","text":"La pirámide de movilidad invertida prioriza peatones, ciclistas y transporte público sobre el automóvil particular."},{"type":"list","items":["Ciclovías protegidas.","Sistemas BRT y metro.","Calmado de tráfico.","Electromovilidad para flotas y taxis.","Calles compartidas y zonas peatonales."]},{"type":"callout","text":"El Metrobús de la CDMX evita la emisión de 122,000 t CO₂/año comparado con el escenario sin BRT."}]}', 4),
('quiz', '{"title":"Evaluación: Ciudades Verdes","rawContent":[{"statement":"¿% de emisiones globales de GEI generadas por ciudades?","options":[{"answer":"30%","isCorrect":false},{"answer":"50%","isCorrect":false},{"answer":"70%","isCorrect":true},{"answer":"90%","isCorrect":false}]},{"statement":"¿Quién está en la cúspide de la pirámide de movilidad?","options":[{"answer":"Automóviles","isCorrect":false},{"answer":"Peatones","isCorrect":true},{"answer":"Transporte público","isCorrect":false},{"answer":"Ciclistas","isCorrect":false}]}]}', 4);

INSERT INTO course_lessons (course_id, lesson_id, numeric_order) VALUES
  (10,33,1),(10,34,2),(10,35,3) ON CONFLICT DO NOTHING;

-- Course 11: Legislación Ambiental (lessons 36-37)
INSERT INTO lessons (category, lesson_content, created_by) VALUES
('lecture', '{"title":"Marco legal ambiental en México","rawContent":[{"type":"paragraph","text":"El Art. 4° constitucional garantiza el derecho a un medio ambiente sano. La LGEEPA (1988) es la ley marco. Existen leyes específicas para cambio climático, aguas, vida silvestre, residuos y bioseguridad."},{"type":"heading","text":"Instituciones clave"},{"type":"list","items":["SEMARNAT: rectora de política ambiental.","PROFEPA: aplica la ley y atiende denuncias.","CONAGUA: gestión del agua.","CONANP: áreas naturales protegidas.","INECC: investigación científica."]}]}', 4),
('quiz', '{"title":"Evaluación: Legislación Ambiental","rawContent":[{"statement":"¿En qué artículo constitucional se garantiza el derecho a un medio ambiente sano?","options":[{"answer":"Art. 1°","isCorrect":false},{"answer":"Art. 4°","isCorrect":true},{"answer":"Art. 27°","isCorrect":false},{"answer":"Art. 123°","isCorrect":false}]},{"statement":"¿Cuál institución atiende denuncias ambientales?","options":[{"answer":"SEMARNAT","isCorrect":false},{"answer":"PROFEPA","isCorrect":true},{"answer":"CONAGUA","isCorrect":false},{"answer":"INECC","isCorrect":false}]}]}', 4);

INSERT INTO course_lessons (course_id, lesson_id, numeric_order) VALUES
  (11,36,1),(11,37,2) ON CONFLICT DO NOTHING;

-- Course 12: Huella de Carbono (lessons 38-39)
INSERT INTO lessons (category, lesson_content, created_by) VALUES
('lecture', '{"title":"Tu huella de carbono personal","rawContent":[{"type":"paragraph","text":"La huella de carbono mide las toneladas de CO₂ equivalente que emite una persona, producto o actividad. El promedio mundial es 4.7 t CO₂/persona/año; en México 3.6; en EEUU 14.4."},{"type":"heading","text":"Categorías principales"},{"type":"list","items":["Transporte: 25-30%.","Alimentación: 15-20% (carne roja es la principal).","Vivienda: 20% (electricidad, gas).","Bienes y servicios: 25%.","Viajes aéreos: muy alto por vuelo."]},{"type":"callout","text":"Para limitar el calentamiento a 1.5°C, la huella per cápita global debe bajar a 2.3 t CO₂/año para 2030."}]}', 3),
('quiz', '{"title":"Evaluación: Huella de Carbono","rawContent":[{"statement":"¿Huella per cápita promedio en México?","options":[{"answer":"1.2 t","isCorrect":false},{"answer":"3.6 t","isCorrect":true},{"answer":"7.5 t","isCorrect":false},{"answer":"14.4 t","isCorrect":false}]},{"statement":"¿Cuál categoría suele tener mayor impacto en transporte familiar?","options":[{"answer":"Auto particular","isCorrect":true},{"answer":"Bicicleta","isCorrect":false},{"answer":"Caminar","isCorrect":false},{"answer":"Transporte público","isCorrect":false}]}]}', 3);

INSERT INTO course_lessons (course_id, lesson_id, numeric_order) VALUES
  (12,38,1),(12,39,2) ON CONFLICT DO NOTHING;


-- ─── Organizations ──────────────────────────────────────────────────────────

INSERT INTO organizations (name, address, code, admin_id) VALUES
  ('CBTIS 271 — Ciudad Victoria', 'Av. Ingenieros s/n, Ciudad Victoria, Tamaulipas', 'CBTIS271', 2),
  ('CECYTE 02 — Reynosa',         'Carretera Matamoros km 8, Reynosa, Tamaulipas',  'CECYTE02', 19)
ON CONFLICT (code) DO NOTHING;


-- ─── Organization members ──────────────────────────────────────────────────

INSERT INTO organization_members (user_id, organization_id, role) VALUES
  ( 2, 1, 'admin'),
  ( 3, 1, 'teacher'),
  ( 4, 1, 'teacher'),
  ( 1, 1, 'student'),
  ( 5, 1, 'student'),
  ( 6, 1, 'student'),
  ( 7, 1, 'student'),
  ( 8, 1, 'student'),
  ( 9, 1, 'student'),
  (10, 1, 'student'),
  (11, 1, 'student'),
  (12, 1, 'student'),
  (13, 1, 'student'),
  (14, 1, 'student'),
  (15, 1, 'student'),
  (16, 1, 'student'),
  (19, 2, 'admin'),
  (20, 2, 'teacher'),
  (21, 2, 'student'),
  (22, 2, 'student')
ON CONFLICT DO NOTHING;


-- ─── Groups ────────────────────────────────────────────────────────────────

INSERT INTO groups (name, organization_id, created_by) VALUES
  ('5°A Bachillerato Tecnológico', 1, 3),
  ('Club de Ecología',             1, 4),
  ('3°C Mañana',                   1, 3),
  ('6° Semestre',                  2, 20);


-- ─── Group members ─────────────────────────────────────────────────────────
-- El creador del grupo también se agrega como member (lógica del backend)

INSERT INTO group_members (group_id, user_id) VALUES
  (1, 3),(1, 1),(1, 5),(1, 6),(1, 7),(1, 8),
  (2, 4),(2, 1),(2,10),(2,12),(2,16),
  (3, 3),(3, 9),(3,11),(3,13),(3,14),(3,15),
  (4,20),(4,21),(4,22)
ON CONFLICT DO NOTHING;


-- ─── Group courses ─────────────────────────────────────────────────────────

INSERT INTO group_courses (group_id, course_id) VALUES
  (1, 1),(1, 2),(1, 3),
  (2, 4),(2, 5),(2, 9),
  (3, 2),(3, 12),
  (4, 10),(4, 11)
ON CONFLICT DO NOTHING;


-- ─── Group invitations ─────────────────────────────────────────────────────

INSERT INTO group_invitations (group_id, invited_by, invitee_id, status) VALUES
  (1,  3, 17, 'pending'),
  (4, 20, 18, 'pending')
ON CONFLICT DO NOTHING;


-- ─── Enrollments (progreso variado para mostrar dashboards realistas) ─────

INSERT INTO enrollments (user_id, course_id, progress, completed, enrollment_type) VALUES
  -- Sebastian (1)
  ( 1,  1, 100, true,  'assigned'),
  ( 1,  2,  60, false, 'assigned'),
  ( 1,  3,  25, false, 'assigned'),
  ( 1,  4,  50, false, 'assigned'),
  ( 1,  5,   0, false, 'assigned'),
  ( 1,  9,   0, false, 'assigned'),
  ( 1, 12,  50, false, 'self'),
  -- Grupo 1 — 5°A
  ( 5,  1,  80, false, 'assigned'),
  ( 5,  2,  40, false, 'assigned'),
  ( 5,  3,   0, false, 'assigned'),
  ( 6,  1, 100, true,  'assigned'),
  ( 6,  2, 100, true,  'assigned'),
  ( 6,  3,  50, false, 'assigned'),
  ( 7,  1,  20, false, 'assigned'),
  ( 7,  2,   0, false, 'assigned'),
  ( 7,  3,   0, false, 'assigned'),
  ( 8,  1,  60, false, 'assigned'),
  ( 8,  2,  20, false, 'assigned'),
  ( 8,  3,   0, false, 'assigned'),
  -- Grupo 2 — Club de Ecología
  (10,  4, 100, true,  'assigned'),
  (10,  5,  50, false, 'assigned'),
  (10,  9,   0, false, 'assigned'),
  (12,  4,  75, false, 'assigned'),
  (12,  5,  25, false, 'assigned'),
  (12,  9,   0, false, 'assigned'),
  (16,  4,  50, false, 'assigned'),
  (16,  5,   0, false, 'assigned'),
  (16,  9,   0, false, 'assigned'),
  -- Grupo 3 — 3°C
  ( 9,  2,  80, false, 'assigned'),
  ( 9, 12, 100, true,  'assigned'),
  (11,  2,  40, false, 'assigned'),
  (11, 12,  50, false, 'assigned'),
  (13,  2, 100, true,  'assigned'),
  (13, 12,  50, false, 'assigned'),
  (14,  2,  60, false, 'assigned'),
  (14, 12,  50, false, 'assigned'),
  (15,  2,  20, false, 'assigned'),
  (15, 12,   0, false, 'assigned'),
  -- Grupo 4 — CECYTE 6°
  (21, 10,  66, false, 'assigned'),
  (21, 11,  50, false, 'assigned'),
  (22, 10, 100, true,  'assigned'),
  (22, 11,  50, false, 'assigned'),
  -- Independientes
  (17,  1,  40, false, 'self'),
  (17,  4, 100, true,  'self'),
  (18,  3,  75, false, 'self'),
  (18,  7,  33, false, 'self')
ON CONFLICT DO NOTHING;


-- ─── Diagnostic questions (15 preguntas, 5 categorías) ─────────────────────

INSERT INTO diagnostic_questions (statement, options, category) VALUES
('¿Qué es la biodiversidad?',
 '[{"answer":"La variedad de seres vivos en sus distintos niveles","isCorrect":true},{"answer":"Solo el número de especies en un bosque","isCorrect":false},{"answer":"Una rama de la geología","isCorrect":false},{"answer":"Lo mismo que ecosistema","isCorrect":false}]'::jsonb,
 'biodiversidad'),
('¿Cuál es la principal causa de pérdida de biodiversidad?',
 '[{"answer":"Cambio de uso de suelo","isCorrect":true},{"answer":"Lluvia ácida","isCorrect":false},{"answer":"Cazadores únicamente","isCorrect":false},{"answer":"Tormentas eléctricas","isCorrect":false}]'::jsonb,
 'biodiversidad'),
('¿Qué porcentaje del territorio mexicano está protegido por ANPs?',
 '[{"answer":"Aproximadamente 13%","isCorrect":true},{"answer":"3%","isCorrect":false},{"answer":"30%","isCorrect":false},{"answer":"45%","isCorrect":false}]'::jsonb,
 'biodiversidad'),
('¿Qué causa el efecto invernadero?',
 '[{"answer":"Gases que retienen radiación infrarroja en la atmósfera","isCorrect":true},{"answer":"Solo la actividad solar","isCorrect":false},{"answer":"La rotación de la Tierra","isCorrect":false},{"answer":"Los volcanes únicamente","isCorrect":false}]'::jsonb,
 'clima'),
('¿Cuál es el principal gas de efecto invernadero por actividad humana?',
 '[{"answer":"Dióxido de carbono (CO₂)","isCorrect":true},{"answer":"Oxígeno","isCorrect":false},{"answer":"Nitrógeno","isCorrect":false},{"answer":"Argón","isCorrect":false}]'::jsonb,
 'clima'),
('¿Cuál es la meta del Acuerdo de París?',
 '[{"answer":"Limitar el calentamiento a 1.5–2°C","isCorrect":true},{"answer":"Eliminar todos los autos en 2030","isCorrect":false},{"answer":"Reforestar el Sahara","isCorrect":false},{"answer":"Bajar la temperatura a -5°C","isCorrect":false}]'::jsonb,
 'clima'),
('¿Cuál energía aprovecha el efecto fotoeléctrico?',
 '[{"answer":"Solar fotovoltaica","isCorrect":true},{"answer":"Hidráulica","isCorrect":false},{"answer":"Geotérmica","isCorrect":false},{"answer":"De biomasa","isCorrect":false}]'::jsonb,
 'energia'),
('¿Qué país es 5° productor mundial de energía geotérmica?',
 '[{"answer":"México","isCorrect":true},{"answer":"España","isCorrect":false},{"answer":"Argentina","isCorrect":false},{"answer":"Brasil","isCorrect":false}]'::jsonb,
 'energia'),
('¿Qué % de la generación eléctrica global representan las renovables (2023)?',
 '[{"answer":"Más del 30%","isCorrect":true},{"answer":"Más del 50%","isCorrect":false},{"answer":"Menos del 5%","isCorrect":false},{"answer":"Alrededor del 80%","isCorrect":false}]'::jsonb,
 'energia'),
('¿Qué es la economía circular?',
 '[{"answer":"Rediseñar productos para eliminar residuos","isCorrect":true},{"answer":"Tirar todo en círculos","isCorrect":false},{"answer":"Comprar más para reciclar más","isCorrect":false},{"answer":"Importar productos del extranjero","isCorrect":false}]'::jsonb,
 'residuos'),
('¿Cuál es el residuo más abundante en México?',
 '[{"answer":"Residuos orgánicos","isCorrect":true},{"answer":"Plásticos","isCorrect":false},{"answer":"Metales","isCorrect":false},{"answer":"Vidrio","isCorrect":false}]'::jsonb,
 'residuos'),
('¿Qué % de residuos urbanos se recicla globalmente?',
 '[{"answer":"Alrededor del 13%","isCorrect":true},{"answer":"50%","isCorrect":false},{"answer":"80%","isCorrect":false},{"answer":"95%","isCorrect":false}]'::jsonb,
 'residuos'),
('¿Qué % del agua de la Tierra es dulce y accesible en ríos y lagos?',
 '[{"answer":"Alrededor del 0.3%","isCorrect":true},{"answer":"30%","isCorrect":false},{"answer":"5%","isCorrect":false},{"answer":"50%","isCorrect":false}]'::jsonb,
 'agua'),
('¿Cuál sector consume más agua en México?',
 '[{"answer":"Agricultura","isCorrect":true},{"answer":"Industria","isCorrect":false},{"answer":"Doméstico","isCorrect":false},{"answer":"Energético","isCorrect":false}]'::jsonb,
 'agua'),
('¿En qué año se reconoció el derecho humano al agua por la ONU?',
 '[{"answer":"2010","isCorrect":true},{"answer":"1985","isCorrect":false},{"answer":"2000","isCorrect":false},{"answer":"2020","isCorrect":false}]'::jsonb,
 'agua');


-- ─── Lesson completions (consistentes con el progreso de los enrollments) ──

INSERT INTO lesson_completions (user_id, lesson_id, course_id) VALUES
  -- Sebastian: Ecosistemas completado (5/5)
  (1, 1, 1),(1, 2, 1),(1, 3, 1),(1, 4, 1),(1, 5, 1),
  -- Sebastian: Cambio Climático 60% (3/5)
  (1, 6, 2),(1, 7, 2),(1, 8, 2),
  -- Sebastian: Energías 25% (1/4)
  (1, 11, 3),
  -- Sebastian: Residuos 50% (2/4)
  (1, 15, 4),(1, 16, 4),
  -- Sebastian: Huella de Carbono 50% (1/2)
  (1, 38, 12),
  -- Fernanda (6): Ecosistemas y Cambio Climático completos
  (6, 1, 1),(6, 2, 1),(6, 3, 1),(6, 4, 1),(6, 5, 1),
  (6, 6, 2),(6, 7, 2),(6, 8, 2),(6, 9, 2),(6, 10, 2),
  (6, 11, 3),(6, 12, 3),
  -- Daniela (10): Residuos completo
  (10, 15, 4),(10, 16, 4),(10, 17, 4),(10, 18, 4),
  (10, 19, 5),(10, 20, 5),
  -- Andrés (22): Ciudades Verdes completo
  (22, 33, 10),(22, 34, 10),(22, 35, 10),
  (22, 36, 11)
ON CONFLICT DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════════════
-- Fin del seed. Estado final esperado:
--   22 usuarios (1 admin + 1 admin, 3 teachers, 17 students)
--   12 cursos (11 publicados, 1 borrador) con objectives/requirements/audience
--   39 lecciones | 38 course_lessons
--   2 organizaciones | 4 grupos | 2 invitaciones pendientes
--   46 inscripciones con progreso variado
--   15 preguntas diagnósticas | 27 lesson completions
-- ═══════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS users (
  id        SERIAL PRIMARY KEY,
  name      TEXT NOT NULL,
  username  TEXT UNIQUE NOT NULL,
  email     TEXT UNIQUE NOT NULL,
  password  TEXT NOT NULL,
  role      TEXT NOT NULL DEFAULT 'alumno',
  school    TEXT,
  profile_img TEXT,
  created_at TIMESTAMP DEFAULT NOW()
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

CREATE TABLE enrollments (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id), 
  course_id INTEGER REFERENCES courses(id),
  progress INTEGER DEFAULT 0,
  completed BOOLEAN DEFAULT false,
  enrolled_at TIMESTAMP DEFAULT NOW()
);

-- ─── Test Data ────────────────────────────────────────────────────────────────
-- Test user — password is: Test@1234
-- The hash was generated with bcrypt (10 salt rounds)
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

-- Courses have no unique constraint other than auto-generated id,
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

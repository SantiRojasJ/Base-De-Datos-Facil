/*
  Preparación del entorno - Ejercicios de Consultas SQL (BDD Fácil)
  Motor: PostgreSQL (PGlite en el navegador)

  Estructura y datos equivalentes a sql/preparacion-entorno-consultas.sql (SQL Server).
  PGlite no usa CREATE DATABASE ni USE: trabaja sobre la base activa de la instancia.
  El script es repetible: crea tablas solo si no existen e inserta cada fila solo una vez.
*/

CREATE TABLE IF NOT EXISTS carreras (
    id_carrera      INT          NOT NULL PRIMARY KEY,
    nombre_carrera  VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS alumnos (
    id_alumno   INT          NOT NULL PRIMARY KEY,
    nombre      VARCHAR(100) NOT NULL,
    id_carrera  INT          NULL,
    edad        INT          NOT NULL,
    CONSTRAINT fk_alumnos_carreras
        FOREIGN KEY (id_carrera) REFERENCES carreras(id_carrera)
);

CREATE TABLE IF NOT EXISTS materias (
    id_materia      INT          NOT NULL PRIMARY KEY,
    nombre_materia  VARCHAR(100) NOT NULL,
    id_carrera      INT          NOT NULL,
    CONSTRAINT fk_materias_carreras
        FOREIGN KEY (id_carrera) REFERENCES carreras(id_carrera)
);

INSERT INTO carreras (id_carrera, nombre_carrera) VALUES
    (1, 'Ingeniería en Sistemas'),
    (2, 'Sistemas de Información'),
    (3, 'Administración de Empresas'),
    (4, 'Contaduría Pública'),
    (5, 'Diseño Gráfico')
ON CONFLICT (id_carrera) DO NOTHING;

INSERT INTO alumnos (id_alumno, nombre, id_carrera, edad) VALUES
    (1,  'Ana López',        1,    21),
    (2,  'Bruno Díaz',       1,    23),
    (3,  'Carla Pérez',      1,    20),
    (4,  'Diego Torres',     1,    22),
    (5,  'Elena Gómez',      2,    24),
    (6,  'Adrián Ruiz',      2,    25),
    (7,  'Sofía Martínez',   2,    19),
    (8,  'Lucía Fernández',  3,    26),
    (9,  'Marcos Silva',     3,    28),
    (10, 'Valeria Rojas',    3,    22),
    (11, 'Nicolás Vega',     4,    21),
    (12, 'Agustina Morales', 4,    23),
    (13, 'Tomás Herrera',    NULL, 20)
ON CONFLICT (id_alumno) DO NOTHING;

INSERT INTO materias (id_materia, nombre_materia, id_carrera) VALUES
    (1,  'Programación I',            1),
    (2,  'Bases de Datos',            1),
    (3,  'Algoritmos',                1),
    (4,  'Redes de Computadoras',     1),
    (5,  'Introducción a Sistemas',   2),
    (6,  'Análisis de Sistemas',      2),
    (7,  'Gestión de Proyectos',      2),
    (8,  'Administración General',    3),
    (9,  'Marketing',                 3),
    (10, 'Contabilidad Básica',       4),
    (11, 'Auditoría',                 4),
    (12, 'Diseño Digital',            5),
    (13, 'Tipografía',                5)
ON CONFLICT (id_materia) DO NOTHING;

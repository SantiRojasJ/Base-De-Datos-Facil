/*
  Preparación del entorno - Ejercicios de Consultas SQL (BDD Fácil)
  Motor: SQL Server (T-SQL)

  Qué hace este script:
  - Crea la base de datos BDDFacilConsultas solo si no existe.
  - Crea las tablas Carreras, Alumnos y Materias solo si no existen.
  - Inserta datos de prueba solo si las tablas están vacías (evita duplicados si se ejecuta varias veces).

  Nota: No elimina bases de datos ni tablas existentes del usuario.
*/

IF DB_ID(N'BDDFacilConsultas') IS NULL
BEGIN
    CREATE DATABASE BDDFacilConsultas;
END;
GO

USE BDDFacilConsultas;
GO

IF OBJECT_ID(N'dbo.Carreras', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Carreras (
        id_carrera      INT          NOT NULL PRIMARY KEY,
        nombre_carrera  VARCHAR(100) NOT NULL
    );
END;
GO

IF OBJECT_ID(N'dbo.Alumnos', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Alumnos (
        id_alumno   INT          NOT NULL PRIMARY KEY,
        nombre      VARCHAR(100) NOT NULL,
        id_carrera  INT          NULL,
        edad        INT          NOT NULL,
        CONSTRAINT FK_Alumnos_Carreras
            FOREIGN KEY (id_carrera) REFERENCES dbo.Carreras(id_carrera)
    );
END;
GO

IF OBJECT_ID(N'dbo.Materias', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Materias (
        id_materia      INT          NOT NULL PRIMARY KEY,
        nombre_materia  VARCHAR(100) NOT NULL,
        id_carrera      INT          NOT NULL,
        CONSTRAINT FK_Materias_Carreras
            FOREIGN KEY (id_carrera) REFERENCES dbo.Carreras(id_carrera)
    );
END;
GO

/* Datos de prueba (se insertan solo si las tablas están vacías) */
IF NOT EXISTS (SELECT 1 FROM dbo.Carreras)
BEGIN
    INSERT INTO dbo.Carreras (id_carrera, nombre_carrera) VALUES
        (1, 'Ingeniería en Sistemas'),
        (2, 'Sistemas de Información'),
        (3, 'Administración de Empresas'),
        (4, 'Contaduría Pública'),
        (5, 'Diseño Gráfico');
END;
GO

IF NOT EXISTS (SELECT 1 FROM dbo.Alumnos)
BEGIN
    INSERT INTO dbo.Alumnos (id_alumno, nombre, id_carrera, edad) VALUES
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
        (13, 'Tomás Herrera',    NULL, 20);
END;
GO

IF NOT EXISTS (SELECT 1 FROM dbo.Materias)
BEGIN
    INSERT INTO dbo.Materias (id_materia, nombre_materia, id_carrera) VALUES
        (1,  'Programación I',            1),
        (2,  'Bases de Datos',            1),
        (3,  'Algoritmos',                1),
        (4,  'Redes de Computadoras',     1),
        (5,  'Introducción a Sistemas',   2),
        (6,  'Análisis de Sistemas',      2),
        (7,  'Gestión de Proyectos',      2),
        (8,  'Administración General',    3),
        (9,  'Marketing',                  3),
        (10, 'Contabilidad Básica',       4),
        (11, 'Auditoría',                 4),
        (12, 'Diseño Digital',            5),
        (13, 'Tipografía',                5);
END;
GO

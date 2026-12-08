# Informe C4 – Preparación del entorno para ejercicios de consultas SQL

## Archivos creados
- `sql/preparacion-entorno-consultas.sql`

## Archivos modificados
- `articulos/base-de-datos-relacionales/ejercicios/ejercicios-consultas.html` (agregada sección "Preparación del entorno" con instrucciones y enlace de descarga; sin cambios en consignas/soluciones)

**No modificados (verificado):** `js/ejercicios-consultas.js`, enunciados/soluciones de los ejercicios (incl. ejercicio 10), ni otros archivos fuera del alcance de C4.

## Estructura de tablas implementada
Base de datos: `BDDFacilConsultas` (creada solo si no existe).

- **`dbo.Carreras`**
  - `id_carrera INT NOT NULL` — **PK**
  - `nombre_carrera VARCHAR(100) NOT NULL`
- **`dbo.Alumnos`**
  - `id_alumno INT NOT NULL` — **PK**
  - `nombre VARCHAR(100) NOT NULL`
  - `id_carrera INT NULL` — **FK** → `dbo.Carreras(id_carrera)` (`FK_Alumnos_Carreras`)
  - `edad INT NOT NULL` (requerida por ejercicio 8 / BETWEEN)
- **`dbo.Materias`**
  - `id_materia INT NOT NULL` — **PK**
  - `nombre_materia VARCHAR(100) NOT NULL`
  - `id_carrera INT NOT NULL` — **FK** → `dbo.Carreras(id_carrera)` (`FK_Materias_Carreras`)

Tablas creadas solo si no existen; no se eliminan bases ni tablas existentes.

## Cantidad de registros insertados por tabla
(Se insertan solo si la tabla está vacía, para evitar duplicados en ejecuciones repetidas)

| Tabla     | Registros |
|-----------|----------:|
| Carreras  | 5         |
| Alumnos   | 13        |
| Materias  | 13        |

**Detalle de coherencia de datos:**
- `Alumnos`: incluye 1 alumno sin carrera (`id_carrera NULL`) para LEFT JOIN y nombres que empiezan con "A" para LIKE.
- Carreras presentes: "Ingeniería en Sistemas" y "Sistemas de Información" (empieza con "S"), entre otras.
- Varias carreras con >2 alumnos y distintas cantidades de materias para cubrir JOIN, GROUP BY, HAVING, COUNT y ORDER BY:
  - Ingeniería en Sistemas: 4 alumnos / 4 materias
  - Sistemas de Información: 3 alumnos / 3 materias (empieza con "S")
  - Administración de Empresas: 3 alumnos / 2 materias
  - Contaduría Pública: 2 alumnos / 2 materias
  - Diseño Gráfico: 0 alumnos / 2 materias
- Con estos datos, el ejercicio 10 arroja resultados válidos (carreras con más de 2 alumnos, ordenadas por cantidad de alumnos desc).

## Cómo se descarga y utiliza el script
- **Descarga:** desde la sección "Preparación del entorno" en `articulos/base-de-datos-relacionales/ejercicios/ejercicios-consultas.html` (enlace a `../../../sql/preparacion-entorno-consultas.sql`, atributo `download`).
- **Uso (SSMS / SQL Server):**
  1. Abrir **SQL Server Management Studio** y conectarse a la instancia.
  2. `Archivo > Abrir > Archivo…` y seleccionar `preparacion-entorno-consultas.sql`.
  3. Ejecutar con **F5** (ejecuta todo el script).
  4. Verificar en Explorador de objetos la base `BDDFacilConsultas` y las tablas `dbo.Alumnos`, `dbo.Carreras`, `dbo.Materias` (p. ej. `SELECT * FROM dbo.Alumnos;`).
  5. Trabajar sobre esa base (`USE BDDFacilConsultas;` o seleccionarla en SSMS) y resolver los ejercicios.

## Verificaciones realizadas
- Revisión de los 10 ejercicios y de `js/ejercicios-consultas.js`: tablas/columnas usadas identificadas (`Alumnos`: `id_alumno, nombre, id_carrera, edad`; `Carreras`: `id_carrera, nombre_carrera`; `Materias`: `id_materia, nombre_materia, id_carrera`), incluyendo ejercicio 10.
- Script contiene las 3 tablas necesarias, PKs, FKs y datos coherentes con las relaciones; conteos de inserts verificados (5/13/13).
- Nombres de tablas/columnas del script coinciden con los usados en ejercicios y soluciones.
- Enlace de descarga agregado con ruta relativa correcta desde la página; sección "Preparación del entorno" insertada y visible antes del contenedor de ejercicios (estructura HTML consistente con estilos existentes).
- Confirmado que no se modificaron consignas/soluciones, validación JS ni ejercicio 10, y que los archivos objetivo no presentan cambios ajenos a C4 (`git diff` sin cambios en HTML/JS del ejercicio).

## Limitaciones o errores pendientes
- **No dispongo de una instancia real de SQL Server; no ejecuté el script.** La compatibilidad indicada es T-SQL/SQL Server según la sintaxis usada, pero no está probada en ejecución real.
- No se alteró el diseño/CSS global; la sección usa las clases existentes (`exercise-card`, etc.) para mantener coherencia visual. Si se desea un estilo específico adicional, requeriría tocar CSS (fuera del alcance mínimo solicitado).

---

# Auditoría de ejercicios SQL: compatibilidad con PostgreSQL y PGlite

> **Alcance:** análisis estático (sin modificar, crear ni eliminar archivos; sin ejecutar scripts). No se dispone de instancia real de SQL Server ni de PostgreSQL/PGlite.
>
> **Archivos inspeccionados:** `articulos/base-de-datos-relacionales/ejercicios/ejercicios-consultas.html`, `js/ejercicios-consultas.js`, `sql/preparacion-entorno-consultas.sql` (con verificación cruzada en material relacional del sitio, p. ej. `dml/select.html`, `sentencias-ddl-tipos-datos.html`).

## 1. Resumen general

- **Ejercicios 1–9:** usan SQL mayormente estándar (JOINs, `GROUP BY`, `HAVING`, `COUNT`, subconsulta con `IN`, `LIKE`, `BETWEEN`, `WHERE`, `ORDER BY`). En lo sustancial son compatibles con PostgreSQL/PGlite. El ejercicio 8 depende de `Alumnos.edad`, columna que **sí** existe en el esquema/script actual.
- **Ejercicio 10:** único con problema relevante. La consigna es resoluble con conceptos del nivel, pero la **solución y la pista** usan `CROSS APPLY` (exclusivo de SQL Server y no enseñado en el temario visible). El validador JS ya admite alternativas sin APPLY, pero lo mostrado/almacenado promueve sintaxis avanzada.
- **Script `sql/preparacion-entorno-consultas.sql`:** escrito en T-SQL para SQL Server (`GO`, `DB_ID`/`OBJECT_ID`, `USE`, esquema `dbo.`, condicionales de existencia). La estructura lógica (tablas, columnas, PK/FK, tipos básicos, datos) es trasladable a PostgreSQL con adaptaciones de sintaxis y de “bootstrap” (creación/selección de BD). Los datos actuales permiten resolver los 10 ejercicios (incluido el 10).

## 2. Tabla comparativa de los diez ejercicios

| # | Consigna (resumen) | Conceptos necesarios | Tablas/columnas | Solución propuesta actual | Sintaxis utilizada | Dificultad aprox. | ¿Requiere conocimientos no explicados previamente? | PostgreSQL/PGlite |
|---|---|---|---|---|---|---|---|---|
| 1 | Nombre del alumno y nombre de su carrera | `SELECT`, alias, `INNER JOIN ... ON` | `Alumnos(id_alumno,nombre,id_carrera)`, `Carreras(id_carrera,nombre_carrera)` | `SELECT A.nombre, C.nombre_carrera FROM Alumnos A INNER JOIN Carreras C ON A.id_carrera = C.id_carrera;` | SQL estándar | Baja | No aparente | Funciona directo |
| 2 | Todos los alumnos y su carrera (incl. sin carrera) | `LEFT JOIN` | `Alumnos`, `Carreras` | `... LEFT JOIN Carreras C ON A.id_carrera = C.id_carrera;` | Estándar | Baja | No | Funciona directo |
| 3 | Todas las carreras y sus alumnos (incl. sin alumnos) | `RIGHT JOIN` | `Alumnos`, `Carreras` | `... RIGHT JOIN Carreras C ON A.id_carrera = C.id_carrera;` | Estándar (soportado en PG) | Baja | No | Funciona directo |
| 4 | Cantidad de alumnos por carrera (nombre y cantidad) | `JOIN`, `COUNT(*)`, `GROUP BY`, alias `AS` | `Alumnos`, `Carreras` | `SELECT C.nombre_carrera, COUNT(*) AS cantidad ... INNER JOIN ... GROUP BY C.nombre_carrera;` | Estándar | Media-baja | No aparente | Funciona directo |
| 5 | Carreras con más de 3 alumnos | `GROUP BY`, `HAVING`, `COUNT` | `Alumnos`, `Carreras` | `... GROUP BY C.nombre_carrera HAVING COUNT(*) > 3;` | Estándar | Media-baja | No aparente | Funciona directo |
| 6 | Alumnos cuya carrera empieza con "S" (subconsulta) | Subconsulta en `WHERE ... IN (SELECT ...)`, `LIKE 'S%'` | `Alumnos(*)`, `Carreras(id_carrera,nombre_carrera)` | `SELECT * FROM Alumnos WHERE id_carrera IN (SELECT id_carrera FROM Carreras WHERE nombre_carrera LIKE 'S%');` | Estándar | Media | No aparente (subconsulta/IN/LIKE parte del nivel) | Funciona directo* |
| 7 | Alumnos cuyo nombre empieza con "A" | `LIKE`, comodín `%` | `Alumnos(nombre)` | `SELECT * FROM Alumnos WHERE nombre LIKE 'A%';` | Estándar | Baja | No | Funciona directo* |
| 8 | Alumnos con edad entre 20 y 25 (incl.) | `BETWEEN` | `Alumnos(edad)` | `SELECT * FROM Alumnos WHERE edad BETWEEN 20 AND 25;` | Estándar | Baja | No | Funciona directo |
| 9 | Nombre y carrera solo "Ingeniería en Sistemas", ordenado por nombre | `JOIN`, `WHERE =`, `ORDER BY ASC` | `Alumnos`, `Carreras` | `... WHERE C.nombre_carrera = 'Ingeniería en Sistemas' ORDER BY A.nombre ASC;` | Estándar | Media-baja | No aparente | Funciona directo |
| 10 | Por carrera: nombre, cant. alumnos y cant. materias; solo >2 alumnos; orden desc por cant. alumnos | Conteo/agregación sobre dos relaciones 1-N, filtrado de grupos, orden | `Carreras(id_carrera,nombre_carrera)`, `Alumnos(id_carrera)`, `Materias(id_materia,nombre_materia,id_carrera)` | `SELECT C.nombre_carrera, A.cantidad_alumnos, M.cantidad_materias FROM Carreras C CROSS APPLY (SELECT COUNT(*) AS cantidad_alumnos FROM Alumnos WHERE id_carrera = C.id_carrera) AS A CROSS APPLY (SELECT COUNT(*) AS cantidad_materias FROM Materias WHERE id_carrera = C.id_carrera) AS M WHERE A.cantidad_alumnos > 2 ORDER BY A.cantidad_alumnos DESC;` | **Específica de SQL Server** (`CROSS APPLY`) | Media-alta (por la forma actual) / Media (con conceptos enseñados) | **Sí: `CROSS APPLY` no enseñado** | **No directo** (requiere reescritura) |

\* **Nota dialectal (ej. 6–7):** `LIKE` en PostgreSQL es sensible a mayúsculas/minúsculas por defecto, mientras que en SQL Server suele depender de la *collation* (a menudo insensible). Con los datos provistos el resultado coincide (`'S%'`, `'A%'`), pero es una diferencia a tener en cuenta.

## 3. Conceptos SQL que se enseñan y conceptos que aparecen sin explicación previa

**Conceptos que se enseñan/ejercitan en Nivel 2 (Consultas), según consignas, pistas y soluciones:**
- `SELECT`, proyección de columnas, alias de tablas y columnas (`AS`).
- `INNER JOIN`, `LEFT JOIN`, `RIGHT JOIN` con `ON`.
- Agregación con `COUNT(*)` y agrupamiento con `GROUP BY`.
- Filtrado de grupos con `HAVING`.
- Subconsulta en `WHERE` con `IN (SELECT ...)`.
- Filtros con `LIKE` (comodín `%`), `BETWEEN`, igualdad en `WHERE`.
- `ORDER BY` (`ASC`/`DESC`).

**Conceptos que aparecen sin explicación previa en estos ejercicios:**
- **`CROSS APPLY`** (ej. 10, solución y pista): operador de SQL Server para aplicar una subconsulta por fila; no figura como concepto enseñado en los ejercicios ni en el temario visible revisado.
- **`OUTER APPLY`**: no está en la solución, pero el validador del ej. 10 lo acepta como variante de APPLY; misma familia avanzada/no enseñada.
- **Conteo simultáneo sobre dos relaciones 1-N sin duplicación** (ej. 10, en alternativas con `JOIN`): requiere una estrategia no practicada en 1–9 (p. ej. subconsultas/derivadas pre-agregadas o `COUNT(DISTINCT ...)`), lo que introduce complejidad conceptual implícita.

**No detectados en los 10 ejercicios:** `CROSS JOIN LATERAL`, CTE (`WITH`), funciones de ventana u otras construcciones avanzadas.

## 4. Problemas pedagógicos detectados

1. **Ejercicio 10 – solución con concepto no enseñado (crítico):** la consigna es integradora de agregación/joins, pero la solución oficial y la pista enseñan `CROSS APPLY`. Un estudiante que siguió el temario no tiene base para entenderla ni reproducirla, y no es portable al modo navegador/PostgreSQL.
2. **Desalineación entre consigna, pista, solución y validación:** el validador acepta rutas sin APPLY (p. ej. `GROUP BY` + `JOIN`), pero el “camino” mostrado prioriza APPLY, contradiciendo el objetivo de no introducir sintaxis avanzada en niveles básicos/intermedios.
3. **Riesgo de “doble conteo” en alternativas con JOIN (ej. 10):** unir `Carreras`-`Alumnos`-`Materias` directamente y agrupar multiplica filas (producto de combinaciones) y arroja conteos incorrectos si no se usa `COUNT(DISTINCT ...)` o agregación separada. Este matiz no se trabaja en 1–9 y debe considerarse al definir una alternativa pedagógica.
4. **Uso de `SELECT *` (ej. 6, 7, 8):** válido para el nivel, pero menos didáctico que explicitar columnas; menor impacto frente a los puntos anteriores.
5. **`RIGHT JOIN` (ej. 3):** menos frecuente en la práctica que reescribir con `LEFT JOIN`, aunque es estándar y pertinente como concepto de join simétrico.

## 5. Compatibilidad de cada ejercicio con PostgreSQL/PGlite

| # | ¿Funciona directo en PostgreSQL? | ¿Sintaxis exclusiva de SQL Server? | ¿Necesita modificaciones? | Diferencias relevantes | ¿Ejecutable en PGlite? |
|---|---|---|---|---|---|
| 1 | Sí | No | No (salvo esquema/nombres según setup) | Semántica de `INNER JOIN` estándar | Sí |
| 2 | Sí | No | No | `LEFT JOIN` estándar | Sí |
| 3 | Sí | No | No | `RIGHT JOIN` soportado en PostgreSQL | Sí |
| 4 | Sí | No | No | `COUNT`/`GROUP BY` estándar | Sí |
| 5 | Sí | No | No | `HAVING` estándar | Sí |
| 6 | Sí (con datos actuales) | No | No funcional | `LIKE` es case-sensitive en PG (vs. collation frecuente en SQL Server); con `'S%'` y datos actuales coincide | Sí |
| 7 | Sí (con datos actuales) | No | No funcional | Misma nota de case-sensitivity de `LIKE`; `ILIKE` es específico de PostgreSQL (no usar si se busca estándar) | Sí |
| 8 | Sí | No | No | `BETWEEN` estándar; requiere columna `edad` (presente en script actual) | Sí |
| 9 | Sí | No | No | Comparación de strings y `ORDER BY` estándar; acentos/encoding deben ser UTF-8 | Sí |
| 10 | **No** (tal como está formulado en la solución) | **Sí (`CROSS APPLY`)** | **Sí, reescritura de la solución** (y alinear pista) | `CROSS APPLY` no existe en PostgreSQL (equivalente avanzado: `LATERAL`, tampoco enseñado). La consigna sí es resoluble con `JOIN`/subconsultas agrupadas + `GROUP BY`/`HAVING`/`COUNT`/`ORDER BY` | **Sí, pero con una solución reescrita** compatible |

**Distinción de dialectos:** Ej. 1–9: SQL esencialmente estándar. Ej. 10 (solución actual): sintaxis específica de **SQL Server**; alternativa viable en **PostgreSQL** debe usar construcciones estándar/compatibles enseñadas (no `APPLY`, no `LATERAL`). No son completamente intercambiables.

## 6. Análisis detallado del ejercicio 10

- **Qué solicita exactamente:** mostrar, por cada carrera, el `nombre_carrera`, la `cantidad_alumnos` y la `cantidad_materias`; incluir solo carreras con **más de 2 alumnos**; ordenar por cantidad de alumnos de **mayor a menor**.
- **Conceptos necesarios para resolverlo (suficientes y alineados al temario):** `SELECT` con alias, relación con `Carreras`-`Alumnos` y `Carreras`-`Materias` (por `id_carrera`), `COUNT`, `GROUP BY`, `HAVING` (filtro `> 2`) y `ORDER BY ... DESC`. La consigna no exige APPLY.
- **Por qué la solución actual usa `CROSS APPLY`:** calcula por cada fila de `Carreras` dos conteos independientes mediante subconsultas correlacionadas aplicadas (`APPLY`), evitando la multiplicación de filas que ocurriría al hacer `JOIN` directo de las dos tablas 1-N. Es una técnica idiomática en SQL Server, pero ajena al nivel enseñado.
- **¿Existe solución más sencilla con conceptos enseñados (JOIN, GROUP BY, HAVING, agregación)?** Sí, conceptualmente: agregar alumnos y materias **por separado** y luego combinarlos, filtrando con `HAVING COUNT(...) > 2` (o equivalente) y ordenando. Posibles enfoques con lo enseñado: (a) dos subconsultas agrupadas (derivadas) unidas a `Carreras`; (b) `JOIN` con `GROUP BY` cuidando no duplicar conteos (p. ej. `COUNT(DISTINCT ...)`).
  - *Advertencia:* (b) introduce `DISTINCT` dentro de agregación (detalle no ejercitado antes); (a) usa subconsultas en `FROM`/como conjuntos derivados, que es un paso natural desde subconsultas pero no se practica explícitamente en 1–9. Aun así, ambos son más alineados al temario que `APPLY` y no requieren `LATERAL`/CTE/ventanas.
- **¿Es necesario modificar la consigna?** No necesariamente: la consigna es clara y resoluble con conceptos del nivel. Lo que requiere alineación es la **solución/pista** (y eventualmente la validación canónica mostrada) para no depender de `CROSS APPLY`. Solo convendría ajustar la consigna si se quisiera guiar explícitamente la estrategia (p. ej. sugerir agrupar por separado), pero esto es una decisión editorial posterior.
- **Solución alternativa (propuesta, NO implementada):** ejemplo orientativo usando agregaciones separadas (compatible con PostgreSQL y con conceptos base de agregación/agrupamiento/filtrado/orden):

```sql
SELECT
  C.nombre_carrera,
  A.cantidad_alumnos,
  M.cantidad_materias
FROM Carreras C
INNER JOIN (
  SELECT id_carrera, COUNT(*) AS cantidad_alumnos
  FROM Alumnos
  GROUP BY id_carrera
  HAVING COUNT(*) > 2
) A ON A.id_carrera = C.id_carrera
INNER JOIN (
  SELECT id_carrera, COUNT(*) AS cantidad_materias
  FROM Materias
  GROUP BY id_carrera
) M ON M.id_carrera = C.id_carrera
ORDER BY A.cantidad_alumnos DESC;
```

*(Alternativa equivalente: usar `LEFT JOIN` a las derivadas y mantener el `HAVING` en la derivada de alumnos, según el resultado deseado. Se propone solo como referencia de análisis; no se implementa.)*

## 7. Adaptaciones necesarias para el script SQL

**Estado actual (`sql/preparacion-entorno-consultas.sql`):** orientado a SQL Server (T-SQL).

| Aspecto | Situación en SQL Server (actual) | Adaptación para PostgreSQL (equivalente) | Observaciones para PGlite/navegador |
|---|---|---|---|
| Creación/selección de BD | `IF DB_ID(...) IS NULL CREATE DATABASE ...; GO; USE BDDFacilConsultas;` | `CREATE DATABASE` no es intercambiable 1:1 (y no se ejecuta dentro de bloque transaccional igual); `USE` no existe (se usa conexión a la BD) | En PGlite suele trabajarse sobre una BD provista en memoria; omitir `CREATE DATABASE/USE` y ejecutar DDL/DML en el contexto activo |
| Separador de lotes | `GO` | No existe en PostgreSQL | Eliminar `GO`; enviar sentencias individuales o separadas por `;` según el runner |
| Existencia condicional | `IF OBJECT_ID(...) IS NULL` / `IF NOT EXISTS (SELECT 1 ...)` con `BEGIN..END` | Preferir `CREATE TABLE IF NOT EXISTS ...`; para datos, `INSERT ...` condicionado (p. ej. `WHERE NOT EXISTS`/chequeo) o estrategia idempotente | Mantener idempotencia para re-ejecuciones seguras sin borrar datos del usuario |
| Esquema/nombres | Prefijo `dbo.` y nombres `Alumnos/Carreras/Materias` (sensibilidad según collation) | Usar esquema `public` o sin prefijo; en PG identificadores sin comillas se pliegan a minúsculas (definir convención consistente) | Unificar nombres tal como los espere el validador/UI de ejercicios |
| Tipos de datos | `INT`, `VARCHAR(100)` | Compatibles (`INTEGER`/`INT`, `VARCHAR(n)` o `TEXT`) | Sin cambios semánticos necesarios |
| PK/FK/constraints | `PRIMARY KEY`, `FOREIGN KEY ... REFERENCES` con nombre de constraint | Sintaxis equivalente soportada | Orden de creación (Carreras antes que Alumnos/Materias) se mantiene correcto |
| Identidad de IDs | IDs explícitos en `INSERT` | Igual; no se usan `IDENTITY`/`SERIAL` | Correcto para dataset determinista |
| Datos y encoding | Literales con acentos/ñ (`Ingeniería`, `Pérez`, etc.) | Soportado en UTF-8 | Asegurar inicialización/almacenamiento en UTF-8 para que `WHERE = 'Ingeniería en Sistemas'` y `LIKE` funcionen como se espera |
| Idempotencia/seguridad | No borra BD/tablas; inserta solo si tablas vacías | Conservar el mismo comportamiento con mecanismos propios de PG | Requisito importante para “reset”/repetición en el navegador |

**Compatibilidad de tablas/columnas:** la estructura y los datos de ejemplo son **compatibles en lo lógico** con PostgreSQL y permiten resolver los diez ejercicios (con los matices de dialecto/case-sensitivity de `LIKE` y la reescritura del ej. 10). **No se modifica el script.**

## 8. Recomendación de arquitectura para el editor online

1. **Dos modalidades coexistentes (sin eliminar SQL Server):**
   - **Online (navegador):** ejecución con **PGlite (PostgreSQL en WASM)**, sin instalación, para práctica inmediata.
   - **Local opcional:** mantener tutorial de **SQL Server + SSMS** y el script actual `sql/preparacion-entorno-consultas.sql`.
2. **Dialecto explícito y separado:** etiquetar claramente “Motor: PostgreSQL (navegador)” vs “Motor: SQL Server (local)”. No presentar ambas sintaxis como intercambiables; mostrar la solución/ayuda correspondiente al motor activo.
3. **Dataset canónico único, scripts por dialecto:** misma semántica de tablas/columnas y mismos datos de prueba, con un script de inicialización **PostgreSQL-adaptado** para el editor y el script T-SQL existente para SQL Server.
4. **Alineación pedagógica previa a exponer en online:** el ej. 10 debe tener solución/pista canónica basada en conceptos enseñados (sin `CROSS APPLY/OUTER APPLY/LATERAL/CTE/ventanas`), de modo que el modo PostgreSQL no introduzca ni dependa de sintaxis no enseñada.
5. **Validación de ejercicios:** desacoplar, cuando se implemente, la validación de la igualdad textual respecto de una única sintaxis; evaluar por corrección del resultado frente al dataset (o por reglas que acepten variantes estándar equivalentes) y por motor, respetando el temario.
6. **UX y alcance:** ofrecer acciones de “restablecer entorno” (recrear dataset idempotente) y dejar claro el alcance (subconjunto de SQL soportado por PGlite). Mantener el flujo educativo actual de consignas/pistas/progreso.

## 9. Plan de implementación dividido en etapas

1. **Alineación pedagógica (contenido):** definir la solución canónica del ej. 10 con conceptos enseñados (y ajustar su pista/validación de referencia) sin introducir `APPLY/LATERAL/CTE/ventanas`; revisar consistencia del resto de ejercicios frente al temario.
2. **Paridad de datos/esquema:** elaborar un script de preparación equivalente para PostgreSQL (misma estructura y datos) manteniendo el script de SQL Server intacto; validar que ambos datasets resuelven los 10 ejercicios.
3. **Capa de ejecución online:** integrar PGlite en el front-end, carga del esquema/datos PostgreSQL al iniciar/resetear, y ejecución de consultas del usuario con manejo de errores y visualización de resultados.
4. **Integración en la página de ejercicios:** incorporar el editor en `ejercicios-consultas.html` (o vista asociada) con selector/etiqueta de modalidad, instrucciones por motor y vínculo al tutorial local de SQL Server/SSMS.
5. **Validación y feedback:** adaptar la lógica de corrección (`js/ejercicios-consultas.js` o capa nueva) para evaluar resultados contra el dataset del motor activo y dar retroalimentación coherente con el dialecto.
6. **Pruebas y ajustes:** probar los 10 ejercicios en ambos modos (SQL Server local con script actual; PostgreSQL/PGlite en navegador), verificar casos de `LIKE`/encoding, idempotencia del reset y experiencia para principiantes.
7. **Documentación/comunicación:** actualizar textos de ayuda para explicar diferencias relevantes (p. ej. sensibilidad de `LIKE` en PG, ausencia de `GO/USE` en el modo online) sin mezclar dialectos.

## 10. Lista de archivos que eventualmente habría que modificar

*(Ninguno modificado en esta auditoría; listado orientativo para una implementación futura.)*

- `articulos/base-de-datos-relacionales/ejercicios/ejercicios-consultas.html` — incorporar sección/editor online, selector de modalidad, textos por dialecto y referencias al script PostgreSQL.
- `js/ejercicios-consultas.js` — alinear solución/pista/validación del ej. 10 a conceptos enseñados; adaptar corrección para ejecución/resultado en modo online y manejo por motor.
- `sql/preparacion-entorno-consultas.sql` — **conservar** para SQL Server (posibles ajustes solo si se desea mayor claridad, sin eliminarlo).
- **(Nuevo, a crear en su momento)** script de preparación equivalente para PostgreSQL/PGlite (p. ej. bajo `sql/`) — *no creado ahora*.
- Archivos de UI/estilos asociados al editor (p. ej. `css/StyleEjercicios.css` u hojas nuevas) para maquetar el componente de ejecución.
- Scripts JS del editor/integración con PGlite (nuevo módulo) y, si aplica, configuración de carga de dependencias/recursos.
- Páginas de apoyo/tutorial (SQL Server/SSMS) y/o material de teoría (p. ej. `dml/select.html`, `que-es-sql.html`, `sentencias-ddl-tipos-datos.html`) solo si se decide reforzar explícitamente conceptos ya usados (sin introducir avanzados) — evaluación caso a caso.
- `INFORME_C4_PREPARACION_ENTORNO.md` u otra documentación del proyecto — únicamente si se requiere reflejar la nueva modalidad (opcional).

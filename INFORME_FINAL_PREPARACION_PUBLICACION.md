# Informe final de preparación para publicación — BDD Fácil

**Fecha:** 2026-11-19  
**Repositorio:** `C:\Users\Usuario\WebstormProjects\Base-De-Datos-Facil`  
**Sitio:** `https://bdd-facil.netlify.app/`  
**Alcance:** correcciones de contenido, ejercicios, editor SQL con PGlite, SEO técnico y consentimiento previo a AdSense.

## 1. Resumen ejecutivo

Se completaron las siete fases solicitadas sin realizar `git commit`, `git push` ni despliegue. Se respetaron los cambios preexistentes sin confirmar y no se modificaron credenciales, configuración de producción ni datos de usuarios.

Los cambios principales son:

- Contenido real en 5 artículos que estaban vacíos y ampliación de 3 artículos delgados.
- Teoría nueva sobre subconsultas en `FROM` y explicación desarrollada del ejercicio 10.
- Editor SQL online con PGlite 0.5.17, persistencia en IndexedDB y corrección por comparación de resultados.
- Validadores estructurales de los 10 ejercicios de Nivel 1 y de los 10 de consultas, con corrección de falsos positivos/negativos.
- Limpieza de breadcrumbs, marcadores `[cite:]`, audios rotos, marcas incoherentes, comentarios markdown sobrantes y placeholders publicitarios.
- Sitemap, robots, metadatos, JSON-LD, páginas legales, página de bienvenida y contadores de la home corregidos.
- AdSense detrás de un mecanismo de consentimiento Consent Mode v2; ningún cargador crudo de AdSense queda en HTML.

## 2. Clasificación final

| Clasificación | Ítems |
|---|---|
| **COMPLETADA Y PROBADA** | C1, C2, C3, A1, A2, A3, A4, A5, A6, M1, M2, M3, M4, M5, M6, M7, M8, M9, M11 |
| **IMPLEMENTADA Y PROBADA EN Node; PENDIENTE DE PRUEBA EN NAVEGADOR** | C4 (editor PGlite), M10 (consentimiento/AdSense) |
| **PENDIENTE (fuera del alcance o dependencia externa)** | Prueba E2E en navegador real, aprobación/revisión de AdSense, certificación de CMP para EEA/Reino Unido, actualización de `lastmod` al publicar, verificación en Search Console, revisión manual de archivos temporales preexistentes |
| **NO APLICABLE** | Ejecución real en SQL Server, despliegue en Netlify, cambios de credenciales, migración de datos de usuarios |

## 3. Detalle por fase y hallazgo

### C1 — Páginas vacías (COMPLETADA Y PROBADA)

Se completaron con contenido original, ejemplos compatibles SQL Server/PostgreSQL, precauciones, rendimiento y errores comunes:

- `articulos/base-de-datos-relacionales/ddl/truncate-table.html` — 1344 palabras.
- `articulos/base-de-datos-relacionales/dml/insert.html` — 1421 palabras.
- `articulos/base-de-datos-relacionales/dml/select.html` — 1407 palabras.
- `articulos/base-de-datos-relacionales/dml/update.html` — 1390 palabras.
- `articulos/base-de-datos-relacionales/dml/delete.html` — 1354 palabras.

Verificación: `Contenido pendiente = 0`, `[cite:] = 0`, breadcrumb roto `../../sentencias-ddl-tipos-datos.html = 0`, JSON-LD presente en las 5.

### C2 — Placeholders y archivos residuales (COMPLETADA Y PROBADA)

- Eliminados bloques `.ad-banner-top`, `.ad-sidebar`, `.ad-in-content` y sus comentarios de `css/Styles.css`.
- Eliminados `.ad-horizontal`, `.ad-in-content` y su comentario de `css/StyleIndex.css`.
- Eliminado `articulos/base-de-datos-relacionales/ddl/create-table.html.bak`: copia obsoleta, sin referencias, con `Contenido pendiente`, placeholders y breadcrumb roto.
- Eliminado `fix_create_final.js`: archivo no versionado de 10 bytes en UTF-16 con contenido `hi`, JS inválido y sin referencias.

Verificación: 0 usos activos de clases `ad-*` en HTML; 0 referencias al `.bak`.

### C3 — Ejercicio 10 (COMPLETADA Y PROBADA)

- `articulos/base-de-datos-relacionales/ejercicios/ejercicios-consultas.html`: explicación agregada con el patrón de dos subconsultas en `FROM`, agregación previa, `HAVING COUNT(*) > 2`, alias `A`/`M`, `INNER JOIN`, `ORDER BY ... DESC` y notas de compatibilidad.
- `js/ejercicios-consultas.js`: validador del ejercicio 10 verifica dos grupos de conteo independientes, filtro mayor estricto que 2, orden descendente por el conteo de alumnos, una sola sentencia y ausencia de multiplicación directa/`CROSS JOIN`.

Prueba: `validadores.mjs` — 10/10 soluciones canónicas, 10/10 variantes equivalentes y 4/4 respuestas incorrectas rechazadas para las consultas; fundamentos 10/10 canónicas y 4/4 casos negativos.

### C4 — Entorno PostgreSQL para el editor (IMPLEMENTADA; PROBADA EN Node)

- Creado `sql/preparacion-entorno-consultas-postgresql.sql`: tablas en minúsculas, mismos datos, `ON CONFLICT DO NOTHING`, FK, sin `GO`/`USE`.
- Creado `js/pglite-editor.js`: import dinámico de PGlite, ejecución, tabla de resultados, errores traducidos, consigna, ejemplo, corrección por resultados y reinicio del entorno.
- Modificado `ejercicios-consultas.html` con la sección `#sql-lab` y `css/StyleEjercicios.css` con estilos responsive.

Versión fijada: `@electric-sql/pglite@0.5.17` desde `https://cdn.jsdelivr.net/npm/@electric-sql/pglite@0.5.17/dist/index.js`. Persistencia: `idb://bdd-facil-consultas`.

Prueba Node: script idempotente con `carreras=5, alumnos=13, materias=13`; 10 consultas de referencia ejecutadas; `DROP TABLE`/recarga correctos; error real `relation "alumnoss" does not exist`. Recursos servidos por HTTP con estado 200.

Pendiente: prueba real en navegador (CDN, IndexedDB, DOM, responsive y consola). El editor necesita servidor estático; `file://` no puede cargar el `.sql` vía `fetch`.

### A1 — Breadcrumbs rotos (COMPLETADA Y PROBADA)

Corregidos en `ddl/create-table.html` y `ddl/alter-table.html`: `../../sentencias-ddl-tipos-datos.html` → `../sentencias-ddl-tipos-datos.html`. Los 5 artículos nuevos ya usaban la ruta correcta. Verificación global: 0 coincidencias con la ruta rota.

### A2 — Marcadores de cita (COMPLETADA Y PROBADA)

Eliminados 26 marcadores `[cite:]` en `redis-bdd-clave-valor.html` y ampliado su contenido. Verificación global: 0 marcadores.

### A3 — Validadores de ejercicios (COMPLETADA Y PROBADA)

- Reescrito `js/ejercicios.js` con 10 validadores estructurales para fundamentos; detecta `UPDATE`/`DELETE` sin `WHERE` y orden ascendente incorrecto.
- Reescrito `js/ejercicios-consultas.js` con 10 validadores; acepta alias, mayúsculas, comentarios, `IN`/`EXISTS`, `BETWEEN`/rangos, orden de `JOIN` equivalente y cadenas literales; rechaza múltiples sentencias y patrones incorrectos.
- Agregada nota visible en `ejercicios-fundamentos.html` aclarando que la corrección es estructural y no ejecuta SQL en ese nivel.

### A4 — Podcasts (COMPLETADA Y PROBADA)

`seccion-podcast/{que-es-sql,que-es-tsql,sql-server}.html`: título, descripción, canonical, Open Graph, Twitter, favicon, viewport, JSON-LD `PodcastEpisode` y contenido original de ~420-450 palabras cada uno. Los 3 bloques JSON-LD parsean correctamente.

### A5 — Audios rotos (COMPLETADA Y PROBADA)

Retirados reproductores con archivos inexistentes en `seccion-podcast/que-es-tsql.html`, `ddl/create-database.html` y `ddl/drop-table.html`. Se conservaron enlaces externos reales de Spotify. Verificación: 0 referencias a `.mp3`/`.m4a` locales en HTML.

### A6 — Idioma (COMPLETADA Y PROBADA)

`articulos/base-de-datos-relacionales/sql-server.html`: `<html lang="en">` → `<html lang="es">`. Verificación global: 0 `lang="en"`.

### M1 — Loader automático (COMPROBADO)

No se añadieron anuncios de prueba ni unidades `<ins>`. El único ID de editor (`ca-pub-1323641111499660`) vive ahora en `cookies/index.js`; en HTML no aparece ningún `ca-pub-` ni `adsbygoogle.js`.

### M2 — Sitemap sin páginas legales (COMPLETADA Y PROBADA)

Eliminadas `legal/privacidad.html` y `legal/terminos.html` de `sitemap.xml`. El sitemap tiene 25 URLs, todas existentes localmente.

### M3 — AdSense en legales (COMPLETADA Y PROBADA)

Eliminado el cargador y su comentario de `legal/privacidad.html` y `legal/terminos.html`. Verificación: 0 `adsbygoogle` en `legal/`.

### M4 — Bienvenida (COMPLETADA Y PROBADA)

`bienvenida.html`: `noindex, follow`, fuera del sitemap, título/description reorientados, H1 «BDD Fácil» y sección «¿Por dónde empezar?» con enlaces reales a teoría, ejercicios y `#sql-lab`. No se añadió redirección para no afectar producción.

### M5 — Home y navegación (COMPLETADA Y PROBADA)

- `index.html`: `TOTAL_NIVELES = 2`, `TOTAL_EJERCICIOS = 20`, textos y cálculos actualizados.
- Eliminado el bloqueo artificial del Nivel 2 y los `href="#"` en `index.html` y `ejercicios-fundamentos.html`; los enlaces apuntan a `ejercicios-consultas.html`.
- Verificación global: 0 `href="#"` y 0 clases `locked-level`.

### M6 — Contenido delgado (COMPLETADA Y PROBADA)

- `redis-bdd-clave-valor.html`: 1036 palabras, sin citas falsas.
- `neo4j.html`: 949 palabras.
- `que-es-sql.html`: 917 palabras y enlace a la teoría de subconsultas `FROM`.

### M7 — Marca (COMPLETADA Y PROBADA)

Unificado «BDD Fácil» en HTML y CSS. Verificación: 0 coincidencias de `BDD Facil`, `BasesDeDatosFacil` o `BaseDeDatosFacil`.

### M8 — Backticks sobrantes (COMPLETADA Y PROBADA)

Eliminados los cierres de bloque markdown posteriores a `</html>` en `ddl/create-table.html` y `ddl/alter-table.html`. Verificación: 0 líneas sueltas con ```` ``` ````.

### M9 — Datos estructurados (COMPLETADA Y PROBADA)

Añadido JSON-LD `Article` a 8 páginas que no lo tenían: `sql-server.html`, `que-es-tsql.html`, `sentencias-ddl-tipos-datos.html`, ambos ejercicios, `base-de-datos-nosql.html`, `cassandra.html` y `mongodb.html`. Se usaron titulares, descripciones y canonical reales; `datePublished` solo cuando ya figuraba en la página. No se añadió JSON-LD a páginas `noindex`.

Verificación: 25 bloques JSON-LD, 0 inválidos.

### M10 — Consentimiento y AdSense (IMPLEMENTADA Y PROBADA EN Node)

- `cookies/index.js` reescrito como módulo global de consentimiento:
  - Envía `gtag('consent','default', ...)` con `ad_storage`, `analytics_storage`, `ad_user_data` y `ad_personalization` en `denied` antes de cargar cualquier script de Google.
  - Solo inyecta `adsbygoogle.js` si la preferencia es `all`.
  - Envía `gtag('consent','update', ...)` con `granted`/`denied` según la elección.
  - Guarda `bdd-consent` (`all`/`essential`) y respeta el legacy `cookies` (`accepted`/`rejected`).
  - Expone `bddConsent` y mantiene `aceptarCookies`/`rechazarCookies` para el banner existente de la home.
  - Crea un botón flotante «🍪 Cookies» en todas las páginas para revisar o revocar la decisión.
- `css/consent.css`: estilos compartidos del banner y del botón, inyectados por el módulo.
- 26 HTML: cargador crudo reemplazado por el bloque de consentimiento default y `<script defer src="/cookies/index.js">`.
- `legal/privacidad.html`: documentado el funcionamiento, las claves de `localStorage` y la revocación. Actualizado a noviembre 2026.

Prueba Node: `consent-test.mjs` — 13/13 comprobaciones (default denegado, sin AdSense antes de aceptar, apertura del banner, aceptación/rechazo, persistencia, inyección única, migración legacy).

Pendiente: validación en navegador real y revisión de políticas de AdSense/CMP.

### M11 — Sitemap y robots (COMPLETADA Y PROBADA)

- 25 URLs, todas existentes.
- `lastmod` sin fechas futuras; solo la home con `priority 1.0`.
- Sin páginas `noindex` ni `.bak`.
- `robots.txt`: `Allow: /` y sitemap canonical.

## 4. Pruebas ejecutadas

| Prueba | Resultado |
|---|---|
| `node --check` en todos los `.js` del proyecto | PASS tras eliminar `fix_create_final.js` (junk inválido preexistente/huérfano) |
| `validadores.mjs` (consultas y fundamentos) | Todas las soluciones canónicas y equivalentes aceptadas; todos los casos incorrectos rechazados |
| `test.mjs` PGlite 0.5.17 en Node | Idempotencia, 10 consultas, reset y error SQL reales: PASS |
| `consent-test.mjs` | 13/13 PASS |
| `verify.mjs` enlaces/JSON-LD/sitemap | 31 HTML, 25 JSON-LD válidos, 0 enlaces rotos, 25 URLs de sitemap existentes |
| Servidor estático Python + HTTP | `/sql/...sql`, `/js/pglite-editor.js`, `/cookies/index.js`, `/css/consent.css` e `index.html` → 200 |
| Conteo de palabras de C1 | 1344 / 1421 / 1407 / 1390 / 1354 |
| Grep global | 0 `[cite:]`, 0 `Contenido pendiente`, 0 breadcrumbs rotos, 0 `lang="en"`, 0 `href="#"`, 0 marca antigua, 0 `adsbygoogle.js` en HTML |
| Búsqueda de secretos | Sin claves/tokens nuevos; único ID público de AdSense en `cookies/index.js` y en un informe de auditoría preexistente |

No hay `package.json`, `npm test`, ESLint ni typecheck configurados en este repositorio estático.

## 5. Limitaciones y pasos manuales antes de publicar

1. Probar en navegador real: carga del módulo PGlite desde CDN, IndexedDB, persistencia tras recarga, responsive y ausencia de errores en consola.
2. Verificar el banner y el botón flotante en Chrome/Firefox/Safari, incluyendo aceptar, rechazar, recargar y revocar.
3. Confirmar con AdSense que el flujo de consentimiento cumple sus policies. Para EEA/Reino Unido puede requerirse un CMP certificado por Google; la implementación actual es propia y no constituye certificación.
4. Al publicar, actualizar `lastmod` de las páginas modificadas y revisar cobertura/indexación en Search Console; las fechas actuales del sitemap son anteriores a esta sesión.
5. Revisar los archivos temporales/no versionados preexistentes (`page*.txt`, `chk.py`, `do_patch.py`, `fill_create.py`, `t.txt`, etc.). No se eliminaron porque no se demostró que fueran innecesarios y el usuario pidió preservar cambios.
6. No se ejecutó SQL Server real ni despliegue en Netlify, por restricción explícita.

## 6. Estado de Git y limpieza

- No se hizo `commit`, `push`, `staging`, `deploy` ni cambio de credenciales.
- Se preservaron los cambios preexistentes `M`, `AM`, `RM` y `??`; el estado inicial tenía numerosos archivos modificados y sin versionar.
- Se añadieron archivos nuevos necesarios: `sql/preparacion-entorno-consultas-postgresql.sql`, `js/pglite-editor.js`, `css/StyleEjercicios.css`, `css/consent.css` y este informe.
- Se eliminaron únicamente dos archivos huérfanos demostrablemente innecesarios: `create-table.html.bak` y `fix_create_final.js`.

## 7. Conclusión

El repositorio queda preparado para pruebas finales en navegador y revisión editorial/publicación. Todo el código nuevo pasa las pruebas locales disponibles; los únicos puntos abiertos son externos o requieren validación humana: CMP/AdSense, E2E en navegador, `lastmod` al publicar y Search Console.

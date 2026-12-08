const PGLITE_URL = "https://cdn.jsdelivr.net/npm/@electric-sql/pglite@0.5.17/dist/index.js";
const SCRIPT_URL = new URL("../sql/preparacion-entorno-consultas-postgresql.sql", import.meta.url);
const DATA_DIR = "idb://bdd-facil-consultas";
const MAX_FILAS = 200;

const consultasReferencia = [
    "SELECT A.nombre, C.nombre_carrera FROM Alumnos A INNER JOIN Carreras C ON A.id_carrera = C.id_carrera;",
    "SELECT A.nombre, C.nombre_carrera FROM Alumnos A LEFT JOIN Carreras C ON A.id_carrera = C.id_carrera;",
    "SELECT A.nombre, C.nombre_carrera FROM Alumnos A RIGHT JOIN Carreras C ON A.id_carrera = C.id_carrera;",
    "SELECT C.nombre_carrera, COUNT(*) AS cantidad FROM Alumnos A INNER JOIN Carreras C ON A.id_carrera = C.id_carrera GROUP BY C.nombre_carrera;",
    "SELECT C.nombre_carrera, COUNT(*) AS cantidad FROM Alumnos A INNER JOIN Carreras C ON A.id_carrera = C.id_carrera GROUP BY C.nombre_carrera HAVING COUNT(*) > 3;",
    "SELECT * FROM Alumnos WHERE id_carrera IN (SELECT id_carrera FROM Carreras WHERE nombre_carrera LIKE 'S%');",
    "SELECT * FROM Alumnos WHERE nombre LIKE 'A%';",
    "SELECT * FROM Alumnos WHERE edad BETWEEN 20 AND 25;",
    "SELECT A.nombre, C.nombre_carrera FROM Alumnos A INNER JOIN Carreras C ON A.id_carrera = C.id_carrera WHERE C.nombre_carrera = 'Ingeniería en Sistemas' ORDER BY A.nombre ASC;",
    "SELECT C.nombre_carrera, A.cantidad_alumnos, M.cantidad_materias FROM Carreras C INNER JOIN (SELECT id_carrera, COUNT(*) AS cantidad_alumnos FROM Alumnos GROUP BY id_carrera HAVING COUNT(*) > 2) AS A ON A.id_carrera = C.id_carrera INNER JOIN (SELECT id_carrera, COUNT(*) AS cantidad_materias FROM Materias GROUP BY id_carrera) AS M ON M.id_carrera = C.id_carrera ORDER BY A.cantidad_alumnos DESC;"
];

let base = null;
let iniciando = null;

function porId(id) {
    return document.getElementById(id);
}

function escapar(texto) {
    return String(texto).replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
}

function estado(mensaje, esError) {
    var el = porId("lab-estado");
    if (!el) return;
    el.textContent = mensaje;
    el.className = "lab-estado" + (esError ? " lab-estado-error" : "");
}

function resultado(clase, html) {
    var el = porId("lab-resultado");
    if (!el) return;
    el.className = "lab-resultado " + clase;
    el.innerHTML = html;
}

function quitarComentarios(sql) {
    return sql.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/--[^\n]*/g, " ");
}

function enmascararCadenas(sql) {
    return sql.replace(/'(?:''|[^'])*'/g, "''");
}

function contarSentencias(sql) {
    return enmascararCadenas(quitarComentarios(sql))
        .split(";")
        .filter(function (parte) { return parte.trim().length > 0; })
        .length;
}

function esConsultaUnica(sql) {
    return contarSentencias(sql) === 1 && /^\s*select\b/i.test(quitarComentarios(sql).trim());
}

function valorATexto(valor) {
    if (valor === null || valor === undefined) return "NULL";
    if (typeof valor === "bigint") return valor.toString();
    if (typeof valor === "object") return JSON.stringify(valor);
    return String(valor);
}

function clavesDeFilas(resultadoConsulta) {
    return resultadoConsulta.rows
        .map(function (fila) {
            return resultadoConsulta.fields
                .map(function (campo) { return valorATexto(fila[campo.name]); })
                .join("\u001f");
        })
        .sort();
}

function mismosMultisets(a, b) {
    if (a.length !== b.length) return false;
    var x = a.slice().sort();
    var y = b.slice().sort();
    return x.every(function (valor, i) { return valor === y[i]; });
}

function ordenCorrecto(real, esperado) {
    var campoEsperado = esperado.fields[1];
    if (!campoEsperado) return true;
    var valoresEsperados = esperado.rows.map(function (fila) { return valorATexto(fila[campoEsperado.name]); });
    var indice = real.fields.findIndex(function (campo) {
        return mismosMultisets(
            real.rows.map(function (fila) { return valorATexto(fila[campo.name]); }),
            valoresEsperados
        );
    });
    if (indice === -1) return false;
    var numeros = real.rows.map(function (fila) { return Number(valorATexto(fila[real.fields[indice].name])); });
    return numeros.every(function (numero, i) { return i === 0 || numeros[i - 1] >= numero; });
}

function coinciden(real, esperado, indice) {
    if (real.rows.length !== esperado.rows.length) return false;
    if (real.fields.length !== esperado.fields.length) return false;

    var clavesReales = clavesDeFilas(real);
    var clavesEsperadas = clavesDeFilas(esperado);
    var iguales = clavesReales.join("\n") === clavesEsperadas.join("\n");

    if (!iguales && real.fields.length === 2) {
        var invertidas = real.rows
            .map(function (fila) {
                return [
                    valorATexto(fila[real.fields[1].name]),
                    valorATexto(fila[real.fields[0].name])
                ].join("\u001f");
            })
            .sort();
        iguales = invertidas.join("\n") === clavesEsperadas.join("\n");
    }

    if (!iguales) return false;
    return indice !== 9 || ordenCorrecto(real, esperado);
}

function traducirError(error) {
    var mensaje = String(error && error.message ? error.message : error);
    var patron;
    var traduccion;

    patron = /syntax error at or near "?([^"\n]*)"?/i;
    if (patron.test(mensaje)) {
        var cercania = mensaje.match(patron)[1].trim();
        return "Error de sintaxis cerca de «" + escapar(cercania) + "». Revisá paréntesis, comillas y el orden de las palabras clave.";
    }
    if (/relation "?([^"\s]+)"? does not exist/i.test(mensaje)) {
        var tabla = mensaje.match(/relation "?([^"\s]+)"? does not exist/i)[1];
        return "La tabla «" + escapar(tabla) + "» no existe. Probá reiniciar el entorno para crear las tablas de práctica.";
    }
    if (/column "?([^"\s]+)"? does not exist/i.test(mensaje)) {
        var columna = mensaje.match(/column "?([^"\s]+)"? does not exist/i)[1];
        return "La columna «" + escapar(columna) + "» no existe. Revisá los nombres de las columnas.";
    }
    if (/duplicate key value|unique constraint/i.test(mensaje)) return "Ya existe una fila con esa clave. Revisá los valores de la clave primaria.";
    if (/not null constraint|null value/i.test(mensaje)) return "Una columna obligatoria quedó sin valor (NULL). Completá todos los datos requeridos.";
    if (/foreign key constraint/i.test(mensaje)) return "La referencia no existe: el id indicado no está en la tabla relacionada.";
    if (/division by zero/i.test(mensaje)) return "No se puede dividir por cero.";
    if (/failed to fetch|networkerror|load failed/i.test(mensaje)) return "No se pudo descargar PGlite desde la CDN. Revisá tu conexión e intentá iniciar el motor nuevamente.";
    if (/fetch failed|failed to fetch.*sql|404/i.test(mensaje)) return "No se pudo cargar el script de práctica. Si estás en local, iniciá un servidor estático (por ejemplo python -m http.server).";
    return "No se pudo ejecutar la consulta. Revisá la sintaxis y los nombres de tablas y columnas.";
}

function detalleTecnico(error) {
    var mensaje = String(error && error.message ? error.message : error);
    return "<details class='lab-detalle'><summary>Ver detalle técnico</summary><pre>" + escapar(mensaje) + "</pre></details>";
}

function dibujarResultado(respuesta, consulta) {
    if (!respuesta.fields || !respuesta.rows || respuesta.rows.length === 0) {
        var afectadas = typeof respuesta.affectedRows === "number" ? respuesta.affectedRows : 0;
        var filas = respuesta.rows ? respuesta.rows.length : 0;
        resultado("lab-resultado-ok", "<p><strong>Sentencia ejecutada correctamente.</strong></p><p>Filas devueltas: " + filas + ". Filas afectadas: " + afectadas + ".</p>");
        return;
    }

    var total = respuesta.rows.length;
    var visibles = respuesta.rows.slice(0, MAX_FILAS);
    var tabla = document.createElement("table");
    tabla.className = "lab-tabla";

    var thead = document.createElement("thead");
    var filaHead = document.createElement("tr");
    respuesta.fields.forEach(function (campo) {
        var th = document.createElement("th");
        th.scope = "col";
        th.textContent = campo.name;
        filaHead.appendChild(th);
    });
    thead.appendChild(filaHead);
    tabla.appendChild(thead);

    var tbody = document.createElement("tbody");
    visibles.forEach(function (fila) {
        var tr = document.createElement("tr");
        respuesta.fields.forEach(function (campo) {
            var td = document.createElement("td");
            var valor = fila[campo.name];
            td.textContent = valor === null || valor === undefined ? "NULL" : valorATexto(valor);
            tr.appendChild(td);
        });
        tbody.appendChild(tr);
    });
    tabla.appendChild(tbody);

    var contenedor = document.createElement("div");
    contenedor.className = "lab-tabla-contenedor";
    contenedor.appendChild(tabla);

    var aviso = total > MAX_FILAS
        ? "<p class='lab-aviso'>Se muestran las primeras " + MAX_FILAS + " filas de " + total + ".</p>"
        : "<p class='lab-aviso'>" + total + " fila" + (total === 1 ? "" : "s") + " devuelta" + (total === 1 ? "" : "s") + ".</p>";

    resultado("lab-resultado-ok", "<p><strong>Consulta ejecutada:</strong> " + escapar(quitarComentarios(consulta).trim()) + "</p>" + contenedor.outerHTML + aviso);
}

function activarControles(activo) {
    ["lab-ejecutar", "lab-corregir", "lab-reiniciar", "lab-ejemplo", "lab-consigna", "lab-ejercicio"].forEach(function (id) {
        var el = porId(id);
        if (el) el.disabled = !activo;
    });
    var iniciar = porId("lab-iniciar");
    if (iniciar) iniciar.disabled = activo;
    var controles = porId("lab-controles");
    if (controles) controles.hidden = !activo;
}

async function cargarScript() {
    var respuesta = await fetch(SCRIPT_URL);
    if (!respuesta.ok) throw new Error("No se pudo descargar el script de preparación (HTTP " + respuesta.status + ")");
    await base.exec(await respuesta.text());
}

async function iniciarMotor() {
    if (base) return;
    if (iniciando) return iniciando;

    activarControles(false);
    estado("Iniciando PostgreSQL en el navegador. La primera carga puede tardar unos segundos…");

    iniciando = (async function () {
        var modulo = await import(PGLITE_URL);
        base = await modulo.PGlite.create({ dataDir: DATA_DIR, relaxedDurability: true });
        await cargarScript();
        activarControles(true);
        estado("Motor online: PostgreSQL mediante PGlite. Entorno listo y guardado en este navegador.");
        resultado("lab-resultado-neutro", "Escribí una consulta o cargá un ejemplo para empezar.");
    })();

    try {
        await iniciando;
    } catch (error) {
        base = null;
        activarControles(false);
        estado("No se pudo iniciar el motor: " + traducirError(error), true);
        resultado("lab-resultado-error", traducirError(error) + detalleTecnico(error));
    } finally {
        iniciando = null;
    }
}

async function ejecutar() {
    if (!base) return;
    var consulta = porId("lab-sql").value.trim();
    if (!consulta) {
        resultado("lab-resultado-neutro", "Escribí una consulta SQL antes de ejecutar.");
        return;
    }
    activarControles(false);
    estado("Ejecutando consulta…");
    try {
        var respuesta = await base.query(consulta);
        dibujarResultado(respuesta, consulta);
        estado("Consulta ejecutada. Motor online: PostgreSQL mediante PGlite.");
    } catch (error) {
        resultado("lab-resultado-error", traducirError(error) + detalleTecnico(error));
        estado("La consulta terminó con un error.", true);
    } finally {
        activarControles(true);
    }
}

async function corregir() {
    if (!base) return;
    var indice = Number(porId("lab-ejercicio").value);
    var consulta = porId("lab-sql").value.trim();

    if (!esConsultaUnica(consulta)) {
        resultado("lab-resultado-error", "Para corregir, escribí una sola consulta SELECT (sin punto y coma intermedio ni otras sentencias). El editor libre sí permite otras sentencias; podés reiniciar el entorno cuando quieras.");
        return;
    }

    activarControles(false);
    estado("Comparando resultados con la solución de referencia…");
    try {
        var esperado = await base.query(consultasReferencia[indice]);
        var real = await base.query(consulta);
        if (coinciden(real, esperado, indice)) {
            resultado("lab-resultado-ok", "✅ Correcto: tu consulta devuelve los mismos resultados que la solución de referencia.");
            if (typeof window.marcarCompletado === "function") window.marcarCompletado(indice);
            if (typeof window.mostrarSolucion === "function") window.mostrarSolucion(indice);
            if (typeof window.actualizarProgreso === "function") window.actualizarProgreso();
            if (typeof window.actualizarDots === "function") window.actualizarDots();
            if (typeof window.actualizarEstadoUI === "function") window.actualizarEstadoUI(indice);
            estado("Ejercicio " + (indice + 1) + " corregido sobre datos reales de PostgreSQL.");
        } else {
            var muestra = "<details class='lab-detalle'><summary>Ver resultado esperado (primeras filas)</summary><pre>" +
                escapar(esperado.rows.slice(0, 6).map(function (fila) {
                    return esperado.fields.map(function (campo) { return valorATexto(fila[campo.name]); }).join(" | ");
                }).join("\n")) + "</pre></details>";
            resultado("lab-resultado-error", "❌ Todavía no coincide. Tu consulta devolvió " + real.rows.length +
                " filas y se esperan " + esperado.rows.length + ". Revisá la consigna, los filtros y las agrupaciones." + muestra);
            estado("Los resultados no coinciden con la solución de referencia.", true);
        }
    } catch (error) {
        resultado("lab-resultado-error", traducirError(error) + detalleTecnico(error));
        estado("No se pudo corregir el ejercicio.", true);
    } finally {
        activarControles(true);
    }
}

async function reiniciar() {
    if (!base) return;
    if (!window.confirm("¿Reiniciar la base de práctica? Se borrarán solo las tablas Alumnos, Carreras y Materias de este editor y se volverán a crear con los datos originales.")) return;

    activarControles(false);
    estado("Reiniciando el entorno de práctica…");
    try {
        await base.exec("DROP TABLE IF EXISTS materias, alumnos, carreras CASCADE;");
        await cargarScript();
        activarControles(true);
        estado("Entorno reiniciado. Tablas y datos de ejemplo restaurados.");
        resultado("lab-resultado-neutro", "Base de práctica restaurada. Podés volver a ejecutar tus consultas.");
    } catch (error) {
        activarControles(true);
        resultado("lab-resultado-error", traducirError(error) + detalleTecnico(error));
        estado("No se pudo reiniciar el entorno.", true);
    }
}

function cargarEjemplo() {
    var indice = Number(porId("lab-ejercicio").value);
    porId("lab-sql").value = consultasReferencia[indice];
    resultado("lab-resultado-neutro", "Consultaste el ejemplo del ejercicio " + (indice + 1) + ". Probalo con «Ejecutar consulta» o usalo como punto de partida.");
}

function verConsigna() {
    var indice = Number(porId("lab-ejercicio").value);
    var tarjetas = document.querySelectorAll(".exercise-container .exercise-card");
    var destino = porId("lab-consigna-texto");
    if (!destino || !tarjetas[indice]) return;
    var enunciado = tarjetas[indice].querySelector(".exercise-statement");
    destino.innerHTML = enunciado ? enunciado.innerHTML : "";
    destino.hidden = false;
}

function configurar() {
    var selector = porId("lab-ejercicio");
    if (!selector) return;

    var tarjetas = document.querySelectorAll(".exercise-container .exercise-card");
    tarjetas.forEach(function (tarjeta, indice) {
        var titulo = tarjeta.querySelector(".exercise-title");
        var opcion = document.createElement("option");
        opcion.value = String(indice);
        opcion.textContent = (indice + 1) + " — " + (titulo ? titulo.textContent.trim() : "Ejercicio");
        selector.appendChild(opcion);
    });

    porId("lab-iniciar").addEventListener("click", iniciarMotor);
    porId("lab-ejecutar").addEventListener("click", ejecutar);
    porId("lab-corregir").addEventListener("click", corregir);
    porId("lab-reiniciar").addEventListener("click", reiniciar);
    porId("lab-ejemplo").addEventListener("click", cargarEjemplo);
    porId("lab-consigna").addEventListener("click", verConsigna);
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", configurar);
} else {
    configurar();
}

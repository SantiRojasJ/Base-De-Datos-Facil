var ejerciciosData = [
    {
        solucion: "SELECT A.nombre, C.nombre_carrera FROM Alumnos A INNER JOIN Carreras C ON A.id_carrera = C.id_carrera;",
        pista: "INNER JOIN combina filas que tienen coincidencia en ambas tablas. Usá ON para indicar la condición."
    },
    {
        solucion: "SELECT A.nombre, C.nombre_carrera FROM Alumnos A LEFT JOIN Carreras C ON A.id_carrera = C.id_carrera;",
        pista: "LEFT JOIN trae todas las filas de la tabla izquierda, aunque no haya coincidencia en la derecha."
    },
    {
        solucion: "SELECT A.nombre, C.nombre_carrera FROM Alumnos A RIGHT JOIN Carreras C ON A.id_carrera = C.id_carrera;",
        pista: "RIGHT JOIN trae todas las filas de la tabla derecha, aunque no haya coincidencia en la izquierda."
    },
    {
        solucion: "SELECT C.nombre_carrera, COUNT(*) AS cantidad FROM Alumnos A INNER JOIN Carreras C ON A.id_carrera = C.id_carrera GROUP BY C.nombre_carrera;",
        pista: "GROUP BY agrupa filas por columna. COUNT(*) cuenta las filas de cada grupo."
    },
    {
        solucion: "SELECT C.nombre_carrera, COUNT(*) AS cantidad FROM Alumnos A INNER JOIN Carreras C ON A.id_carrera = C.id_carrera GROUP BY C.nombre_carrera HAVING COUNT(*) > 3;",
        pista: "HAVING filtra después de GROUP BY. Es como WHERE pero para grupos."
    },
    {
        solucion: "SELECT * FROM Alumnos WHERE id_carrera IN (SELECT id_carrera FROM Carreras WHERE nombre_carrera LIKE 'S%');",
        pista: "Usá WHERE id_carrera IN (SELECT id_carrera FROM Carreras WHERE nombre_carrera LIKE 'S%')."
    },
    {
        solucion: "SELECT * FROM Alumnos WHERE nombre LIKE 'A%';",
        pista: "LIKE busca patrones. El % es un comodín para cualquier carácter."
    },
    {
        solucion: "SELECT * FROM Alumnos WHERE edad BETWEEN 20 AND 25;",
        pista: "BETWEEN incluye ambos valores extremos. Es equivalente a >= y <=."
    },
    {
        solucion: "SELECT A.nombre, C.nombre_carrera FROM Alumnos A INNER JOIN Carreras C ON A.id_carrera = C.id_carrera WHERE C.nombre_carrera = 'Ingeniería en Sistemas' ORDER BY A.nombre ASC;",
        pista: "Combiná INNER JOIN con WHERE para filtrar y ORDER BY para ordenar."
    },
    {
        solucion: "SELECT C.nombre_carrera, A.cantidad_alumnos, M.cantidad_materias FROM Carreras C INNER JOIN (SELECT id_carrera, COUNT(*) AS cantidad_alumnos FROM Alumnos GROUP BY id_carrera HAVING COUNT(*) > 2) AS A ON A.id_carrera = C.id_carrera INNER JOIN (SELECT id_carrera, COUNT(*) AS cantidad_materias FROM Materias GROUP BY id_carrera) AS M ON M.id_carrera = C.id_carrera ORDER BY A.cantidad_alumnos DESC;",
        pista: "Agrupá los alumnos por carrera y contá cuántos hay. Usá HAVING para quedarte solo con las carreras de más de dos alumnos. Después, agrupá las materias por carrera y contalas. Usá ambas consultas como subconsultas dentro de FROM, relacioná los resultados con Carreras mediante JOIN y ordená por cantidad de alumnos de forma descendente."
    }
];

var estado = {
    intentos: {},
    completados: {},
    respuestas: {}
};

var ejercicioActual = 0;
var totalEjercicios = ejerciciosData.length;
var CLAVE_STORAGE = "bdd-facil-ejercicios-consultas";

function cargarEstado() {
    try {
        var guardado = localStorage.getItem(CLAVE_STORAGE);
        if (guardado) {
            var parsed = JSON.parse(guardado);
            estado.intentos = parsed.intentos || {};
            estado.completados = parsed.completados || {};
            estado.respuestas = parsed.respuestas || {};
        }
    } catch (e) {
        estado = { intentos: {}, completados: {}, respuestas: {} };
    }
}

function guardarEstado() {
    try {
        localStorage.setItem(CLAVE_STORAGE, JSON.stringify(estado));
    } catch (e) {}
}

function normalizar(sql) {
    return sql
        .replace(/\/\*[\s\S]*?\*\//g, " ")
        .replace(/--[^\n]*/g, " ")
        .toLowerCase()
        .replace(/\[|\]/g, "")
        .replace(/\s+/g, " ")
        .trim();
}

function sinCadenas(sql) {
    return normalizar(sql).replace(/'(?:''|[^'])*'/g, "''");
}

function unaSentencia(sql) {
    var texto = sinCadenas(normalizar(sql)).replace(/;\s*$/, "");
    return texto.indexOf(";") === -1;
}

function coincide(sql, expresion) {
    return expresion.test(sinCadenas(normalizar(sql)));
}

function coincideConCadenas(sql, expresion) {
    return expresion.test(normalizar(sql));
}

function extraerGrupos(sql) {
    var grupos = [];
    for (var i = 0; i < sql.length; i++) {
        if (sql.charAt(i) !== "(") continue;
        var nivel = 0;
        for (var j = i; j < sql.length; j++) {
            if (sql.charAt(j) === "(") nivel++;
            if (sql.charAt(j) === ")") {
                nivel--;
                if (nivel === 0) {
                    grupos.push(sql.substring(i + 1, j));
                    i = j;
                    break;
                }
            }
        }
    }
    return grupos;
}

function sinGrupos(sql) {
    var texto = sql;
    var anterior;
    do {
        anterior = texto;
        texto = texto.replace(/\([^()]*\)/g, " ");
    } while (texto !== anterior);
    return texto;
}

function validarEjercicio10(respuesta) {
    var sql = normalizar(respuesta);
    var estructura = sinCadenas(sql);

    if (!unaSentencia(sql)) return false;
    if (/\b(insert|update|delete|drop|create|alter|truncate|union)\b/.test(estructura)) return false;
    if (!/\bselect\b/.test(estructura)) return false;
    if (!/\bfrom\s+[\w.]*carreras\b/.test(estructura) && !/\bjoin\s+[\w.]*carreras\b/.test(estructura)) return false;
    if (!/\bnombre_carrera\b/.test(estructura)) return false;
    if (!/\bcount\s*\(/.test(estructura)) return false;
    if (/\bcross\s+join\b/.test(estructura)) return false;

    var grupos = extraerGrupos(estructura).filter(function (grupo) {
        return /\bcount\s*\(/.test(grupo);
    });

    grupoAlumnos = null;
    var grupoMaterias = null;

    for (var i = 0; i < grupos.length; i++) {
        var grupo = grupos[i];
        if (/\balumnos\b/.test(grupo) && !/\bmaterias\b/.test(grupo)) grupoAlumnos = grupo;
        if (/\bmaterias\b/.test(grupo) && !/\balumnos\b/.test(grupo)) grupoMaterias = grupo;
    }

    if (!grupoAlumnos || !grupoMaterias) return false;
    if (!/\bcount\s*\(\s*(?:\*|[\w.]*id_alumno)\s*\)/.test(grupoAlumnos)) return false;
    if (!/\bcount\s*\(\s*(?:\*|[\w.]*id_materia)\s*\)/.test(grupoMaterias)) return false;

    function agrupadoOCorrelacionado(grupo) {
        return /\bgroup\s+by\s+[\w.]*id_carrera\b/.test(grupo) ||
            /\bwhere\s+[\w.]*id_carrera\s*=\s*[\w.]*id_carrera\b/.test(grupo);
    }

    if (!agrupadoOCorrelacionado(grupoAlumnos) || !agrupadoOCorrelacionado(grupoMaterias)) return false;

    var exterior = sinGrupos(estructura);
    if (/\balumnos\b/.test(exterior) && /\bmaterias\b/.test(exterior)) return false;
    if (!(/\bhaving\s+count\s*\([^)]*\)\s*>\s*2\b/.test(grupoAlumnos) ||
          /\bwhere\s+(?:count\s*\([^)]*\)|[\w.]+)\s*>\s*2\b/.test(exterior))) return false;

    var aliasConteo = [];
    var aliasEncontrados = grupoAlumnos.match(/\bcount\s*\([^)]*\)\s+(?:as\s+)?[a-z_]\w*/g) || [];
    aliasEncontrados.forEach(function (texto) {
        var nombre = texto.match(/\b(?:as\s+)?([a-z_]\w*)$/);
        if (nombre) aliasConteo.push(nombre[1]);
    });

    var orden = estructura.split(/\border\s+by\b/).pop();
    if (!/\bdesc\b/.test(orden)) return false;
    var ordenaPorAlumnos = aliasConteo.some(function (alias) {
        return new RegExp("\\b" + alias + "\\b").test(orden);
    }) || /\bcount\s*\(/.test(orden) || /\b2\s+desc\b/.test(orden);
    if (!ordenaPorAlumnos) return false;

    return (estructura.match(/\)\s+(?:as\s+)?[a-z_]\w*/g) || []).length >= 2;
}

var validadoresConsultas = [
    function (sql) {
        var e = sinCadenas(sql);
        var desdeAlumnos = /\bfrom\s+[\w.]*alumnos\b/.test(e) && /\bjoin\s+[\w.]*carreras\b/.test(e);
        var desdeCarreras = /\bfrom\s+[\w.]*carreras\b/.test(e) && /\bjoin\s+[\w.]*alumnos\b/.test(e);
        return unaSentencia(sql) && /\bselect\b/.test(e) && (desdeAlumnos || desdeCarreras) && /\bon\b/.test(e) &&
            (e.match(/\bid_carrera\b/g) || []).length >= 2 &&
            !/\b(left|right|full)\s+(outer\s+)?join\b|\bcross\s+join\b/.test(e);
    },
    function (sql) {
        var e = sinCadenas(sql);
        var desdeAlumnos = /\bfrom\s+[\w.]*alumnos\b[\s\S]*\bleft\s+(outer\s+)?join\s+[\w.]*carreras\b/.test(e);
        var desdeCarreras = /\bfrom\s+[\w.]*carreras\b[\s\S]*\bright\s+(outer\s+)?join\s+[\w.]*alumnos\b/.test(e);
        return unaSentencia(sql) && /\bselect\b/.test(e) && (desdeAlumnos || desdeCarreras) && /\bon\b/.test(e);
    },
    function (sql) {
        var e = sinCadenas(sql);
        var desdeAlumnos = /\bfrom\s+[\w.]*alumnos\b[\s\S]*\bright\s+(outer\s+)?join\s+[\w.]*carreras\b/.test(e);
        var desdeCarreras = /\bfrom\s+[\w.]*carreras\b[\s\S]*\bleft\s+(outer\s+)?join\s+[\w.]*alumnos\b/.test(e);
        return unaSentencia(sql) && /\bselect\b/.test(e) && (desdeAlumnos || desdeCarreras) && /\bon\b/.test(e);
    },
    function (sql) {
        var e = sinCadenas(sql);
        return unaSentencia(sql) && /\bselect\b/.test(e) && /\bcount\s*\(/.test(e) &&
            /\bgroup\s+by\b/.test(e) && /\balumnos\b/.test(e) && /\bcarreras\b/.test(e) &&
            /\bjoin\b/.test(e) && /\bid_carrera\b/.test(e) &&
            !/\bcount\s*\(\s*distinct\s+[\w.]*id_materia/.test(e);
    },
    function (sql) {
        var e = sinCadenas(sql);
        if (!validadoresConsultas[3](sql)) return false;
        return /\bhaving\s+count\s*\([^)]*\)\s*(?:>\s*3\b|>=\s*4\b)/.test(e) || /\bwhere\s+[\w.]+\s*>\s*3\b/.test(e);
    },
    function (sql) {
        var e = sinCadenas(sql);
        var subconsulta = /\b(?:in|exists)\s*\(\s*select[\s\S]*\bfrom\s+[\w.]*carreras\b/.test(e);
        var joinDirecto = /\bjoin\s+[\w.]*carreras\b/.test(e);
        return unaSentencia(sql) && /\bfrom\s+[\w.]*alumnos\b/.test(e) &&
            /\bid_carrera\b/.test(e) && coincideConCadenas(sql, /'s%'/) && (subconsulta || joinDirecto);
    },
    function (sql) {
        return unaSentencia(sql) && /\bfrom\s+[\w.]*alumnos\b/.test(sinCadenas(sql)) &&
            /\bwhere\s+[\w.]*nombre\s+like\b/.test(sinCadenas(sql)) && coincideConCadenas(sql, /'a%'/);
    },
    function (sql) {
        var e = sinCadenas(sql);
        var entre = /\bwhere\s+[\w.]*edad\s+between\s+20\s+and\s+25\b/.test(e) ||
            /\bwhere\s+[\w.]*edad\s*>=\s*20\s+and\s+[\w.]*edad\s*<=\s*25\b/.test(e) ||
            /\bwhere\s+[\w.]*edad\s*<=\s*25\s+and\s+[\w.]*edad\s*>=\s*20\b/.test(e);
        return unaSentencia(sql) && /\bfrom\s+[\w.]*alumnos\b/.test(e) && entre;
    },
    function (sql) {
        var e = sinCadenas(sql);
        return unaSentencia(sql) && /\bselect\b/.test(e) && /\balumnos\b/.test(e) && /\bcarreras\b/.test(e) &&
            /\bjoin\b/.test(e) && coincideConCadenas(sql, /'ingeniería en sistemas'/) &&
            /\bwhere\b/.test(e) && /\border\s+by\s+[\w.]*nombre\b/.test(e);
    },
    validarEjercicio10
];

function getIntentos(index) {
    return estado.intentos[index] || 0;
}

function setIntentos(index, valor) {
    estado.intentos[index] = valor;
    guardarEstado();
}

function estaCompletado(index) {
    return !!estado.completados[index];
}

function marcarCompletado(index) {
    estado.completados[index] = true;
    guardarEstado();
}

function guardarRespuesta(index, texto) {
    estado.respuestas[index] = texto;
    guardarEstado();
}

function corregir(index) {
    if (estaCompletado(index)) return;

    var textarea = document.getElementById("respuesta-" + index);
    var resultado = document.getElementById("resultado-" + index);
    var intentosEl = document.getElementById("intentos-" + index);

    if (!textarea || !resultado) return;

    var respuesta = textarea.value.trim();

    if (!respuesta) {
        resultado.className = "result-message result-empty";
        resultado.innerHTML = "Escribí tu respuesta primero.";
        return;
    }

    var validador = validadoresConsultas[index];
    var esCorrecta = typeof validador === "function" ? validador(respuesta) : false;

    if (esCorrecta) {
        resultado.className = "result-message result-correct";
        resultado.innerHTML = "✅ Correcto. Excelente trabajo.";
        marcarCompletado(index);
        guardarRespuesta(index, respuesta);
        mostrarSolucion(index);
        actualizarProgreso();
        actualizarDots();
        actualizarEstadoUI(index);
    } else {
        var intentos = getIntentos(index);
        intentos++;
        setIntentos(index, intentos);

        resultado.className = "result-message result-incorrect";

        if (intentos >= 3) {
            resultado.innerHTML = "❌ Incorrecto. Mirá la pista y la solución para entender el ejercicio.";
            mostrarPista(index);
            habilitarSolucion(index);
        } else {
            resultado.innerHTML = "❌ Incorrecto. Intento " + intentos + " de 3.";
        }

        intentosEl.textContent = "Intentos: " + intentos + "/3";
        guardarRespuesta(index, respuesta);
        actualizarEstadoUI(index);
    }
}

function mostrarPista(index) {
    var pista = document.getElementById("pista-" + index);
    if (pista) {
        pista.classList.add("visible");
    }
}

function habilitarSolucion(index) {
    var btn = document.getElementById("btn-solucion-" + index);
    if (btn) {
        btn.classList.remove("locked");
        btn.disabled = false;
    }
}

function mostrarSolucion(index) {
    var solucion = document.getElementById("solucion-" + index);
    if (solucion) {
        solucion.classList.add("visible");
    }
}

function toggleSolucion(index) {
    var btn = document.getElementById("btn-solucion-" + index);
    if (btn && btn.classList.contains("locked")) return;

    var solucion = document.getElementById("solucion-" + index);
    if (!solucion) return;

    if (solucion.classList.contains("visible")) {
        solucion.classList.remove("visible");
        if (btn) btn.innerHTML = "👁️ Mostrar solución";
    } else {
        solucion.classList.add("visible");
        if (btn) btn.innerHTML = "🙈 Ocultar solución";
    }
}

function mostrarEjercicio(index) {
    if (index < 0 || index >= totalEjercicios) return;

    ejercicioActual = index;

    var cards = document.querySelectorAll(".exercise-card");
    for (var i = 0; i < cards.length; i++) {
        cards[i].style.display = i === index ? "block" : "none";
    }

    restaurarEstadoEjercicio(index);
    actualizarProgreso();
    actualizarDots();
    actualizarEstadoUI(index);
    actualizarBotonesNav();

    var container = document.querySelector(".exercise-container");
    if (container) {
        container.style.opacity = "0";
        container.style.transform = "translateY(12px)";
        requestAnimationFrame(function () {
            container.style.transition = "opacity 0.35s ease, transform 0.35s ease";
            container.style.opacity = "1";
            container.style.transform = "translateY(0)";
        });
    }
}

function restaurarEstadoEjercicio(index) {
    var textarea = document.getElementById("respuesta-" + index);
    var resultado = document.getElementById("resultado-" + index);
    var intentosEl = document.getElementById("intentos-" + index);
    var pista = document.getElementById("pista-" + index);
    var btnSolucion = document.getElementById("btn-solucion-" + index);

    if (textarea && estado.respuestas[index]) {
        textarea.value = estado.respuestas[index];
    }

    var intentos = getIntentos(index);

    if (intentosEl) {
        if (estaCompletado(index)) {
            intentosEl.textContent = "✅ Completado";
            intentosEl.className = "attempt-count completed";
        } else {
            intentosEl.textContent = "Intentos: " + intentos + "/3";
            intentosEl.className = "attempt-count";
        }
    }

    if (estaCompletado(index)) {
        if (resultado) {
            resultado.className = "result-message result-correct";
            resultado.innerHTML = "✅ Correcto. Excelente trabajo.";
        }
        mostrarSolucion(index);
        if (btnSolucion) {
            btnSolucion.innerHTML = "👁️ Mostrar solución";
        }
    } else if (intentos >= 3) {
        if (resultado) {
            resultado.className = "result-message result-incorrect";
            resultado.innerHTML = "❌ Incorrecto. Mirá la pista y la solución para entender el ejercicio.";
        }
        mostrarPista(index);
        habilitarSolucion(index);
    }
}

function actualizarEstadoUI(index) {
    var intentosEl = document.getElementById("intentos-" + index);
    if (!intentosEl) return;

    if (estaCompletado(index)) {
        intentosEl.textContent = "✅ Completado";
        intentosEl.className = "attempt-count completed";
    } else {
        var intentos = getIntentos(index);
        intentosEl.textContent = "Intentos: " + intentos + "/3";
        intentosEl.className = "attempt-count";
    }
}

function siguienteEjercicio() {
    if (ejercicioActual < totalEjercicios - 1) {
        mostrarEjercicio(ejercicioActual + 1);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }
}

function ejercicioAnterior() {
    if (ejercicioActual > 0) {
        mostrarEjercicio(ejercicioActual - 1);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }
}

function irAEjercicio(index) {
    mostrarEjercicio(index);
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function actualizarProgreso() {
    var completados = 0;
    for (var i = 0; i < totalEjercicios; i++) {
        if (estaCompletado(i)) completados++;
    }

    var porcentaje = (completados / totalEjercicios) * 100;
    var fill = document.querySelector(".progress-fill");
    var count = document.querySelector(".progress-count");

    if (fill) fill.style.width = porcentaje + "%";
    if (count) count.textContent = completados + " / " + totalEjercicios;

    var msg = document.getElementById("completion-message");
    if (msg) {
        if (completados === totalEjercicios) {
            msg.classList.add("visible");
            localStorage.setItem("nivel2_completado", "true");
        } else {
            msg.classList.remove("visible");
        }
    }
}

function actualizarDots() {
    var dots = document.querySelectorAll(".dot");
    for (var i = 0; i < dots.length; i++) {
        dots[i].classList.remove("active");
        dots[i].classList.remove("completed");

        if (i === ejercicioActual) {
            dots[i].classList.add("active");
        }
        if (estaCompletado(i) && i !== ejercicioActual) {
            dots[i].classList.add("completed");
        }
    }
}

function actualizarBotonesNav() {
    var btnAnterior = document.getElementById("btn-anterior");
    var btnSiguiente = document.getElementById("btn-siguiente");

    if (btnAnterior) btnAnterior.disabled = ejercicioActual === 0;
    if (btnSiguiente) btnSiguiente.disabled = ejercicioActual === totalEjercicios - 1;
}

document.addEventListener("keydown", function (e) {
    if (e.target && e.target.tagName === "TEXTAREA") return;
    if (e.key === "ArrowRight" || e.key === "Right") siguienteEjercicio();
    if (e.key === "ArrowLeft" || e.key === "Left") ejercicioAnterior();
});

document.addEventListener("DOMContentLoaded", function () {
    cargarEstado();

    var textareas = document.querySelectorAll(".sql-answer");
    for (var i = 0; i < textareas.length; i++) {
        (function (ta, idx) {
            ta.addEventListener("input", function () {
                guardarRespuesta(idx, ta.value);
            });
        })(textareas[i], i);
    }

    mostrarEjercicio(0);
    actualizarBotonesNav();
});

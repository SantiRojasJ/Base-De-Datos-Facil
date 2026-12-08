(function () {
    "use strict";

    var CLIENTE = "ca-pub-1323641111499660";
    var CLAVE = "bdd-consent";
    var CLAVE_LEGACY = "cookies";
    var adsenseCargado = false;

    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== "function") {
        window.gtag = function () {
            window.dataLayer.push(arguments);
        };
    }

    window.gtag("consent", "default", {
        ad_storage: "denied",
        analytics_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
        wait_for_update: 500
    });

    function injectarCss() {
        if (document.getElementById("bdd-consent-css")) return;
        var enlace = document.createElement("link");
        enlace.id = "bdd-consent-css";
        enlace.rel = "stylesheet";
        enlace.href = "/css/consent.css";
        document.head.appendChild(enlace);
    }

    function cargarAdsense() {
        if (adsenseCargado) return;
        adsenseCargado = true;
        var script = document.createElement("script");
        script.async = true;
        script.crossOrigin = "anonymous";
        script.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + CLIENTE;
        document.head.appendChild(script);
    }

    function leerEstado() {
        try {
            var valor = localStorage.getItem(CLAVE);
            if (valor === "all" || valor === "essential") return valor;
            var anterior = localStorage.getItem(CLAVE_LEGACY);
            if (anterior === "accepted") return "all";
            if (anterior === "rejected") return "essential";
        } catch (error) {
            return null;
        }
        return null;
    }

    function guardarEstado(estado) {
        try {
            localStorage.setItem(CLAVE, estado);
            localStorage.setItem(CLAVE_LEGACY, estado === "all" ? "accepted" : "rejected");
        } catch (error) {
            return;
        }
    }

    function aplicarEstado(estado) {
        var concedido = estado === "all";
        window.gtag("consent", "update", {
            ad_storage: concedido ? "granted" : "denied",
            analytics_storage: concedido ? "granted" : "denied",
            ad_user_data: concedido ? "granted" : "denied",
            ad_personalization: concedido ? "granted" : "denied"
        });
        if (concedido) cargarAdsense();
    }

    function crearBotonFlotante() {
        if (document.getElementById("bdd-consent-button")) return;
        var boton = document.createElement("button");
        boton.id = "bdd-consent-button";
        boton.className = "cookie-flotante";
        boton.type = "button";
        boton.textContent = "🍪 Cookies";
        boton.setAttribute("aria-label", "Cambiar preferencias de cookies");
        boton.addEventListener("click", function () {
            window.bddConsent.abrir();
        });
        document.body.appendChild(boton);
    }

    function ocultarBanner() {
        var banner = document.getElementById("cookie-banner");
        if (banner) banner.classList.remove("show");
    }

    function crearBanner() {
        var banner = document.getElementById("cookie-banner");
        if (!banner) {
            banner = document.createElement("div");
            banner.id = "cookie-banner";
            banner.className = "cookie-banner";
            banner.innerHTML = '<p>Usamos cookies de publicidad solo si das tu consentimiento. Puedes cambiar tu elección en cualquier momento. <a href="/legal/privacidad.html">Política de privacidad</a>.</p>' +
                '<div class="cookie-buttons">' +
                '<button type="button" data-consent="all">Aceptar todo</button>' +
                '<button type="button" data-consent="essential">Rechazar</button>' +
                '</div>';
            document.body.appendChild(banner);
        }
        var botones = banner.querySelectorAll("button[data-consent]");
        for (var i = 0; i < botones.length; i += 1) {
            botones[i].onclick = function () {
                if (this.getAttribute("data-consent") === "all") {
                    window.bddConsent.aceptarTodo();
                } else {
                    window.bddConsent.rechazarTodo();
                }
            };
        }
        return banner;
    }

    window.bddConsent = {
        estado: leerEstado,
        aceptarTodo: function () {
            guardarEstado("all");
            aplicarEstado("all");
            ocultarBanner();
            crearBotonFlotante();
        },
        rechazarTodo: function () {
            guardarEstado("essential");
            aplicarEstado("essential");
            ocultarBanner();
            crearBotonFlotante();
        },
        abrir: function () {
            var banner = crearBanner();
            banner.classList.add("show");
        }
    };

    window.aceptarCookies = window.bddConsent.aceptarTodo;
    window.rechazarCookies = window.bddConsent.rechazarTodo;

    injectarCss();

    var estadoInicial = leerEstado();
    if (estadoInicial) {
        aplicarEstado(estadoInicial);
        crearBotonFlotante();
    } else {
        window.setTimeout(function () {
            window.bddConsent.abrir();
        }, 800);
    }
}());

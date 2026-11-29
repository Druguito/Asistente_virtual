/* MODO PRÁCTICA de Giorgito — motor común.
 *
 * La vista lo incluye SOLO con ?practica=1: jQuery, luego el guion de la pantalla (VergarinPracticaXxx.js),
 * luego este archivo, y todo ANTES del código de la pantalla.
 *
 * SEGURIDAD (lo primero que hace, y por eso el orden importa):
 *   - Toda petición de jQuery se responde aquí con datos inventados: no sale a la red.
 *   - fetch, XMLHttpRequest, sendBeacon, envío de formularios y window.open quedan bloqueados.
 *   - Un escudo impide hacer clic o escribir en la pantalla: solo Giorgito la mueve.
 * Así no se puede grabar nada, ni por error.
 */
(function ($) {
    'use strict';
    if (!$ || window.VergarinPractica) return;
    window.VergarinPractica = true;

    var SALIDA = location.pathname; // la misma pantalla sin ?practica=1
    var META = +((location.search.match(/[?&]paso=(\d+)/) || [])[1] || 0); // al volver atrás se repite hasta este paso

    // ───── 1. Cortar la comunicación con el servidor ─────
    // los datos inventados los pone el guion; sin guion, igual no sale nada a la red
    function responder(url, datos) {
        if (window.VergarinGuion) return window.VergarinGuion.falsa(url, datos);
        return { success: false, message: 'Modo práctica', data: [] };
    }
    function transporte(opciones) {
        var t;
        return {
            send: function (cabeceras, listo) {
                t = setTimeout(function () {
                    var r = responder(String(opciones.url), String(opciones.data || ''));
                    var html = typeof r === 'string'; // algunas pantallas piden pedazos de página
                    listo(200, 'OK', { text: html ? r : JSON.stringify(r) }, 'content-type: ' + (html ? 'text/html' : 'application/json'));
                }, (window.VergarinGuion && window.VergarinGuion.demora && window.VergarinGuion.demora(String(opciones.url))) || 250);
            },
            abort: function () { clearTimeout(t); }
        };
    }
    $.ajaxTransport('+*', transporte);
    $.ajaxTransport('+script', transporte);

    function bloqueado() { throw new Error('Modo práctica: sin conexión con el servidor'); }
    XMLHttpRequest.prototype.send = bloqueado;
    window.fetch = function () { return Promise.reject(new Error('Modo práctica: sin conexión con el servidor')); };
    if (navigator.sendBeacon) navigator.sendBeacon = function () { return false; };
    HTMLFormElement.prototype.submit = function () {};
    document.addEventListener('submit', function (e) { e.preventDefault(); e.stopImmediatePropagation(); }, true);
    window.open = function () { return null; };

    // el teclado solo funciona dentro de la tarjeta de Giorgito
    ['keydown', 'keypress', 'keyup'].forEach(function (tipo) {
        window.addEventListener(tipo, function (e) {
            if (e.target.closest && e.target.closest('.pb-tour, .vp-barra')) return;
            e.preventDefault(); e.stopImmediatePropagation();
        }, true);
    });

    // la sala que la persona tenía elegida se guarda y se devuelve al salir
    var SALA_ANTES = null;
    try { SALA_ANTES = sessionStorage.getItem('empresaSeleccionada'); sessionStorage.removeItem('empresaSeleccionada'); } catch (e) {}
    window.addEventListener('pagehide', function () {
        try {
            if (SALA_ANTES === null) sessionStorage.removeItem('empresaSeleccionada');
            else sessionStorage.setItem('empresaSeleccionada', SALA_ANTES);
        } catch (e) {}
    });

    // la celebración es solo dibujo; las etiquetas <script> no pasan por los bloqueos de arriba
    var propio = document.currentScript;
    if (propio) {
        var fiesta = document.createElement('script');
        fiesta.src = propio.src.replace(/VergarinPractica\.js.*$/, 'VergarinFiesta.js?v=5');
        document.head.appendChild(fiesta);
    }

    // ───── 2. Guion de la pantalla ─────
    var GUION = window.VergarinGuion;
    if (GUION && GUION.preparar) GUION.preparar();
    var PASOS = GUION ? GUION.pasos : [{ t: 'Práctica no disponible', x: 'Esta pantalla todavía no tiene práctica.' }];
    window.VergarinPasos = PASOS;

    // ───── 3. Giorgito ─────
    var foco, tarjeta, actual = 0;
    function crear(tag, cls, texto) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        if (texto != null) e.textContent = texto;
        return e;
    }
    function salir() { location.replace(SALIDA); }
    // para el ✓ de "Conoce el sistema": se anota la pantalla practicada en este navegador
    function anotarHecha() {
        try {
            var ruta = SALIDA.split('index.php/').pop().replace(/^\/+|\/+$/g, '').toLowerCase();
            var k = 'vergarin.hecho.' + (localStorage.getItem('vergarin.quien') || '');
            var h = JSON.parse(localStorage.getItem(k) || '{}');
            h['p:' + ruta] = 1; localStorage.setItem(k, JSON.stringify(h));
        } catch (e) {}
    }
    function objetivo() {
        var p = PASOS[actual];
        return p.sel ? $(p.sel).filter(':visible')[0] || null : null;
    }
    function ubicar() {
        if (!foco) return;
        var e = objetivo(), s = foco.style;
        if (!e) { s.left = '50%'; s.top = '40%'; s.width = s.height = '0px'; return; }
        var r = e.getBoundingClientRect(), izq = r.left, der = r.right;
        var tabla = e.closest('.table-responsive'); // lo que se sale de la tabla no se ve: no se resalta
        if (tabla && tabla !== e) { var c = tabla.getBoundingClientRect(); izq = Math.max(izq, c.left); der = Math.min(der, c.right); }
        s.left = (izq - 6) + 'px'; s.top = (r.top - 6) + 'px';
        s.width = (der - izq + 12) + 'px'; s.height = (r.height + 12) + 'px';
    }
    function enfocar() {
        var e = objetivo();
        tarjeta.classList.remove('arriba');
        if (e) {
            e.scrollIntoView({ behavior: 'auto', block:e.offsetHeight > window.innerHeight * 0.5 ? 'start' : 'center' });
            setTimeout(function () {
                var r = e.getBoundingClientRect();
                if (r.bottom > tarjeta.getBoundingClientRect().top && r.top > window.innerHeight * 0.3) tarjeta.classList.add('arriba');
            }, 400);
        }
        ubicar(); setTimeout(ubicar, 450); setTimeout(ubicar, 900);
    }
    function pintar(p, aviso, puedeSeguir) {
        var ultimo = actual === PASOS.length - 1;
        tarjeta.innerHTML = '<div class="pb-tour-txt"><small></small><b></b><p></p><div class="pb-tour-btn"></div></div>';
        tarjeta.querySelector('small').textContent = '🎓 Práctica · paso ' + (actual + 1) + ' de ' + PASOS.length;
        tarjeta.querySelector('.pb-tour-txt > b').textContent = p.t;
        tarjeta.querySelector('p').innerHTML = aviso || p.x; // textos fijos de este archivo
        var barra = tarjeta.querySelector('.pb-tour-btn');
        var bSalir = crear('button', '', 'Salir'); bSalir.type = 'button'; bSalir.onclick = salir;
        barra.appendChild(bSalir); barra.appendChild(crear('span'));
        if (actual) {
            var ant = crear('button', '', 'Anterior'); ant.type = 'button'; ant.disabled = !puedeSeguir;
            ant.onclick = function () { location.replace(SALIDA + '?practica=1&paso=' + (actual - 1)); };
            barra.appendChild(ant);
        }
        var sig = crear('button', 'sig', ultimo ? 'Terminar' : 'Siguiente'); sig.type = 'button';
        sig.disabled = !puedeSeguir; sig.style.opacity = puedeSeguir ? '1' : '.45';
        sig.onclick = function () { if (ultimo) salir(); else ir(actual + 1); };
        if (ultimo && puedeSeguir && GUION) anotarHecha();
        barra.appendChild(sig);
        // al terminar, se puede continuar con la práctica de la pantalla siguiente (el permiso lo valida el servidor)
        if (ultimo && puedeSeguir && GUION && GUION.sigue && (!GUION.sigue.puede || GUION.sigue.puede()) && propio) {
            var fila = crear('div', 'pb-tour-btn pb-sigue');
            var seguir = crear('button', '', GUION.sigue.texto); seguir.type = 'button';
            var base = propio.src.slice(0, propio.src.lastIndexOf('js/VergarinPractica'));
            seguir.onclick = function () { location.href = base + 'index.php/' + GUION.sigue.ruta + '?practica=1'; };
            fila.appendChild(seguir);
            tarjeta.querySelector('.pb-tour-txt').appendChild(fila);
        }
    }
    function ir(n) {
        actual = n;
        var p = PASOS[n], desde = Date.now(), repitiendo = n < META;
        if (repitiendo) tarjeta.innerHTML = '<div class="pb-tour-txt"><small>🎓 Práctica</small><b>Volviendo atrás…</b><p>Un momento.</p></div>';
        else pintar(p, 'Un momento…', false);
        if (p.hacer) p.hacer();
        (function esperar() {
            if (actual !== n) return;
            if (!p.listo || p.listo()) {
                setTimeout(function () {
                    if (repitiendo) { ir(n + 1); return; }
                    if (META) { META = 0; $.fx.off = false; }
                    pintar(p, null, true); enfocar();
                    if (p.fiesta && window.vergarinFiesta) window.vergarinFiesta(p.fiesta);
                }, p.hacer ? (repitiendo ? 300 : 500) : 0);
                return;
            }
            if (Date.now() - desde > 8000) { META = 0; pintar(p, 'Algo de la pantalla no respondió como esperaba. Sal y vuelve a intentarlo.', false); return; }
            setTimeout(esperar, 200);
        })();
    }

    $(function () {
        var barra = crear('div', 'vp-barra');
        barra.appendChild(crear('b', '', 'MODO PRÁCTICA'));
        barra.appendChild(crear('span', '', 'Datos inventados: nada se guarda'));
        var b = crear('button', '', 'Salir de la práctica'); b.type = 'button'; b.onclick = salir;
        barra.appendChild(b);
        var escudo = crear('div', 'vp-escudo');
        foco = crear('div', 'pb-foco pb-g'); tarjeta = crear('div', 'pb-tour pb-g');
        [escudo, foco, tarjeta, barra].forEach(function (e) { document.body.appendChild(e); });
        window.addEventListener('resize', ubicar); window.addEventListener('scroll', ubicar, true);
        setInterval(ubicar, 250); // la pantalla se mueve sola (animaciones, tablas): el resaltado la sigue

        // se espera a que el código de la pantalla termine de enlazar sus botones
        setTimeout(function () {
            if (!GUION || !$(GUION.requiere || '.empresa-btn').length) {
                PASOS.length = 1;
                pintar(PASOS[0], GUION ? GUION.sinSalas : null, true);
                return;
            }
            META = Math.min(META, PASOS.length - 1);
            if (META) $.fx.off = true; // al repetir no se esperan animaciones
            ir(0);
        }, 600);
    });
})(window.jQuery);

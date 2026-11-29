/* Giorgito en todo el sistema (Pulso de Bodega tiene su propia versión: BodegaMascota.js).
 * Lo carga mapa_sistema.js. Los destinos llegan del servidor YA filtrados por permisos
 * (asistente/mapa): aquí no se decide ni se guarda nada sobre accesos, y no se consultan datos. */
(function () {
    'use strict';
    if (window.vergarinCargado || document.querySelector('.pb-raiz')) return;
    window.vergarinCargado = true;

    var yo = document.currentScript;
    var BASE = yo ? yo.src.replace(/js\/Vergarin\.js.*$/, '') : '/';
    var IDX = BASE + 'index.php/';

    var DESTINOS = [], ui = {}, saludado = false;
    var VACIAS = ['de', 'del', 'la', 'el', 'los', 'las', 'un', 'una'];

    var SVG =
        '<svg viewBox="0 0 100 100" class="pb-svg" aria-hidden="true">' +
        '<ellipse cx="50" cy="94" rx="26" ry="4" fill="rgba(0,0,0,.28)"/>' +
        '<g class="pb-cuerpo">' +
        '<line x1="50" y1="14" x2="50" y2="26" stroke="#8fe6d9" stroke-width="3" stroke-linecap="round"/><circle class="pb-bola" cx="50" cy="12" r="5" fill="#fbbf24"/>' +
        '<rect x="20" y="26" width="60" height="58" rx="14" fill="#d9a35f"/>' +
        '<rect x="20" y="26" width="60" height="16" rx="10" fill="#e8b774"/>' +
        '<rect x="43" y="26" width="14" height="58" fill="rgba(255,255,255,.22)"/>' +
        '<g class="pb-ojos"><ellipse cx="38" cy="54" rx="6" ry="7" fill="#fff"/><ellipse cx="62" cy="54" rx="6" ry="7" fill="#fff"/>' +
        '<circle cx="39.5" cy="55" r="3.2" fill="#0b2a3a"/><circle cx="63.5" cy="55" r="3.2" fill="#0b2a3a"/></g>' +
        '<path class="pb-boca" d="M42 68 Q50 75 58 68" stroke="#7a4a1d" stroke-width="3" fill="none" stroke-linecap="round"/>' +
        '<circle cx="30" cy="66" r="4" fill="rgba(244,114,114,.45)"/><circle cx="70" cy="66" r="4" fill="rgba(244,114,114,.45)"/>' +
        '<rect class="pb-brazo" x="76" y="52" width="14" height="7" rx="3.5" fill="#d9a35f"/>' +
        '<rect x="10" y="52" width="14" height="7" rx="3.5" fill="#d9a35f"/>' +
        '</g></svg>';

    function norm(t) {
        return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ ]/g, ' ').replace(/\s+/g, ' ').trim();
    }
    // raíz simple para que calcen plurales: "facturas" = "factura", "partes" = "parte"
    // y las distintas formas de decir "crear" se juntan en una
    function raiz(p) {
        if (/^(creo|crea|creas|creamos|cree|ingreso|ingresa|ingresar|hago|hacer|genero|generar|nuevo|nueva)$/.test(p)) return 'crear';
        return p.length > 3 ? p.replace(/s$/, '') : p;
    }
    function palabras(t) {
        return norm(t).split(' ').filter(function (p) { return p && VACIAS.indexOf(p) === -1; }).map(raiz);
    }
    // Una clave calza si TODAS sus palabras están en la pregunta; las claves más largas pesan más
    function buscar(texto) {
        var dichas = palabras(texto);
        var lista = DESTINOS.map(function (d) {
            var pts = 0;
            d.claves.concat([d.titulo]).forEach(function (clave) {
                var k = palabras(clave);
                if (k.length && k.every(function (p) { return dichas.indexOf(p) !== -1; })) pts = Math.max(pts, k.length * 2);
            });
            return { d: d, pts: pts };
        }).filter(function (x) { return x.pts > 0; });

        // sin coincidencia completa: ofrece lo que comparta alguna palabra
        if (!lista.length) {
            lista = DESTINOS.map(function (d) {
                var k = palabras(d.claves.join(' ') + ' ' + d.titulo);
                return { d: d, pts: dichas.filter(function (p) { return p.length > 3 && k.indexOf(p) !== -1; }).length };
            }).filter(function (x) { return x.pts > 0; });
        }
        lista.sort(function (a, b) { return b.pts - a.pts; });
        if (!lista.length) return [];
        var tope = lista[0].pts;
        return lista.filter(function (x) { return x.pts === tope; }).slice(0, 4).map(function (x) { return x.d; });
    }

    function el(tag, cls, texto) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        if (texto != null) e.textContent = texto;
        return e;
    }
    function bajar() { ui.log.scrollTop = ui.log.scrollHeight; }
    function msg(texto, quien) {
        var m = el('div', 'pb-msg ' + (quien || 'bot'), texto);
        ui.log.appendChild(m); bajar();
        return m;
    }
    function chips(lista, accion) {
        var c = el('div', 'pb-chips');
        lista.forEach(function (d) {
            var b = el('button', 'pb-chip', d.titulo); b.type = 'button';
            b.addEventListener('click', function () { accion(d); });
            c.appendChild(b);
        });
        ui.log.appendChild(c); bajar();
    }
    function estoyEn(d) {
        var aqui = location.pathname.replace(/\/+$/, '').toLowerCase();
        if (d.ruta) return aqui.slice(-(d.ruta.length + 1)) === '/' + d.ruta.toLowerCase();
        return aqui === new URL(IDX, location.href).pathname.replace(/\/+$/, '').toLowerCase();
    }

    // ───── Recorrido "Enséñame" (textos en VergarinRecorridos.js) ─────
    var tour = null;
    function pantalla() {
        // el selector no tiene ruta propia (se ve en la raíz): se reconoce por sus tarjetas
        var enSelector = !!document.querySelector('.selector-card-link');
        return DESTINOS.filter(function (d) { return enSelector ? d.id === 'selector' : d.ruta && estoyEn(d); })[0];
    }
    function pasosDe(d) { return (d && window.VERGARIN_RECORRIDOS && window.VERGARIN_RECORRIDOS[d.id]) || null; }
    // el elemento de la pantalla (no del mapa ni del propio chat) que esté a la vista
    function visible(paso) {
        if (!paso.sel) return null;
        var e = null;
        [].concat(paso.sel).some(function (sel) { e = aLaVista(sel); return !!e; });
        if (!e) return null;
        return (paso.zona && e.closest(paso.zona)) || e;
    }
    function aLaVista(sel) {
        return Array.prototype.filter.call(document.querySelectorAll(sel), function (x) {
            return !x.closest('.mapa-panel, .pb-raiz') && x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden';
        })[0] || null;
    }
    // cierra la ventana que abrió el recorrido; devuelve true si había una
    function cerrarAbierta() {
        if (!tour || !tour.abrio) return false;
        tour.abrio = false;
        if (window.Swal && document.querySelector('.swal2-popup')) window.Swal.close();
        Array.prototype.forEach.call(document.querySelectorAll('.modal.show [data-dismiss="modal"], .modal.show [data-bs-dismiss="modal"]'), function (b) {
            if (b.closest('.modal-header')) b.click();
        });
        return true;
    }
    function iniciarRecorrido() {
        var pasos = pasosDe(pantalla());
        if (!pasos || tour) return;
        pasos = pasos.filter(function (x) { return (!x.soloSi || document.querySelector(x.soloSi)) && (!x.sel || x.despues || visible(x)); });
        if (!pasos.length) return;
        abrir(false);
        tour = { pasos: pasos, i: 0, foco: el('div', 'pb-foco pb-g'), card: el('div', 'pb-tour pb-g') };
        document.body.appendChild(tour.foco); document.body.appendChild(tour.card);
        window.addEventListener('resize', ubicarFoco); window.addEventListener('scroll', ubicarFoco, true);
        tour.reloj = setInterval(ubicarFoco, 300); // lo marcado puede aparecer o moverse (ventanas, cargas)
        paso(0);
    }
    function ubicarFoco() {
        if (!tour) return;
        var e = visible(tour.pasos[tour.i]), f = tour.foco.style;
        if (!e) { f.left = '50%'; f.top = '40%'; f.width = f.height = '0px'; return; } // solo oscurece
        var r = e.getBoundingClientRect();
        f.left = (r.left - 6) + 'px'; f.top = (r.top - 6) + 'px';
        f.width = (r.width + 12) + 'px'; f.height = (r.height + 12) + 'px';
    }
    function boton(texto, cls, fn) {
        var b = el('button', cls, texto); b.type = 'button'; b.addEventListener('click', fn); return b;
    }
    function paso(i) {
        tour.i = i;
        var p = tour.pasos[i], ultimo = i === tour.pasos.length - 1;
        var aqui = pantalla();
        if (ultimo && aqui && window.VergarinConoce) window.VergarinConoce.marcar('g:' + aqui.id);
        var cerro = cerrarAbierta();
        tour.card.innerHTML = '<div class="pb-tour-av">' + SVG + '</div><div class="pb-tour-txt"><small></small><b></b><p></p><div class="pb-tour-btn"></div></div>';
        if (window.vergarinVestir) window.vergarinVestir(tour.card);
        tour.card.querySelector('small').textContent = 'Paso ' + (i + 1) + ' de ' + tour.pasos.length;
        tour.card.querySelector('.pb-tour-txt > b').textContent = p.t;
        tour.card.querySelector('p').innerHTML = p.x; // textos fijos de VergarinRecorridos.js
        var barra = tour.card.querySelector('.pb-tour-btn');
        barra.appendChild(boton('Salir', '', terminarRecorrido));
        barra.appendChild(el('span'));
        if (i) barra.appendChild(boton('Anterior', '', function () { paso(i - 1); }));
        barra.appendChild(boton(ultimo ? 'Terminar' : 'Siguiente', 'sig', function () { if (ultimo) terminarRecorrido(); else paso(i + 1); }));

        // seguir a otra guía (solo a pantallas que el usuario tiene permitidas)
        var destino = null;
        (p.sigue || []).some(function (id) { destino = DESTINOS.filter(function (d) { return d.id === id; })[0] || null; return !!destino; });
        if (destino) {
            var fila = el('div', 'pb-tour-btn pb-sigue');
            fila.appendChild(boton('🎓 Seguir: ' + destino.titulo, '', function () { location.href = IDX + destino.ruta + '?ensename=1'; }));
            if (conPractica(destino)) fila.appendChild(boton('🕹️ Practicarlo', '', function () { location.href = IDX + destino.ruta + '?practica=1'; }));
            var cuerpo = tour.card.querySelector('.pb-tour-txt');
            cuerpo.insertBefore(fila, barra);
        }

        enfocarPaso(p);
        preparar(i, p, cerro);
    }
    function aviso(texto) {
        var a = el('i', 'pb-aviso'); a.innerHTML = ' ' + texto; // texto fijo de VergarinRecorridos.js
        tour.card.querySelector('p').appendChild(a);
    }
    // deja la pantalla como la necesita el paso: p.vista = botón de vista a activar; p.abre = ventana de CONSULTA a abrir
    function preparar(i, p, cerro) {
        var vista = p.vista ? document.querySelector(p.vista) : null;
        if (vista && !vista.classList.contains('active')) {
            tour.volver = tour.volver || vista.parentNode.querySelector('.active'); // para devolver a la persona donde estaba
            vista.click();
        } else if (!p.vista && tour.volver) {
            tour.volver.click(); tour.volver = null;
        }
        if (p.vista && !vista && p.sinVista) aviso(p.sinVista);
        if (p.pulsa && !document.querySelector(p.hasta)) { var bp = aLaVista(p.pulsa); if (bp) bp.click(); } // p. ej. "Ver": solo busca
        if (!p.abre) return;
        var desde = Date.now(), esperando = false;
        function intentar() {
            if (!tour || tour.i !== i) return;
            var cargando = p.espera && document.querySelector(p.espera);
            var abridor = !cargando && aLaVista(p.abre);
            if (cargando && Date.now() - desde < 40000) {
                if (!esperando) { esperando = true; aviso('⏳ Cargando…'); }
                setTimeout(intentar, 400); return;
            }
            var a = tour.card.querySelector('.pb-aviso');
            if (esperando && a) a.remove();
            if (!abridor) { if (p.sin) aviso(p.sin); return; }
            tour.abrio = true;
            abridor.click();
            setTimeout(function () { if (tour && tour.i === i) enfocarPaso(p); }, 700);
        }
        setTimeout(intentar, cerro ? 500 : 80); // si recién se cerró otra ventana, se espera a que termine
    }
    function enfocarPaso(p) {
        var e = visible(p);
        // la tarjeta va arriba si lo resaltado está al final de la página y no se puede subir más
        tour.card.classList.remove('arriba');
        if (e) e.scrollIntoView({ behavior: 'smooth', block: e.offsetHeight > window.innerHeight * 0.5 ? 'start' : 'center' });
        function ajustar() {
            if (!tour) return;
            ubicarFoco();
            if (e && e.getBoundingClientRect().bottom > tour.card.getBoundingClientRect().top && e.getBoundingClientRect().top > window.innerHeight * 0.35) tour.card.classList.add('arriba');
        }
        ajustar();
        setTimeout(ajustar, 450);
    }
    function terminarRecorrido() {
        if (!tour) return;
        window.removeEventListener('resize', ubicarFoco); window.removeEventListener('scroll', ubicarFoco, true);
        clearInterval(tour.reloj); cerrarAbierta();
        if (tour.volver) tour.volver.click();
        tour.foco.remove(); tour.card.remove(); tour = null;
        if (window.VergarinConoce) window.VergarinConoce.premiar(DESTINOS); // ¿con esta guía completó un grupo?
    }
    function conPractica(d) { return !!(window.VERGARIN_PRACTICAS && window.VERGARIN_PRACTICAS[d.id]); }
    function conocer() {
        if (!window.VergarinConoce) return;
        terminarRecorrido(); abrir(false); quitarInvitacion(true);
        window.VergarinConoce.abrir({ destinos: DESTINOS, base: IDX, enSelector: !!document.querySelector('.selector-card-link'), recorrerSelector: iniciarRecorrido });
    }
    // en el selector se ofrece una vez, hasta que la persona la use o diga que no
    function invitacionVista(poner) {
        try {
            var k = 'vergarin.invitado.' + (localStorage.getItem('vergarin.quien') || '');
            if (poner) localStorage.setItem(k, '1');
            return localStorage.getItem(k) === '1';
        } catch (e) { return false; }
    }
    function quitarInvitacion(recordar) {
        var i = document.querySelector('.pb-invita');
        if (i) i.remove();
        if (recordar) invitacionVista(true);
    }
    function invitar() {
        if (!window.VergarinConoce || !document.querySelector('.selector-card-link') || invitacionVista()) return;
        var i = el('div', 'pb-invita');
        i.appendChild(el('b', '', '¿Te muestro el sistema? 🗺️'));
        i.appendChild(el('span', '', 'Guías y prácticas de todos tus módulos, sin guardar nada.'));
        var fila = el('div', 'pb-tour-btn');
        fila.appendChild(boton('No, gracias', '', function () { quitarInvitacion(true); }));
        fila.appendChild(el('span'));
        fila.appendChild(boton('Conocerlo', 'sig', conocer));
        i.appendChild(fila);
        ui.mascota.parentNode.insertBefore(i, ui.mascota);
        ui.mascota.addEventListener('click', function () { quitarInvitacion(false); });
    }
    function chipRecorrido() {
        var c = el('div', 'pb-chips');
        c.appendChild(boton('🎓 Enséñame esta pantalla', 'pb-chip tour', iniciarRecorrido));
        var d = pantalla();
        if (d && conPractica(d)) c.appendChild(boton('🕹️ Practicar paso a paso', 'pb-chip tour', function () { location.href = IDX + d.ruta + '?practica=1'; }));
        ui.log.appendChild(c); bajar();
    }
    function registrar(texto, tipo, respuesta) {
        var datos = new URLSearchParams({ texto: texto, tipo: tipo, respuesta: respuesta || '' });
        fetch(IDX + 'asistente/registrar', { method: 'POST', credentials: 'same-origin', body: datos, headers: { 'X-Requested-With': 'XMLHttpRequest' } })
            .catch(function () { /* si no se puede anotar, no molesta */ });
    }

    function responder(d, pregunta) {
        var m = msg(d.titulo + ': ' + d.ayuda);
        if (estoyEn(d)) {
            m.appendChild(document.createTextNode(' Ya estás ahí 😉'));
            if (pasosDe(d)) chipRecorrido();
        } else {
            var a = el('a', 'pb-ir', 'Llévame →'); a.href = IDX + d.ruta;
            m.appendChild(a);
            if (pasosDe(d)) {
                var en = el('a', 'pb-ir', '🎓 Enséñame ahí'); en.href = IDX + d.ruta + '?ensename=1';
                m.appendChild(en);
            }
            if (conPractica(d)) {
                var pr = el('a', 'pb-ir', '🕹️ Practicar'); pr.href = IDX + d.ruta + '?practica=1';
                m.appendChild(pr);
            }
        }
        if (pregunta) {
            var no = el('button', 'pb-no', '👎 No era esto'); no.type = 'button';
            no.addEventListener('click', function () {
                registrar(pregunta, 'no_util', d.id); no.remove();
                msg('Gracias, lo anoté. Mira todo lo que puedes abrir:'); chips(DESTINOS, elegir);
            });
            m.appendChild(no);
        }
        bajar();
    }
    function elegir(d) { msg(d.titulo, 'yo'); responder(d); }

    function enviar(texto) {
        texto = String(texto || '').trim(); if (!texto) return;
        msg(texto, 'yo'); ui.input.value = '';
        var t = ' ' + norm(texto) + ' ';
        if (/ (conocer|conoce|guia completa|conocer el sistema|todos los modulos|capacitacion|induccion) /.test(t)) { msg('Abro el mapa de guías y prácticas 🗺️'); conocer(); return; }
        if (/ (hola|buenas|holi|hey) /.test(t) && t.split(' ').length <= 5) { msg('¡Hola! 👋 Dime qué quieres hacer y te llevo.'); return; }
        if (/ (gracias|grax|genial) /.test(t)) { msg('¡De nada! 📦'); return; }
        if (/ (que puedo hacer|ayuda|que haces|opciones|donde puedo ir) /.test(t)) { msg('Esto es lo que tienes disponible:'); chips(DESTINOS, elegir); return; }

        if (/ (practica|practicar|practiquemos|simular|simulacion) /.test(t)) {
            var con = DESTINOS.filter(conPractica);
            if (!con.length) { msg('Por ahora no tengo prácticas para lo que tienes disponible 📚'); return; }
            msg('Puedes practicar sin guardar nada:');
            chips(con, function (d) { location.href = IDX + d.ruta + '?practica=1'; });
            return;
        }
        if (/ (ensename|ensenar|ensenas|recorrido|tutorial|tour|capacitame|como funciona) /.test(t)) {
            // "enséñame a crear un parte" lleva a esa pantalla; solo "enséñame" recorre la actual
            var resto = t.trim().split(' ').filter(function (p) { return !/^(ensename|ensenar|ensenas|recorrido|tutorial|tour|capacitame|como|funciona|a|al|esta|esto|este|pantalla|me|puedes|por|favor)$/.test(p); }).join(' ');
            var pedido = resto ? buscar(resto) : [];
            if (!pedido.length && pasosDe(pantalla())) { iniciarRecorrido(); return; }
            if (pedido.length === 1) { responder(pedido[0], texto); return; }
            if (pedido.length > 1) { msg('Puedo ayudarte con estas:'); chips(pedido, elegir); return; }
            msg('Para esta pantalla todavía no tengo recorrido. Estoy aprendiendo 📚');
            return;
        }

        var r = buscar(texto);
        if (r.length === 1) { responder(r[0], texto); return; }
        if (r.length > 1) { msg('Puede ser una de estas:'); chips(r, elegir); return; }
        registrar(texto, 'no_entendida');
        msg('No encuentro eso entre lo que tienes disponible 🤔. Si crees que deberías tenerlo, pídeselo al administrador. Esto es lo que puedes abrir:');
        chips(DESTINOS, elegir);
    }

    function saludar() {
        if (saludado) return; saludado = true;
        var nombre = '';
        try { nombre = localStorage.getItem('vergarin.nombre') || ''; } catch (e) {}
        msg('¡Hola' + (nombre ? ', ' + nombre : '') + '! Soy Giorgito 📦. Pregúntame dónde se hace algo y te llevo. Solo te muestro lo que tienes permitido.');
        var aqui = pantalla();
        if (aqui) msg('Estás en ' + aqui.titulo + ': ' + aqui.ayuda);
        if (pasosDe(aqui)) chipRecorrido();
        var c = el('div', 'pb-chips');
        if (window.VergarinConoce) {
            var fila = el('div', 'pb-chips');
            fila.appendChild(boton('🗺️ Conoce el sistema', 'pb-chip tour', conocer));
            ui.log.appendChild(fila);
        }
        var b = el('button', 'pb-chip dato', '¿Qué puedo hacer?'); b.type = 'button';
        b.addEventListener('click', function () { enviar('¿Qué puedo hacer?'); });
        c.appendChild(b);
        ui.log.appendChild(c); bajar();
    }
    function abrir(v) {
        var si = (v === undefined) ? !ui.panel.classList.contains('on') : v;
        ui.panel.classList.toggle('on', si);
        ui.mascota.classList.toggle('saluda', si);
        if (si) { saludar(); setTimeout(function () { ui.input.focus(); }, 200); }
    }

    function construir() {
        var caja = document.createElement('div');
        caja.className = 'pb-raiz pb-global';
        caja.innerHTML =
            '<div class="pb-panel" role="dialog" aria-label="Giorgito, ayudante">' +
              '<div class="pb-head"><div class="pb-avatar">' + SVG + '</div><div><b>Giorgito</b><small>Tu ayudante del sistema</small></div>' +
              '<button type="button" class="pb-x" title="Cerrar">&times;</button></div>' +
              '<div class="pb-log"></div>' +
              '<form class="pb-form"><input type="text" autocomplete="off" maxlength="300" placeholder="¿Dónde creo un parte?"><button type="submit" title="Enviar">➤</button></form>' +
            '</div>' +
            '<button type="button" class="pb-mascota" title="Giorgito, tu ayudante">' + SVG + '</button>';
        document.body.appendChild(caja);
        ui = { panel: caja.querySelector('.pb-panel'), log: caja.querySelector('.pb-log'), input: caja.querySelector('input'), mascota: caja.querySelector('.pb-mascota') };
        ui.mascota.addEventListener('click', function () { abrir(); });
        caja.querySelector('.pb-x').addEventListener('click', function () { abrir(false); });
        caja.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); enviar(ui.input.value); });
        // que las teclas del chat no disparen atajos de la pantalla de fondo
        caja.addEventListener('keydown', function (e) { if (e.key === 'Escape') abrir(false); e.stopPropagation(); });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape') terminarRecorrido(); });
        if (window.vergarinVida) window.vergarinVida({
            raiz: caja, mascota: ui.mascota,
            flotantes: function () { return [ui.panel, caja.querySelector('.pb-invita')]; },
            abierto: function () { return !!tour || ui.panel.classList.contains('on'); },
            cerrar: function () { abrir(false); quitarInvitacion(false); },
            ayuda: function () { return !!pasosDe(pantalla()); }
        });
        if (/[?&]ensename=1/.test(location.search)) setTimeout(iniciarRecorrido, 700);
        else {
            setTimeout(invitar, 900);
            // al volver de una práctica puede haber completado un grupo
            setTimeout(function () { if (window.VergarinConoce && !tour) window.VergarinConoce.premiar(DESTINOS); }, 1500);
        }
    }

    function iniciar() {
        fetch(IDX + 'asistente/mapa', { credentials: 'same-origin', headers: { 'X-Requested-With': 'XMLHttpRequest' } })
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (r) {
                if (!r || !r.ok) return; // sin sesión o con error: no aparece
                DESTINOS = r.destinos;
                try { localStorage.setItem('vergarin.quien', r.quien || ''); localStorage.setItem('vergarin.nombre', r.nombre || ''); } catch (e) {}
                var css = document.createElement('link');
                css.rel = 'stylesheet'; css.href = BASE + 'css/BodegaMascota.css?v=11';
                css.onload = function () {
                    var textos = document.createElement('script');
                    textos.src = BASE + 'js/VergarinRecorridos.js?v=24';
                    textos.onload = textos.onerror = function () { // sin textos, funciona igual sin recorridos
                        var conoce = document.createElement('script');
                        conoce.src = BASE + 'js/VergarinConoce.js?v=2';
                        conoce.onload = conoce.onerror = function () {
                            var vida = document.createElement('script');
                            vida.src = BASE + 'js/VergarinVida.js?v=8';
                            vida.onload = vida.onerror = construir;
                            document.body.appendChild(vida);
                        };
                        document.body.appendChild(conoce);
                    };
                    document.body.appendChild(textos);
                };
                document.head.appendChild(css);
            })
            .catch(function () { /* sin asistente, la pantalla sigue igual */ });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();

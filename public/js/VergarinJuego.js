/* "Giorgito bodeguero": mini juego de 45 segundos. Lo abre el botón 🎮 del chat (VergarinVida.js).
 *
 *   - se mueve con el mouse, el dedo o las flechas (también A / D); Esc o ✕ lo cierran
 *   - caja +10 (en diciembre son regalos); caja rota o producto vencido -15; el café lo acelera
 *   - 8 cajas seguidas: se pone fortachón (atrapa más y vale doble); 3 malas seguidas: se marea y vomita
 *   - el récord queda solo en este navegador
 *
 * Es solo adorno: no lee datos, no llama al servidor y no toca lo que hay en la pantalla.
 *
 * window.vergarinJuego({ dibujo, extras, ropa }) — las tres cosas son el SVG de Giorgito, y las entrega VergarinVida.js
 */
(function () {
    'use strict';
    if (window.vergarinJuego) return;

    var ANCHO = 360, ALTO = 480, YO = 78, DURA = 45, RECORD = 'vergarin.record';
    var BOCAS = { normal: 'M42 68 Q50 75 58 68', feliz: 'M40 66 Q50 81 60 66', mal: 'M42 73 Q50 64 58 73', mareado: 'M42 70 q4 -5 8 0 t8 0', vomita: 'M44 67 Q50 78 56 67 Z' };

    var ESTILO =
        '.vj-capa{position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483000;background:rgba(4,20,30,.82);display:flex;align-items:center;justify-content:center;font-family:system-ui,sans-serif;outline:0}' +
        '.vj-marco{position:relative;flex:none}' +
        '.vj-cancha{position:absolute;left:0;top:0;width:360px;height:480px;overflow:hidden;border-radius:18px;transform-origin:0 0;touch-action:none;user-select:none;-webkit-user-select:none;cursor:ew-resize;' +
          'background:linear-gradient(#0b2a3a,#124559 78%,#6b4f2a 78%,#4a3519);box-shadow:0 18px 50px rgba(0,0,0,.55)}' +
        '.vj-barra{position:absolute;left:0;right:0;top:0;display:flex;justify-content:space-between;align-items:center;padding:10px 14px;color:#fff;font-weight:800;font-size:15px;z-index:2}' +
        '.vj-cerrar{all:unset;cursor:pointer;padding:2px 10px;border-radius:999px;background:rgba(255,255,255,.15)}' +
        '.vj-cerrar:focus-visible{outline:2px solid #5eead4}' +
        '.vj-cosa{position:absolute;left:0;top:0;width:40px;height:40px;line-height:40px;text-align:center;font-size:30px;pointer-events:none}' +
        '.vj-yo{position:absolute;left:0;bottom:24px;width:78px;height:78px;pointer-events:none}' +
        '.vj-yo svg{display:block;width:100%;height:100%;overflow:visible;transition:transform .2s}' +
        '.vj-fuerte svg{transform:scale(1.22)}' +
        '.vj-punto{position:absolute;font-weight:900;font-size:18px;pointer-events:none;animation:vjSube .8s ease-out forwards;white-space:nowrap}' +
        '@keyframes vjSube{to{transform:translateY(-34px);opacity:0}}' +
        '.vj-cartel{position:absolute;left:24px;right:24px;top:110px;text-align:center;color:#fff;background:rgba(4,20,30,.92);border:1px solid rgba(94,234,212,.4);border-radius:16px;padding:18px;z-index:3;cursor:default}' +
        '.vj-cartel h3{margin:0 0 8px;font-size:20px;font-weight:800;color:#fff}' +
        '.vj-cartel p{margin:0 0 12px;font-size:14px;line-height:1.5}' +
        '.vj-ir{all:unset;cursor:pointer;padding:8px 22px;border-radius:999px;background:#fbbf24;color:#0b2a3a;font-weight:800}' +
        '.vj-ir:focus-visible{outline:3px solid #fff}' +
        '@media print{.vj-capa{display:none}}';

    function crear(tag, cls, texto) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        if (texto) e.textContent = texto;
        return e;
    }
    function record() { try { return parseInt(localStorage.getItem(RECORD), 10) || 0; } catch (e) { return 0; } }
    function guardarRecord(p) { try { localStorage.setItem(RECORD, p); } catch (e) {} }

    var abierto = false;

    window.vergarinJuego = function (o) {
        if (abierto) return;
        abierto = true;

        if (!document.getElementById('vj-estilo')) {
            var st = crear('style');
            st.id = 'vj-estilo'; st.textContent = ESTILO;
            document.head.appendChild(st);
        }
        var regalos = new Date().getMonth() === 11, BUENA = regalos ? '🎁' : '📦';

        var capa = crear('div', 'vj-capa'), marco = crear('div', 'vj-marco'), cancha = crear('div', 'vj-cancha');
        capa.tabIndex = -1;
        capa.setAttribute('role', 'dialog');
        capa.setAttribute('aria-label', 'Giorgito bodeguero');
        var barra = crear('div', 'vj-barra'), vPuntos = crear('span'), vTiempo = crear('span'), cerrarB = crear('button', 'vj-cerrar', '✕');
        cerrarB.type = 'button'; cerrarB.title = 'Cerrar (Esc)';
        barra.appendChild(vPuntos); barra.appendChild(vTiempo); barra.appendChild(cerrarB);

        var yo = crear('div', 'vj-yo vv');
        yo.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true">' + o.dibujo + '</svg>';
        var cuerpo = yo.querySelector('.pb-cuerpo'), boca = yo.querySelector('.pb-boca');
        cuerpo.insertAdjacentHTML('beforeend', o.extras + o.ropa);

        cancha.appendChild(barra); cancha.appendChild(yo);
        marco.appendChild(cancha); capa.appendChild(marco);
        document.body.appendChild(capa);

        var escala = 1;
        function ajustar() {
            escala = Math.min(1.35, (window.innerWidth - 20) / ANCHO, (window.innerHeight - 20) / ALTO);
            cancha.style.transform = 'scale(' + escala + ')';
            marco.style.width = ANCHO * escala + 'px';
            marco.style.height = ALTO * escala + 'px';
        }

        var x, meta, teclas, cosas, puntos, resta, seguidas, malas, cafe, mareo, cara, caraHasta, proxima, reloj, antes, jugando = false, cuadroId = null, cartel = null;

        function pintarMarcador() {
            vPuntos.textContent = BUENA + ' ' + puntos;
            vTiempo.textContent = '⏱ ' + Math.ceil(resta);
        }
        function ubicar() { yo.style.transform = 'translateX(' + (x - YO / 2) + 'px)'; }

        function ponerCara() {
            var c = mareo > 1 ? 'mareado' : mareo > 0 ? 'vomita' : caraHasta > reloj ? cara : 'normal';
            yo.classList.toggle('vv-mareado', c === 'mareado' || c === 'vomita');
            yo.classList.toggle('vv-vomita', c === 'vomita');
            yo.classList.toggle('vv-acelerado', cafe > 0 && mareo <= 0);
            yo.classList.toggle('vj-fuerte', seguidas >= 8);
            // el cintillo se muestra solo cuando está fortachón
            var cintillo = yo.querySelector('.vv-cintillo');
            if (cintillo) cintillo.style.display = seguidas >= 8 ? 'inline' : '';
            boca.setAttribute('d', BOCAS[c]);
            boca.setAttribute('fill', c === 'vomita' ? '#7a4a1d' : 'none');
        }

        function aviso(texto, color, px, py) {
            var p = crear('div', 'vj-punto', texto);
            p.style.color = color;
            p.style.left = Math.max(6, Math.min(px - 20, ANCHO - 130)) + 'px';
            p.style.top = py + 'px';
            cancha.appendChild(p);
            setTimeout(function () { p.remove(); }, 800);
        }

        function soltar() {
            var azar = Math.random(), tipo = azar < 0.62 ? 'buena' : azar < 0.92 ? 'mala' : 'cafe';
            var e = crear('div', 'vj-cosa', tipo === 'buena' ? BUENA : tipo === 'cafe' ? '☕' : Math.random() < 0.5 ? '💥' : '🤢');
            cancha.appendChild(e);
            var avance = (DURA - resta) / DURA; // cada vez cae más rápido
            cosas.push({ e: e, tipo: tipo, x: 24 + Math.random() * (ANCHO - 48), y: 30, v: 130 + 150 * avance + Math.random() * 40 });
        }

        function atrapar(c) {
            var py = ALTO - 130;
            if (c.tipo === 'cafe') { cafe = 5; cara = 'feliz'; aviso('¡Cafecito! ⚡', '#fde68a', c.x, py); }
            else if (c.tipo === 'buena') {
                var vale = seguidas >= 8 ? 20 : 10;
                puntos += vale; seguidas++; malas = 0; cara = 'feliz';
                aviso(seguidas === 8 ? '¡Fortachón! 💪' : '+' + vale, '#5eead4', c.x, py);
            } else {
                puntos = Math.max(0, puntos - 15); seguidas = 0; malas++; cara = 'mal';
                aviso('-15', '#fca5a5', c.x, py);
                if (malas >= 3) { malas = 0; mareo = 2.2; aviso('¡Buaaaj! 🤮', '#bef264', c.x, py - 26); }
            }
            caraHasta = reloj + 0.5;
        }

        function cuadro() {
            cuadroId = requestAnimationFrame(function () {
                var t = Date.now(), dt = Math.min(50, t - antes) / 1000; // con la pestaña oculta no avanza
                antes = t; reloj += dt; resta -= dt; proxima -= dt;
                cafe = Math.max(0, cafe - dt); mareo = Math.max(0, mareo - dt);

                var rapidez = mareo > 0 ? 110 : cafe > 0 ? 720 : 390;
                if (teclas.izq !== teclas.der) meta = x + (teclas.der ? 1 : -1) * rapidez * dt;
                meta = Math.max(YO / 2, Math.min(meta, ANCHO - YO / 2));
                x += Math.max(-rapidez * dt, Math.min(meta - x, rapidez * dt));
                ubicar();

                if (proxima <= 0 && resta > 1) { soltar(); proxima = 0.72 - 0.34 * (DURA - resta) / DURA; }

                var alcance = seguidas >= 8 ? 52 : 40;
                cosas = cosas.filter(function (c) {
                    c.y += c.v * dt;
                    c.e.style.transform = 'translate(' + (c.x - 20) + 'px,' + c.y + 'px)';
                    var abajo = c.y + 30;
                    if (abajo > ALTO - 88 && abajo < ALTO - 40 && Math.abs(c.x - x) < alcance) { atrapar(c); c.e.remove(); return false; }
                    if (c.y > ALTO - 60) {
                        if (c.tipo === 'buena') seguidas = 0; // se le cayó una caja
                        c.e.remove(); return false;
                    }
                    return true;
                });

                ponerCara(); pintarMarcador();
                if (resta <= 0) { terminar(); return; }
                cuadro();
            });
        }

        function mostrarCartel(titulo, lineas, boton) {
            cartel = crear('div', 'vj-cartel');
            cartel.appendChild(crear('h3', '', titulo));
            lineas.forEach(function (l) { cartel.appendChild(crear('p', '', l)); });
            var b = crear('button', 'vj-ir', boton);
            b.type = 'button';
            b.addEventListener('click', empezar);
            cartel.appendChild(b);
            cancha.appendChild(cartel);
            b.focus();
        }

        function limpiar() {
            if (cuadroId !== null) cancelAnimationFrame(cuadroId);
            cuadroId = null; jugando = false;
            (cosas || []).forEach(function (c) { c.e.remove(); });
            cosas = [];
        }

        function reiniciar() {
            limpiar();
            x = meta = ANCHO / 2; teclas = { izq: false, der: false };
            puntos = 0; resta = DURA; seguidas = 0; malas = 0; cafe = 0; mareo = 0; cara = 'normal'; caraHasta = 0; proxima = 0.3; reloj = 0;
            ubicar(); ponerCara(); pintarMarcador();
        }

        function empezar() {
            if (cartel) { cartel.remove(); cartel = null; }
            reiniciar();
            capa.focus();
            jugando = true; antes = Date.now();
            cuadro();
        }

        function terminar() {
            limpiar();
            var antesRecord = record(), nuevo = puntos > antesRecord;
            if (nuevo) guardarRecord(puntos);
            cafe = 0; mareo = 0; seguidas = 0; cara = nuevo ? 'feliz' : 'normal'; caraHasta = reloj + 1;
            ponerCara();
            mostrarCartel(nuevo ? '¡Récord nuevo! 🏆' : '¡Se acabó el turno! ⏱',
                ['Hiciste ' + puntos + ' puntos.', 'Tu récord: ' + Math.max(puntos, antesRecord)],
                'Otra vez');
        }

        function cerrar() {
            limpiar();
            window.removeEventListener('keydown', tecla, true);
            window.removeEventListener('keyup', tecla, true);
            window.removeEventListener('keypress', tecla, true);
            window.removeEventListener('resize', ajustar);
            capa.remove();
            abierto = false;
        }

        // mientras el juego está abierto, el teclado no le llega a la pantalla de atrás (ni lector de códigos ni atajos)
        function tecla(e) {
            if (e.ctrlKey || e.metaKey || /^F\d+$/.test(e.key)) return;
            e.stopPropagation();
            var baja = e.type === 'keydown', k = e.key.toLowerCase();
            if (k === 'escape') { e.preventDefault(); if (baja) cerrar(); return; }
            if (k === 'arrowleft' || k === 'a') { e.preventDefault(); if (teclas) teclas.izq = baja; return; }
            if (k === 'arrowright' || k === 'd') { e.preventDefault(); if (teclas) teclas.der = baja; return; }
            // Enter o espacio solo sirven sobre los botones del juego
            if (!(e.target === cerrarB || (cartel && cartel.contains(e.target)))) e.preventDefault();
        }
        window.addEventListener('keydown', tecla, true);
        window.addEventListener('keyup', tecla, true);
        window.addEventListener('keypress', tecla, true);
        window.addEventListener('resize', ajustar);

        function apuntar(e) {
            if (!jugando) return;
            meta = (e.clientX - cancha.getBoundingClientRect().left) / escala;
        }
        cancha.addEventListener('pointermove', apuntar);
        cancha.addEventListener('pointerdown', apuntar);
        cerrarB.addEventListener('click', cerrar);

        ajustar();
        reiniciar();
        mostrarCartel('Giorgito bodeguero ' + BUENA,
            ['Atrapa ' + BUENA + ' y esquiva 💥 🤢. El ☕ te acelera.', 'Mouse, dedo o flechas. Tu récord: ' + record()],
            '¡A trabajar!');
    };
})();

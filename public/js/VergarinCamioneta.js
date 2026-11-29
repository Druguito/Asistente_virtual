/* "Giorgito repartidor": maneja la camioneta negra de la celebración (VergarinFiesta.js). Lo abre el botón 🎮.
 *
 *   - saltar: espacio, flecha arriba, W, clic o toque; Esc o ✕ lo cierran
 *   - esquiva los obstáculos y junta cajas (en diciembre, regalos); cada vez va más rápido
 *   - tres choques y se acaba el reparto; el récord queda solo en este navegador
 *
 * Es solo adorno: no lee datos, no llama al servidor y no toca lo que hay en la pantalla.
 *
 * window.vergarinRepartidor() — necesita window.vergarinCamionetaSvg (VergarinFiesta.js)
 */
(function () {
    'use strict';
    if (window.vergarinRepartidor) return;

    var ANCHO = 640, ALTO = 320, PISO = 270, CAMION = 175, X = 30;
    var SALTO = 700, PESO = 1650, RECORD = 'vergarin.record.camioneta';

    var ESTILO =
        '.vk-capa{position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483000;background:rgba(4,20,30,.82);display:flex;align-items:center;justify-content:center;font-family:system-ui,sans-serif;outline:0}' +
        '.vk-marco{position:relative;flex:none}' +
        '.vk-cancha{position:absolute;left:0;top:0;width:640px;height:320px;overflow:hidden;border-radius:18px;transform-origin:0 0;touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer;' +
          'background:linear-gradient(#0b2a3a,#1c5d73 84%,#2b2f36 84%,#1d2025);box-shadow:0 18px 50px rgba(0,0,0,.55)}' +
        '.vk-linea{position:absolute;left:0;right:0;top:293px;height:5px;background:repeating-linear-gradient(90deg,#facc15 0 34px,transparent 34px 70px)}' +
        '.vk-barra{position:absolute;left:0;right:0;top:0;display:flex;justify-content:space-between;align-items:center;padding:10px 14px;color:#fff;font-weight:800;font-size:15px;z-index:2}' +
        '.vk-cerrar{all:unset;cursor:pointer;padding:2px 10px;border-radius:999px;background:rgba(255,255,255,.15)}' +
        '.vk-cerrar:focus-visible{outline:2px solid #5eead4}' +
        '.vk-cosa{position:absolute;left:0;top:0;width:36px;height:36px;line-height:36px;text-align:center;font-size:30px;pointer-events:none}' +
        '.vk-camion{position:absolute;left:0;top:0;width:175px;pointer-events:none}' +
        '.vk-camion svg{display:block;width:100%;overflow:visible}' +
        '.vk-camion .vf-yo{opacity:1;animation:none;transform:none}' +
        '.vk-camion .vf-dedo{display:none}' +
        '.vk-camion .vf-rueda{transform-box:fill-box;transform-origin:center;animation:vkGiro .45s linear infinite}' +
        '.vk-quieto .vf-rueda{animation:none}' +
        '.vk-golpe{animation:vkGolpe .2s linear 5}' +
        '@keyframes vkGiro{to{transform:rotate(360deg)}}' +
        '@keyframes vkGolpe{50%{opacity:.25}}' +
        '.vk-punto{position:absolute;font-weight:900;font-size:18px;pointer-events:none;animation:vkSube .8s ease-out forwards;white-space:nowrap}' +
        '@keyframes vkSube{to{transform:translateY(-34px);opacity:0}}' +
        '.vk-cartel{position:absolute;left:150px;right:150px;top:56px;text-align:center;color:#fff;background:rgba(4,20,30,.94);border:1px solid rgba(94,234,212,.4);border-radius:16px;padding:16px;z-index:3;cursor:default}' +
        '.vk-cartel h3{margin:0 0 8px;font-size:20px;font-weight:800;color:#fff}' +
        '.vk-cartel p{margin:0 0 10px;font-size:14px;line-height:1.45}' +
        '.vk-ir{all:unset;cursor:pointer;padding:8px 22px;border-radius:999px;background:#fbbf24;color:#0b2a3a;font-weight:800}' +
        '.vk-ir:focus-visible{outline:3px solid #fff}' +
        '@media print{.vk-capa{display:none}}';

    function crear(tag, cls, texto) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        if (texto) e.textContent = texto;
        return e;
    }
    function record() { try { return parseInt(localStorage.getItem(RECORD), 10) || 0; } catch (e) { return 0; } }
    function guardarRecord(p) { try { localStorage.setItem(RECORD, p); } catch (e) {} }

    // en la celebración va atrás en la tolva; aquí se lo sienta al volante, recortado por la ventana
    function alVolante(camion) {
        var svg = camion.querySelector('svg'), yo = svg.querySelector('.vf-yo').parentNode;
        yo.setAttribute('transform', 'translate(220 64) scale(.58)');
        var NS = 'http://www.w3.org/2000/svg';
        var recorte = document.createElementNS(NS, 'clipPath');
        recorte.id = 'vk-ventana';
        recorte.innerHTML = '<path d="M226 76 H252 Q256 76 260 81 L280 110 H226 Z"/>';
        svg.appendChild(recorte);
        var asiento = document.createElementNS(NS, 'g');
        asiento.setAttribute('clip-path', 'url(#vk-ventana)');
        asiento.appendChild(yo);
        asiento.insertAdjacentHTML('beforeend', '<ellipse cx="270" cy="108" rx="5" ry="11" fill="none" stroke="#111827" stroke-width="3" transform="rotate(25 270 108)"/>');
        svg.appendChild(asiento);
        if (window.vergarinRopa) { // lentes y gorro del momento; aquí los ojos van 6 más arriba
            var ropa = window.vergarinRopa();
            svg.querySelector('.vf-ropa').innerHTML = '<g transform="translate(0 -6)">' + ropa.lentes + '</g>' + ropa.gorro;
        }
    }

    var abierto = false;

    window.vergarinRepartidor = function () {
        if (abierto || !window.vergarinCamionetaSvg) return;
        abierto = true;

        if (!document.getElementById('vk-estilo')) {
            var st = crear('style');
            st.id = 'vk-estilo'; st.textContent = ESTILO;
            document.head.appendChild(st);
        }
        var CAJA = new Date().getMonth() === 11 ? '🎁' : '📦';

        var capa = crear('div', 'vk-capa'), marco = crear('div', 'vk-marco'), cancha = crear('div', 'vk-cancha');
        capa.tabIndex = -1;
        capa.setAttribute('role', 'dialog');
        capa.setAttribute('aria-label', 'Giorgito repartidor');
        var barra = crear('div', 'vk-barra'), vPuntos = crear('span'), vVidas = crear('span'), cerrarB = crear('button', 'vk-cerrar', '✕');
        cerrarB.type = 'button'; cerrarB.title = 'Cerrar (Esc)';
        barra.appendChild(vPuntos); barra.appendChild(vVidas); barra.appendChild(cerrarB);

        var linea = crear('div', 'vk-linea'), camion = crear('div', 'vk-camion vk-quieto');
        camion.innerHTML = window.vergarinCamionetaSvg;
        alVolante(camion);

        cancha.appendChild(linea); cancha.appendChild(barra); cancha.appendChild(camion);
        marco.appendChild(cancha); capa.appendChild(marco);
        document.body.appendChild(capa);

        var altoCamion = CAMION * 200 / 360, base = PISO - altoCamion * 0.97; // las ruedas tocan el piso

        var escala = 1;
        function ajustar() {
            escala = Math.min(1.5, (window.innerWidth - 20) / ANCHO, (window.innerHeight - 20) / ALTO);
            cancha.style.transform = 'scale(' + escala + ')';
            marco.style.width = ANCHO * escala + 'px';
            marco.style.height = ALTO * escala + 'px';
        }

        var cosas = [], subido, vy, vidas, cajas, metros, reloj, inmune, proximo, antes, cuadroId = null, jugando = false, cartel = null, terminoEn = 0;

        function puntos() { return Math.floor(metros) + cajas * 25; }
        function pintar() {
            vPuntos.textContent = '🛣️ ' + puntos() + '   ' + CAJA + ' ' + cajas;
            vVidas.textContent = new Array(vidas + 1).join('❤️') + new Array(4 - vidas).join('🖤');
        }
        function ubicar() { camion.style.transform = 'translate(' + X + 'px,' + (base - subido) + 'px)'; }

        function saltar() {
            if (jugando && subido === 0) vy = SALTO;
        }

        function aviso(texto, color) {
            var p = crear('div', 'vk-punto', texto);
            p.style.color = color;
            p.style.left = (X + 60) + 'px';
            p.style.top = Math.max(40, base - subido - 24) + 'px';
            cancha.appendChild(p);
            setTimeout(function () { p.remove(); }, 800);
        }

        function poner(tipo, x, y) {
            var e = crear('div', 'vk-cosa', tipo === 'caja' ? CAJA : Math.random() < 0.6 ? '🚧' : '🛢️');
            cancha.appendChild(e);
            var c = { e: e, tipo: tipo, x: x, y: y };
            e.style.transform = 'translate(' + x + 'px,' + y + 'px)';
            cosas.push(c);
        }

        function cuadro() {
            cuadroId = requestAnimationFrame(function () {
                var t = Date.now(), dt = Math.min(50, t - antes) / 1000; // con la pestaña oculta no avanza
                antes = t; reloj += dt; inmune = Math.max(0, inmune - dt);
                var rapidez = Math.min(500, 260 + reloj * 4);
                metros += rapidez * dt / 25;

                if (subido > 0 || vy > 0) {
                    vy -= PESO * dt;
                    subido = Math.max(0, subido + vy * dt);
                    if (subido === 0) vy = 0;
                }
                ubicar();
                linea.style.backgroundPosition = -(metros * 25 % 70) + 'px 0';

                proximo -= rapidez * dt; // lo que falta para que aparezca el siguiente, en píxeles
                if (proximo <= 0) {
                    if (Math.random() < 0.65) poner('obstaculo', ANCHO, PISO - 32);
                    else poner('caja', ANCHO, Math.random() < 0.5 ? PISO - 40 : PISO - 140);
                    proximo = rapidez * (1.05 + Math.random() * 0.8); // siempre alcanza a caer antes del otro
                }

                var izq = X + CAMION * 0.16, der = X + CAMION * 0.9, abajo = PISO - subido, arriba = abajo - altoCamion * 0.7;
                cosas = cosas.filter(function (c) {
                    c.x -= rapidez * dt;
                    c.e.style.transform = 'translate(' + c.x + 'px,' + c.y + 'px)';
                    var toca = c.x + 28 > izq && c.x + 8 < der && c.y + 28 > arriba && c.y + 8 < abajo - 4;
                    if (toca && c.tipo === 'caja') { cajas++; aviso('+25', '#5eead4'); c.e.remove(); return false; }
                    if (toca && inmune === 0) {
                        vidas--; inmune = 1.2;
                        camion.classList.remove('vk-golpe'); void camion.offsetWidth; camion.classList.add('vk-golpe');
                        aviso(vidas ? '¡Auch! 💥' : '¡Quedó en pana! 🔧', '#fca5a5');
                        c.e.remove(); return false;
                    }
                    if (c.x < -40) { c.e.remove(); return false; }
                    return true;
                });

                pintar();
                if (vidas <= 0) { terminar(); return; }
                cuadro();
            });
        }

        function mostrarCartel(titulo, lineas, boton) {
            cartel = crear('div', 'vk-cartel');
            cartel.appendChild(crear('h3', '', titulo));
            lineas.forEach(function (l) { cartel.appendChild(crear('p', '', l)); });
            var b = crear('button', 'vk-ir', boton);
            b.type = 'button';
            b.addEventListener('click', empezar);
            cartel.appendChild(b);
            cancha.appendChild(cartel);
            b.focus();
        }

        function parar() {
            if (cuadroId !== null) cancelAnimationFrame(cuadroId);
            cuadroId = null; jugando = false;
            camion.classList.add('vk-quieto');
        }

        function reiniciar() {
            parar();
            cosas.forEach(function (c) { c.e.remove(); });
            cosas = [];
            subido = 0; vy = 0; vidas = 3; cajas = 0; metros = 0; reloj = 0; inmune = 0; proximo = 200;
            camion.classList.remove('vk-golpe');
            ubicar(); pintar();
        }

        function empezar() {
            // al terminar se suele seguir apretando para saltar: que no parta otra vez sin querer
            if (Date.now() - terminoEn < 800) return;
            if (cartel) { cartel.remove(); cartel = null; }
            reiniciar();
            capa.focus();
            camion.classList.remove('vk-quieto');
            jugando = true; antes = Date.now();
            cuadro();
        }

        function terminar() {
            parar();
            terminoEn = Date.now();
            var anterior = record(), total = puntos(), nuevo = total > anterior;
            if (nuevo) guardarRecord(total);
            mostrarCartel(nuevo ? '¡Récord nuevo! 🏆' : '¡Fin del reparto! 🔧',
                ['Hiciste ' + total + ' puntos y entregaste ' + cajas + ' ' + CAJA, 'Tu récord: ' + Math.max(total, anterior)],
                'Otra vez');
            capa.focus();
        }

        function cerrar() {
            parar();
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
            if (k === ' ' || k === 'arrowup' || k === 'w') {
                if (jugando) { e.preventDefault(); if (baja && !e.repeat) saltar(); return; }
            }
            // Enter o espacio solo sirven sobre los botones del juego
            if (!(e.target === cerrarB || (cartel && cartel.contains(e.target)))) e.preventDefault();
        }
        window.addEventListener('keydown', tecla, true);
        window.addEventListener('keyup', tecla, true);
        window.addEventListener('keypress', tecla, true);
        window.addEventListener('resize', ajustar);

        cancha.addEventListener('pointerdown', function (e) {
            if (!jugando || cerrarB.contains(e.target)) return;
            e.preventDefault();
            saltar();
        });
        cerrarB.addEventListener('click', cerrar);

        ajustar();
        reiniciar();
        mostrarCartel('Giorgito repartidor 🛻',
            ['Salta 🚧 🛢️ y junta ' + CAJA + '. Tienes 3 vidas.', 'Espacio, flecha arriba, clic o toque. Récord: ' + record()],
            '¡A repartir!');
    };
})();

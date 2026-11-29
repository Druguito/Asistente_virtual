/* "Conoce el sistema": los módulos que la persona tiene, cada uno con su guía y su práctica, y lo que ya hizo.
 * Los destinos llegan del servidor YA filtrados por permisos: aquí no se decide ningún acceso.
 * El avance se guarda solo en este navegador (localStorage), separado por usuario.
 * Al completar todas las guías y prácticas de un grupo, Giorgito se gradúa y entrega una medalla.
 */
(function () {
    'use strict';
    if (window.VergarinConoce) return;

    // [grupo, ayuda, ids en el orden sugerido]
    var GRUPOS = [
        ['La ruta de una compra', 'Hazlos en este orden: es el camino de cualquier factura.', ['flujo_partes', 'parte_crear', 'fc_crear', 'snc_crear', 'nc_crear']],
        ['Pendientes y reportes', 'Para revisar lo que falta y buscar documentos.', ['oc_sin_parte', 'parte_reporte', 'partes_sin_fc', 'fc_reporte', 'fc_sin_snc', 'snc_reporte', 'snc_sin_nc', 'nc_reporte']],
        ['Paneles y abastecimiento', 'El estado de las salas y lo que llega de Durban.', ['pulso_sala', 'pulso_bodega', 'abastecimiento']],
        ['Más módulos', '', ['sobres_docs', 'sobres_docs_recepcion', 'sobres_envio', 'traza_docs', 'mant_productos', 'consistencia', 'config_docs', 'ajuste']]
    ];

    function clave() { try { return 'vergarin.hecho.' + (localStorage.getItem('vergarin.quien') || ''); } catch (e) { return 'vergarin.hecho.'; } }
    function leer() { try { return JSON.parse(localStorage.getItem(clave()) || '{}') || {}; } catch (e) { return {}; } }
    function marcar(que) { try { var h = leer(); h[que] = 1; localStorage.setItem(clave(), JSON.stringify(h)); } catch (e) { /* sin almacenamiento no hay ✓, nada más */ } }

    function claveMedallas() { return clave().replace('vergarin.hecho.', 'vergarin.medallas.'); }

    // grupos que la persona completó: todo lo que ella tiene habilitado en ese grupo, con 2 cosas como mínimo
    function completos(destinos) {
        var hecho = leer(), porId = {};
        destinos.forEach(function (d) { porId[d.id] = d; });
        return GRUPOS.filter(function (g) {
            var total = 0, listo = 0;
            g[2].forEach(function (id) {
                var d = porId[id]; if (!d) return;
                if (window.VERGARIN_RECORRIDOS && window.VERGARIN_RECORRIDOS[id]) { total++; if (hecho['g:' + id]) listo++; }
                if (window.VERGARIN_PRACTICAS && window.VERGARIN_PRACTICAS[id]) { total++; if (hecho['p:' + String(d.ruta).toLowerCase()]) listo++; }
            });
            return total >= 2 && listo === total;
        }).map(function (g) { return g[0]; });
    }

    // la graduación se muestra una sola vez por grupo
    function premiar(destinos) {
        var tengo;
        try { tengo = JSON.parse(localStorage.getItem(claveMedallas()) || '{}') || {}; } catch (e) { return; }
        var nuevos = completos(destinos).filter(function (g) { return !tengo[g]; });
        var mascota = document.querySelector('.pb-mascota svg');
        if (!nuevos.length || !mascota || document.querySelector('.pb-grado')) return;
        nuevos.forEach(function (g) { tengo[g] = 1; });
        try { localStorage.setItem(claveMedallas(), JSON.stringify(tengo)); } catch (e) { return; }

        var capaG = el('div', 'pb-conoce pb-grado'), caja = el('div', 'pb-conoce-caja');
        caja.setAttribute('role', 'dialog');
        caja.style.cssText = 'width:min(420px,100%);align-items:center;text-align:center;padding:26px 22px 20px;gap:8px';
        var dibujo = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        dibujo.setAttribute('viewBox', '0 0 100 100');
        dibujo.setAttribute('class', 'pb-svg');
        dibujo.style.cssText = 'width:170px;height:170px;margin-top:14px';
        dibujo.innerHTML = mascota.innerHTML;
        var ropa = dibujo.querySelector('.vv-ropa'); if (ropa) ropa.remove();
        var cuerpo = dibujo.querySelector('.pb-cuerpo'), boca = dibujo.querySelector('.pb-boca');
        if (boca) { boca.setAttribute('d', 'M40 66 Q50 81 60 66'); boca.setAttribute('fill', 'none'); }
        cuerpo.insertAdjacentHTML('beforeend', (window.vergarinRopa ? window.vergarinRopa().lentes : '') +
            // birrete con borla y medalla
            '<path d="M32 20H68V29Q50 35 32 29Z" fill="#111827"/><path d="M50 4L88 18L50 32L12 18Z" fill="#1f2937" stroke="#4b5563" stroke-width="1.2"/>' +
            '<path d="M50 18L80 21V34" fill="none" stroke="#fbbf24" stroke-width="2"/><rect x="76.5" y="32" width="7" height="9" rx="2" fill="#fbbf24"/>' +
            '<path d="M43 73L50 84L57 73" fill="none" stroke="#dc2626" stroke-width="4"/><circle cx="50" cy="86" r="8" fill="#fbbf24" stroke="#b45309" stroke-width="1.5"/>' +
            '<text x="50" y="90" font-size="10" text-anchor="middle" fill="#7c2d12">★</text>');
        caja.appendChild(dibujo);
        var t = el('b', '', '¡Te graduaste! 🎓'); t.style.cssText = 'font-size:1.4rem;color:#fff';
        caja.appendChild(t);
        nuevos.forEach(function (g) { var m = el('span', '', '🏅 ' + g); m.style.cssText = 'font-weight:700;color:#fde68a'; caja.appendChild(m); });
        caja.appendChild(el('small', '', 'Completaste todas las guías y prácticas de ' + (nuevos.length > 1 ? 'estos grupos.' : 'este grupo.')));
        var ok = el('button', 'pb-conoce-intro', '¡Gracias, Giorgito!'); ok.type = 'button';
        ok.style.cssText = 'text-align:center;margin-top:10px';
        ok.onclick = function () { capaG.remove(); };
        caja.appendChild(ok);
        capaG.appendChild(caja);
        capaG.addEventListener('click', function (e) { if (e.target === capaG) capaG.remove(); });
        capaG.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Escape') capaG.remove(); });
        document.body.appendChild(capaG);
        ok.focus();

        var confeti = el('div', 'pb-confeti'), colores = ['#5eead4', '#fbbf24', '#f472b6', '#60a5fa', '#a3e635'];
        confeti.style.zIndex = '3001';
        for (var i = 0; i < 90; i++) {
            var c = el('i');
            c.style.left = (Math.random() * 100) + '%';
            c.style.background = colores[i % colores.length];
            c.style.animationDelay = (Math.random() * 0.8) + 's';
            c.style.setProperty('--x', (Math.random() * 160 - 80) + 'px');
            confeti.appendChild(c);
        }
        document.body.appendChild(confeti);
        setTimeout(function () { confeti.remove(); }, 4200);
    }

    function el(tag, cls, texto) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        if (texto != null) e.textContent = texto;
        return e;
    }

    var capa = null;
    function cerrar() {
        if (!capa) return;
        document.removeEventListener('keydown', tecla, true);
        capa.remove(); capa = null;
    }
    function tecla(e) { if (e.key === 'Escape') { e.stopPropagation(); cerrar(); } }

    // o: { destinos, base (…/index.php/), enSelector, recorrerSelector }
    function abrir(o) {
        cerrar();
        var hecho = leer(), total = 0, listo = 0;
        var porId = {};
        o.destinos.forEach(function (d) { porId[d.id] = d; });
        function tieneGuia(d) { return !!(window.VERGARIN_RECORRIDOS && window.VERGARIN_RECORRIDOS[d.id]); }
        function tienePractica(d) { return !!(window.VERGARIN_PRACTICAS && window.VERGARIN_PRACTICAS[d.id]); }

        capa = el('div', 'pb-conoce');
        var caja = el('div', 'pb-conoce-caja');
        caja.setAttribute('role', 'dialog');
        caja.setAttribute('aria-label', 'Conoce el sistema');
        capa.appendChild(caja);

        var cab = el('div', 'pb-conoce-cab');
        var titulos = el('div');
        titulos.appendChild(el('b', '', '🗺️ Conoce el sistema'));
        var resumen = el('small', '');
        titulos.appendChild(resumen);
        var x = el('button', 'pb-conoce-x', '×'); x.type = 'button'; x.title = 'Cerrar'; x.onclick = cerrar;
        cab.appendChild(titulos); cab.appendChild(x);
        var barra = el('div', 'pb-conoce-barra'); var avance = el('i'); barra.appendChild(avance);
        var cuerpo = el('div', 'pb-conoce-cuerpo');
        caja.appendChild(cab); caja.appendChild(barra); caja.appendChild(cuerpo);

        if (porId.selector) {
            var intro = el('button', 'pb-conoce-intro', (hecho['g:selector'] ? '✓ ' : '👋 ') + 'Parte por aquí: recorrido por el selector de módulos');
            intro.type = 'button';
            intro.onclick = function () { cerrar(); if (o.enSelector) o.recorrerSelector(); else location.href = o.base + porId.selector.ruta + '?ensename=1'; };
            cuerpo.appendChild(intro);
        }

        function accion(texto, hechoYa, url) {
            var a = el('a', 'pb-conoce-btn' + (hechoYa ? ' ok' : ''), (hechoYa ? '✓ ' : '') + texto);
            a.href = url;
            return a;
        }

        var puestos = { selector: 1 }, medallas = completos(o.destinos);
        GRUPOS.forEach(function (g) {
            var lista = g[2].map(function (id) { return porId[id]; }).filter(Boolean);
            if (g === GRUPOS[GRUPOS.length - 1]) { // lo que no está en ningún grupo va al final
                o.destinos.forEach(function (d) { if (!puestos[d.id] && g[2].indexOf(d.id) === -1 && !GRUPOS.some(function (h) { return h[2].indexOf(d.id) !== -1; })) lista.push(d); });
            }
            if (!lista.length) return;
            cuerpo.appendChild(el('h4', '', (medallas.indexOf(g[0]) !== -1 ? '🏅 ' : '') + g[0]));
            if (g[1]) cuerpo.appendChild(el('p', '', g[1]));
            lista.forEach(function (d, n) {
                puestos[d.id] = 1;
                var fila = el('div', 'pb-conoce-fila');
                var texto = el('div', 'pb-conoce-texto');
                texto.appendChild(el('b', '', (g === GRUPOS[0] ? (n + 1) + '. ' : '') + d.titulo));
                texto.appendChild(el('small', '', d.ayuda));
                var botones = el('div', 'pb-conoce-botones');
                var url = o.base + d.ruta, ruta = String(d.ruta).toLowerCase();
                if (tieneGuia(d)) {
                    total++; if (hecho['g:' + d.id]) listo++;
                    botones.appendChild(accion('🎓 Guía', hecho['g:' + d.id], url + '?ensename=1'));
                }
                if (tienePractica(d)) {
                    total++; if (hecho['p:' + ruta]) listo++;
                    botones.appendChild(accion('🕹️ Práctica', hecho['p:' + ruta], url + '?practica=1'));
                }
                if (!botones.childNodes.length) botones.appendChild(accion('Ir →', false, url));
                fila.appendChild(texto); fila.appendChild(botones);
                cuerpo.appendChild(fila);
            });
        });

        resumen.textContent = total ? listo + ' de ' + total + ' hechos · solo ves lo que tienes habilitado' : 'Solo ves lo que tienes habilitado';
        avance.style.width = (total ? Math.round(listo * 100 / total) : 0) + '%';

        if (listo) {
            var reset = el('button', 'pb-conoce-reset', 'Reiniciar mi avance'); reset.type = 'button';
            reset.onclick = function () { try { localStorage.removeItem(clave()); localStorage.removeItem(claveMedallas()); } catch (e) {} abrir(o); };
            cuerpo.appendChild(reset);
        }

        capa.addEventListener('click', function (e) { if (e.target === capa) cerrar(); });
        capa.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Escape') cerrar(); });
        document.addEventListener('keydown', tecla, true);
        document.body.appendChild(capa);
        x.focus();
    }

    window.VergarinConoce = { abrir: abrir, cerrar: cerrar, marcar: marcar, premiar: premiar };
})();

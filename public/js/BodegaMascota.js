/* Giorgito: la mascota de Pulso de Bodega.
 * Responde por palabras clave (sin IA externa) y te lleva a la sección que buscas.
 * Para agregar un destino basta con sumar un objeto a INTENTS.
 * Usa del dashboard: irVista(), st (estado), $ (querySelector). */
(function () {
    'use strict';

    // ───── Destinos ─────
    // k: palabras clave (sin tildes, en minúscula; basta la raíz). vista: sección. sel: elemento a resaltar.
    var INTENTS = [
        { id: 'fc', k: ['facturar compra', 'compra de durban', 'despacho directo', 'folio de compra', 'factura de compra', 'crear nv', 'nota de venta', 'nueva nv', ' nv '],
          txt: 'Para facturar una compra de Durban a una sala: pon el <b>folio de la factura de compra</b>, elige la sala, crea la nota de venta y emite la factura de venta.',
          vista: 'fact', sel: '#fcFolio', foco: true, boton: 'Llévame a Facturar compra' },
        { id: 'flt', k: ['faltante', 'snc', 'nota de credito', ' nc ', 'guia', 'despacho', 'resolver'],
          txt: 'Los faltantes con SNC se resuelven en <b>Faltantes por resolver</b>: registras la <b>NC</b> (se ingresa en la sala) o una <b>guía de despacho</b> (se elimina la SNC). Si no hay emisión automática, haces el documento por fuera y anotas el folio.',
          vista: 'fact', sel: '#fltTabla', boton: 'Ver faltantes por resolver' },
        { id: 'sob', k: ['sobrante', 'facturar sobrante', 'sobra', 'de mas', 'descartar', 'retira', 'buscar la mercaderia', 'van a buscar'],
          txt: 'Cada sobrante se puede <b>Facturar</b> (NV con lista 10 y su factura de venta) o <b>Descartar</b> si la sala lo va a buscar (pide un comentario).',
          vista: 'fact', sel: '#accTabla', boton: 'Ver sobrantes por facturar' },
        { id: 'prod', k: ['producto', 'mas diferencia', 'codigo', 'ranking', 'top'],
          txt: 'Los productos con más diferencia están en <b>Faltantes y sobrantes</b>. Puedes alternar entre faltantes y sobrantes y hacer clic en un producto para ver el detalle.',
          vista: 'fs', sel: '#tabla', boton: 'Llévame a los productos' },
        { id: 'aud', k: ['auditoria', 'descuadrad', 'revisar', 'revision', 'vb', 'visto bueno', 'por revisar'],
          txt: 'Las auditorías están en <b>Faltantes y sobrantes</b>, abajo. Filtra por <i>Descuadradas</i> o <i>Por revisar</i> y haz clic en una para ver el detalle y dejar el visto bueno de Durban.',
          vista: 'fs', sel: '#audTabla', boton: 'Ir a las auditorías' },
        { id: 'xls', k: ['excel', 'exportar', 'descargar', 'csv', 'planilla'],
          txt: 'El botón <b>Excel detalle</b> exporta los productos del rango; en Auditorías hay otro <b>Excel</b> para la lista de auditorías.',
          vista: 'fs', sel: '#btnXlsProd', boton: 'Mostrarme el botón Excel' },
        { id: 'fs', k: ['faltantes y sobrantes', 'diferencias', 'por sala', 'kpi', 'unidades'],
          txt: 'En <b>Faltantes y sobrantes</b> ves las unidades por sala, el estado de las auditorías y el detalle por producto.',
          vista: 'fs', sel: '#v-fs .bd-kpis', boton: 'Llévame a Faltantes y sobrantes' },
        { id: 'consol', k: ['consolidado', 'resumen', 'inicio', 'portada', 'tarjeta'],
          txt: 'El <b>Consolidado</b> es el resumen: faltantes, sobrantes, auditorías por revisar y el avance de la facturación.',
          vista: 'consol', sel: '#v-consol', boton: 'Ir al Consolidado' },
        { id: 'fact', k: ['facturacion', 'factura', 'facturar'],
          txt: 'En <b>Facturación</b> hay tres cosas: facturar una compra de Durban a una sala, resolver faltantes (NC o guía) y facturar o descartar sobrantes.',
          vista: 'fact', sel: '#v-fact', boton: 'Ir a Facturación' },
        { id: 'sala', k: ['sala', 'cambiar de sala', 'camilo', 'carrera', 'tucapel', 'lagos', 'san pedro', 'coronel', 'chillan', 'filtrar'],
          txt: 'Elige la sala en el menú de la izquierda; <b>Todas las salas</b> muestra el consolidado.',
          vista: null, sel: '#salaNav', boton: 'Mostrarme el menú de salas' },
        { id: 'fecha', k: ['fecha', 'rango', 'dias', 'periodo', 'desde', 'hasta'],
          txt: 'El rango de fechas está arriba a la derecha: 7, 30 o 90 días, o fechas a mano y <b>Aplicar</b>.',
          vista: null, sel: '.bd-filters', boton: 'Mostrarme los filtros' },
        { id: 'panel', k: ['ocultar', 'menu lateral', 'barra lateral', 'panel lateral', 'mostrar menu'],
          txt: 'El botón de la flechita (arriba del menú izquierdo) oculta o muestra el panel lateral.',
          vista: null, sel: '#btnOcultar', boton: 'Mostrarme el botón' },
        { id: 'modulo', k: ['cambiar modulo', 'salir', 'otro modulo', 'abastecimiento', 'trazabilidad'],
          txt: 'Abajo del menú izquierdo está <b>Cambiar módulo</b>. Ahí vuelves al selector y puedes entrar a <b>Abastecimiento</b>.',
          vista: null, sel: '.bd-foot', boton: 'Mostrarme dónde' }
    ];

    var SUGERENCIAS = [
        ['Facturar compra de Durban', 'fc'], ['Faltantes con SNC', 'flt'], ['Sobrantes', 'sob'],
        ['Auditorías por revisar', 'aud'], ['Exportar a Excel', 'xls']
    ];
    var EJEMPLOS = ['¿Cuánto faltó este mes?', '¿Qué sala tiene más diferencias?', '¿Qué producto falta más?'];

    // ───── Utilidades ─────
    function norm(t) {
        return ' ' + String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ ]/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
    }
    function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
    function buscar(texto) {
        var t = norm(texto), mejor = null, mejorPts = 0;
        INTENTS.forEach(function (it) {
            var pts = 0;
            it.k.forEach(function (k) {
                var nk = norm(k), exacta = k.charAt(0) === ' '; // ' nv ' = palabra completa; el resto, por raíz
                if (t.indexOf(exacta ? nk : nk.trim()) !== -1) pts += k.length > 6 ? 2 : 1;
            });
            if (pts > mejorPts) { mejorPts = pts; mejor = it; }
        });
        return mejor;
    }

    // ───── Llevar al destino ─────
    function llevar(it) {
        if (it.vista && typeof irVista === 'function') irVista(it.vista);
        setTimeout(function () {
            var e = document.querySelector(it.sel);
            if (!e) return;
            var caja = e.closest('.panel, .bd-kpis, .bd-notch-wrap, .bd-side, .bd-filters, .bd-foot') || e;
            e.scrollIntoView({ behavior: 'smooth', block: 'center' });
            caja.classList.add('pb-resalta');
            setTimeout(function () { caja.classList.remove('pb-resalta'); }, 3400);
            if (it.foco && e.focus) setTimeout(function () { e.focus(); }, 450);
        }, it.vista ? 320 : 0);
    }

    // ───── Datos (solo lectura) ─────
    var resumen = null;
    function cargarResumenPablin() {
        return post('pablinResumen').then(function (r) {
            resumen = { flt: 0, fltDias: 0, espera: 0, sob: 0, sobDias: 0 };
            r.filas.forEach(function (f) {
                var n = +f.n, d = +f.dias;
                if (f.tipo === 'faltante' && f.estado === 'snc_generada') { resumen.flt += n; resumen.fltDias = Math.max(resumen.fltDias, d); }
                else if (f.tipo === 'faltante' && f.estado === 'pendiente') { resumen.espera += n; }
                else if (f.tipo === 'sobrante') { resumen.sob += n; resumen.sobDias = Math.max(resumen.sobDias, d); }
            });
            var total = resumen.flt + resumen.sob;
            ui.badge.textContent = total > 99 ? '99+' : total;
            ui.badge.style.display = total ? 'grid' : 'none';
            ui.raiz.classList.toggle('preocupado', Math.max(resumen.fltDias, resumen.sobDias) > 7);
            ui.raiz.classList.toggle('feliz', total === 0);
        }).catch(function () { resumen = null; });
    }
    function hace(d) { return d <= 0 ? 'de hoy' : d === 1 ? 'de ayer' : 'de hace ' + d + ' días'; }
    function contarPendientes() {
        if (!resumen) { msg('No pude consultar la cola ahora. Prueba en un rato.'); return; }
        var l = [], o = [];
        if (resumen.flt) { l.push('• <b>' + resumen.flt + '</b> faltante(s) con SNC por decidir (el más antiguo ' + hace(resumen.fltDias) + ')'); o.push(['Ver faltantes', 'flt']); }
        if (resumen.sob) { l.push('• <b>' + resumen.sob + '</b> sobrante(s) por facturar (el más antiguo ' + hace(resumen.sobDias) + ')'); o.push(['Ver sobrantes', 'sob']); }
        if (resumen.espera) l.push('• ' + resumen.espera + ' faltante(s) esperando que la sala emita la SNC');
        if (!l.length) { msg('¡Todo al día! No hay nada pendiente en la cola 🎉'); return; }
        msg('Esto hay en la cola:<br>' + l.join('<br>'));
        if (o.length) opciones(o);
    }

    var TXT_EST = { pendiente: 'pendiente', snc_generada: 'con SNC, por decidir', factura_generada: 'con factura generada', resuelta: 'resuelto', descartado: 'descartado' };
    function seguro(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
    function buscarFolio(folio) {
        ui.mascota.classList.add('pensando');
        var p = msg('<span class="pb-puntos"><i></i><i></i><i></i></span>', 'bot');
        post('pablinFolio', { folio: folio }).then(function (r) {
            p.remove(); ui.mascota.classList.remove('pensando');
            var l = [], irA = {};
            r.auditorias.forEach(function (a) {
                l.push('🔎 Auditada en <b>' + seguro(a.sala) + '</b> el ' + seguro(a.fecha) + ': <b>' + seguro(a.estado) + '</b>' + (a.error ? ' (VB: ' + seguro(a.error) + ')' : ''));
                irA.aud = 'Ver auditorías';
            });
            r.acciones.forEach(function (a) {
                var extra = a.snc_folio ? ' · SNC ' + seguro(a.snc_folio) : '';
                if (a.resolucion_folio) extra += ' · ' + (a.resolucion === 'nc' ? 'NC ' : 'Guía ') + seguro(a.resolucion_folio);
                if (a.factura_folio) extra += ' · factura ' + seguro(a.factura_folio);
                l.push((a.tipo === 'sobrante' ? '🟡 Sobrante' : '🔴 Faltante') + ' en ' + seguro(a.sala) + ' (' + (+a.unidades) + ' u.): <b>' + (TXT_EST[a.estado] || seguro(a.estado)) + '</b>' + extra);
                if (a.tipo === 'sobrante') irA.sob = 'Ver sobrantes'; else irA.flt = 'Ver faltantes';
            });
            if (r.compra) {
                l.push('🧾 Factura de compra de Durban (' + seguro(r.compra.proveedor) + '): ' +
                    (r.compra.factura ? 'ya facturada a la sala (folio <b>' + seguro(r.compra.factura) + '</b>)'
                        : r.compra.nv ? 'con NV <b>' + seguro(r.compra.nv) + '</b>, falta emitir la factura' : 'sin nota de venta creada') +
                    (r.compra.cantidad > 1 ? ' · hay ' + r.compra.cantidad + ' facturas con este folio' : ''));
                irA.fc = 'Abrir en Facturar compra';
            }
            var aviso = r.fallos.length ? '<br><small>No pude consultar: ' + r.fallos.map(seguro).join(', ') + '.</small>' : '';
            if (!l.length) { msg('No encontré nada con el folio <b>' + seguro(folio) + '</b>.' + aviso); return; }
            var m = msg('Folio <b>' + seguro(folio) + '</b>:<br>' + l.join('<br>') + aviso);
            Object.keys(irA).forEach(function (id) {
                var it = INTENTS.filter(function (x) { return x.id === id; })[0];
                var b = el('button', 'pb-ir', '<i class="fas fa-location-arrow"></i> ' + irA[id]); b.type = 'button';
                b.addEventListener('click', function () {
                    llevar(it);
                    if (id === 'fc') { var campo = document.querySelector('#fcFolio'), bt = document.querySelector('#fcBuscar'); if (campo && bt) { campo.value = folio; bt.click(); } }
                    if (window.innerWidth < 760) abrir(false);
                });
                m.appendChild(b);
            });
        }).catch(function (e) { p.remove(); ui.mascota.classList.remove('pensando'); msg('No pude buscar el folio: ' + seguro(e.message)); });
    }
    // ───── Preguntas con datos (usa el endpoint de solo lectura del dashboard) ─────
    var SALAS = [['san pedro', 'San Pedro'], ['camilo', 'Camilo'], ['carrera', 'Carrera'], ['tucapel', 'Tucapel'],
                 ['lagos', 'Lagos'], ['temuco', 'Lagos'], ['chillan', 'Chillan'], ['coronel', 'Coronel']];
    var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

    function esPreguntaDeDatos(t) {
        var pregunta = / (cuant[oa]s?|cual(es)? (sala|producto)s?|que (sala|producto|codigo)s?|porcentaje|ranking de) | (sala|producto|codigo)s? (con|que) mas /.test(t);
        var tema = / (falt|sobr|auditor|descuadr|cuadr|diferencia|revis)/.test(t);
        return pregunta && tema;
    }
    // Periodo que menciona la pregunta; si no menciona ninguno, el que está en pantalla
    function isoLocal(f) { return f.getFullYear() + '-' + ('0' + (f.getMonth() + 1)).slice(-2) + '-' + ('0' + f.getDate()).slice(-2); }
    function periodo(t) {
        var hoy = new Date(), d = new Date(), h = new Date(), m;
        function r(a, b, txt) { return { desde: isoLocal(a), hasta: isoLocal(b), txt: txt }; }
        if (/ hoy /.test(t)) return r(hoy, hoy, 'hoy');
        if (/ ayer /.test(t)) { d.setDate(d.getDate() - 1); return r(d, d, 'ayer'); }
        if (/ (esta|la) semana /.test(t)) { d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return r(d, hoy, 'esta semana'); }
        if (/ mes (pasado|anterior) /.test(t)) return r(new Date(hoy.getFullYear(), hoy.getMonth() - 1, 1), new Date(hoy.getFullYear(), hoy.getMonth(), 0), 'el mes pasado');
        if (/ (este|el) mes /.test(t)) return r(new Date(hoy.getFullYear(), hoy.getMonth(), 1), hoy, 'este mes');
        if ((m = t.match(/ (\d{1,3}) dias /))) { d.setDate(d.getDate() - (+m[1])); return r(d, hoy, 'los últimos ' + m[1] + ' días'); }
        if (/ (este|el) ano /.test(t)) return r(new Date(hoy.getFullYear(), 0, 1), hoy, 'este año');
        for (var i = 0; i < MESES.length; i++) {
            if (t.indexOf(' ' + MESES[i] + ' ') !== -1) {
                var an = i > hoy.getMonth() ? hoy.getFullYear() - 1 : hoy.getFullYear(); // un mes futuro es el del año pasado
                return r(new Date(an, i, 1), new Date(an, i + 1, 0), MESES[i] + ' ' + an);
            }
        }
        return { desde: st.desde, hasta: st.hasta, txt: 'el rango en pantalla' };
    }
    function responderDatos(t) {
        var sala = null;
        SALAS.some(function (s) { if (t.indexOf(' ' + s[0] + ' ') !== -1) { sala = s[1]; return true; } return false; });
        var porSala = / (que|cual|cuales) salas? | salas? (con|que) mas /.test(t);
        var porProducto = / (que|cual|cuales) (producto|codigo)s? | (producto|codigo)s? (con|que) mas /.test(t);
        var sobr = / sobr/.test(t), falt = / falt/.test(t);
        var per = periodo(t);
        var filtro = porSala ? 'Todas' : (sala || st.sala);

        ui.mascota.classList.add('pensando');
        var p = msg('<span class="pb-puntos"><i></i><i></i><i></i></span>', 'bot');
        post('datos', { desde: per.desde, hasta: per.hasta, sala: filtro }).then(function (r) {
            p.remove(); ui.mascota.classList.remove('pensando');
            var k = r.kpis, donde = filtro === 'Todas' ? 'todas las salas' : filtro;
            var pie = '<br><small>' + seguro(per.txt) + ' (' + per.desde.split('-').reverse().join('-') + ' al ' + per.hasta.split('-').reverse().join('-') + ') · solo auditorías realizadas</small>';
            var texto;
            if (!k.auditorias) { msg('No hay auditorías para ' + seguro(donde) + ' en ese periodo.' + pie); return; }

            if (porSala) {
                var campo = sobr ? 'u_sobr' : falt ? 'u_falt' : / descuadr/.test(t) ? 'descuadradas' : null;
                var valor = function (x) { return campo ? +x[campo] : (+x.u_falt + +x.u_sobr); };
                var que = campo === 'u_sobr' ? 'u. sobrantes' : campo === 'u_falt' ? 'u. faltantes' : campo === 'descuadradas' ? 'auditorías descuadradas' : 'u. de diferencia';
                var orden = r.porSala.slice().sort(function (a, b) { return valor(b) - valor(a); }).filter(function (x) { return valor(x) > 0; }).slice(0, 3);
                texto = orden.length ? 'Salas con más ' + que + ':<br>' + orden.map(function (x, i) { return (i + 1) + '. <b>' + seguro(x.sala) + '</b>: ' + nf(valor(x)); }).join('<br>')
                                     : 'Ninguna sala tiene ' + que + ' 🎉';
            } else if (porProducto) {
                var lista = (sobr ? r.topSobrantes : r.topFaltantes).slice(0, 3);
                var nombre = sobr ? 'sobran' : 'faltan';
                texto = lista.length ? 'Lo que más ' + nombre.slice(0, -1) + ' en ' + seguro(donde) + ':<br>' + lista.map(function (x, i) {
                    return (i + 1) + '. <b>' + seguro(x.descripcion) + '</b> (' + seguro(x.codigo) + '): ' + nf(x.unidades) + ' u. en ' + x.auditorias + ' auditoría(s)'; }).join('<br>')
                    : 'No hay productos que ' + nombre + ' 🎉';
            } else if (/ porcentaje /.test(t)) {
                var u = sobr ? k.u_sobrantes : k.u_faltantes;
                texto = k.u_enviadas ? 'En ' + seguro(donde) + ' ' + (sobr ? 'sobró' : 'faltó') + ' el <b>' + nf(u * 100 / k.u_enviadas) + ' %</b> de lo enviado (' + nf(u) + ' de ' + nf(k.u_enviadas) + ' u.).' : 'No hay unidades enviadas en ese periodo.';
            } else if (/ (auditor|descuadr|cuadr|revis)/.test(t) && !falt && !sobr) {
                texto = 'En ' + seguro(donde) + ': <b>' + nf(k.auditorias) + '</b> auditorías, <b>' + nf(k.cuadradas) + '</b> cuadradas y <b>' + nf(k.descuadradas) + '</b> descuadradas (' + nf(r.errores.sin_revisar) + ' sin visto bueno).';
            } else {
                var partes = [];
                if (falt || !sobr) partes.push('faltaron <b>' + nf(k.u_faltantes) + '</b> u. (' + nf(k.p_faltantes) + ' productos)');
                if (sobr || !falt) partes.push('sobraron <b>' + nf(k.u_sobrantes) + '</b> u. (' + nf(k.p_sobrantes) + ' productos)');
                texto = 'En ' + seguro(donde) + ' ' + partes.join(' y ') + '.';
            }
            var m = msg(texto + pie);
            var it = INTENTS.filter(function (x) { return x.id === (porProducto ? 'prod' : / (auditor|descuadr|revis)/.test(t) ? 'aud' : 'fs'); })[0];
            var b = el('button', 'pb-ir', '<i class="fas fa-location-arrow"></i> ' + it.boton); b.type = 'button';
            b.addEventListener('click', function () { llevar(it); if (window.innerWidth < 760) abrir(false); });
            m.appendChild(b);
        }).catch(function (e) { p.remove(); ui.mascota.classList.remove('pensando'); msg('No pude sacar el dato: ' + seguro(e.message)); });
    }

    // ───── Aprendizaje: anota lo que no entendió ─────
    function registrar(texto, tipo, respuesta) {
        post('pablinRegistrar', { texto: texto, tipo: tipo, respuesta: respuesta || '' }).catch(function () { /* si no se puede anotar, no molesta */ });
    }

    // ───── Recorrido guiado ─────
    var PASOS = [
        { v: null, sel: '#vistaNav', t: 'Las secciones', x: 'Con esta barra cambias entre <b>Consolidado</b>, <b>Faltantes y sobrantes</b> y <b>Facturación</b>.' },
        { v: null, sel: '#salaNav', t: 'Las salas', x: 'Elige una sala para ver solo lo suyo, o <b>Todas las salas</b>.' },
        { v: null, sel: '.bd-filters', t: 'El periodo', x: '7, 30 o 90 días, o las fechas que quieras y <b>Aplicar</b>.' },
        { v: 'consol', sel: '#v-consol', t: 'Consolidado', x: 'El resumen de la bodega. Las tarjetas te llevan al detalle.' },
        { v: 'fs', sel: '#v-fs .bd-kpis', t: 'Las cifras', x: 'Unidades faltantes y sobrantes de las auditorías del periodo.' },
        { v: 'fs', sel: '#tabla', t: 'Productos con más diferencia', x: 'Cambia entre faltantes y sobrantes, y haz clic en un producto para ver dónde pasó.' },
        { v: 'fs', sel: '#audTabla', t: 'Auditorías', x: 'Revisa las descuadradas y deja el <b>visto bueno</b> de Durban.' },
        { v: 'fact', sel: '#fcFolio', t: 'Facturar compra a sala', x: 'Con el folio de la factura de compra de Durban se crea la NV y se emite la factura.' },
        { v: 'fact', sel: '#fltTabla', t: 'Faltantes por resolver', x: 'Cuando la sala genera la SNC, aquí decides: <b>nota de crédito</b> o <b>guía de despacho</b>.' },
        { v: 'fact', sel: '#accTabla', t: 'Sobrantes por facturar', x: '<b>Facturar</b> si la sala se queda con la mercadería, <b>Descartar</b> si la va a buscar.' },
        { v: null, sel: '#pbMascota', t: 'Y yo', x: 'Escríbeme un <b>folio</b>, pregúntame cifras o pídeme que te lleve a algo. ¡Eso es todo! 📦' }
    ];
    var tour = null;
    function iniciarRecorrido() {
        if (tour) return;
        abrir(false);
        var foco = el('div', 'pb-foco'), card = el('div', 'pb-tour');
        document.body.appendChild(foco); document.body.appendChild(card);
        tour = { i: 0, foco: foco, card: card, vistaInicial: (location.hash || '').slice(1) };
        window.addEventListener('resize', ubicarFoco); window.addEventListener('scroll', ubicarFoco, true);
        paso(0);
    }
    function objetivo(p) {
        var e = document.querySelector(p.sel); if (!e) return null;
        if (p.sel === '#vistaNav' || p.sel === '#pbMascota' || p.sel === '#v-consol') return e;
        return e.closest('.panel, .bd-filters, .bd-kpis') || e;
    }
    function ubicarFoco() {
        if (!tour) return;
        var e = objetivo(PASOS[tour.i]);
        if (!e) { tour.foco.style.width = tour.foco.style.height = '0'; return; }
        var r = e.getBoundingClientRect();
        tour.foco.style.left = (r.left - 6) + 'px'; tour.foco.style.top = (r.top - 6) + 'px';
        tour.foco.style.width = (r.width + 12) + 'px'; tour.foco.style.height = (r.height + 12) + 'px';
    }
    function paso(i) {
        tour.i = i;
        var p = PASOS[i], ultimo = i === PASOS.length - 1;
        if (p.v && typeof irVista === 'function') irVista(p.v);
        tour.card.innerHTML = '<div class="pb-tour-av">' + SVG + '</div><div class="pb-tour-txt"><small>Paso ' + (i + 1) + ' de ' + PASOS.length + '</small><b>' + p.t + '</b><p>' + p.x + '</p>' +
            '<div class="pb-tour-btn"><button type="button" data-t="salir">Salir</button><span></span>' +
            (i ? '<button type="button" data-t="atras">Anterior</button>' : '') +
            '<button type="button" class="sig" data-t="sig">' + (ultimo ? 'Terminar' : 'Siguiente') + '</button></div></div>';
        tour.card.onclick = function (ev) {
            var b = ev.target.closest('[data-t]'); if (!b) return;
            if (b.dataset.t === 'salir') terminarRecorrido();
            else if (b.dataset.t === 'atras') paso(i - 1);
            else if (ultimo) { terminarRecorrido(); celebrar('¡Ya eres experto! 🎓'); }
            else paso(i + 1);
        };
        setTimeout(function () {
            if (!tour) return;
            var e = objetivo(p);
            if (e && p.sel !== '#pbMascota') e.scrollIntoView({ behavior: 'smooth', block: e.offsetHeight > window.innerHeight * 0.6 ? 'start' : 'center' });
            ubicarFoco();
            setTimeout(ubicarFoco, 450);
        }, p.v ? 320 : 30);
    }
    function terminarRecorrido() {
        if (!tour) return;
        window.removeEventListener('resize', ubicarFoco); window.removeEventListener('scroll', ubicarFoco, true);
        tour.foco.remove(); tour.card.remove();
        var v = tour.vistaInicial; tour = null;
        if (typeof irVista === 'function') irVista(v);
    }

    // ───── Celebración ─────
    function celebrar(texto) {
        ui.raiz.classList.add('celebra', 'feliz'); ui.raiz.classList.remove('dormido');
        ui.globo.textContent = texto || '¡Bien! 🎉'; ui.globo.classList.add('on');
        setTimeout(function () { ui.raiz.classList.remove('celebra'); ui.globo.classList.remove('on'); cargarResumenPablin(); }, 3500);
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        var colores = ['#5eead4', '#fbbf24', '#f472b6', '#60a5fa', '#a3e635'], capa = el('div', 'pb-confeti');
        for (var i = 0; i < 90; i++) {
            var c = el('i');
            c.style.left = (Math.random() * 100) + '%';
            c.style.background = colores[i % colores.length];
            c.style.animationDelay = (Math.random() * 0.5) + 's';
            c.style.animationDuration = (1.8 + Math.random() * 1.4) + 's';
            c.style.setProperty('--x', (Math.random() * 160 - 80) + 'px');
            capa.appendChild(c);
        }
        document.body.appendChild(capa);
        setTimeout(function () { capa.remove(); }, 4200);
    }
    window.vergarinCelebrar = function (texto) { if (ui.raiz) celebrar(texto); };

    // ───── Interfaz ─────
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

    var abierto = false, saludado = false, ui = {};

    function msg(html, quien) {
        var m = el('div', 'pb-msg ' + (quien || 'bot'), html);
        ui.log.appendChild(m); ui.log.scrollTop = ui.log.scrollHeight;
        return m;
    }
    function opciones(lista) {
        var c = el('div', 'pb-chips');
        lista.forEach(function (o) {
            var b = el('button', 'pb-chip', o[0]); b.type = 'button';
            b.addEventListener('click', function () { responderIntent(o[1], o[0]); });
            c.appendChild(b);
        });
        ui.log.appendChild(c); ui.log.scrollTop = ui.log.scrollHeight;
    }
    function pensar(fn) {
        ui.mascota.classList.add('pensando');
        var p = msg('<span class="pb-puntos"><i></i><i></i><i></i></span>', 'bot');
        setTimeout(function () { p.remove(); ui.mascota.classList.remove('pensando'); fn(); }, 420);
    }
    function respuestaConDestino(it, pregunta) {
        var m = msg(it.txt, 'bot');
        var b = el('button', 'pb-ir', '<i class="fas fa-location-arrow"></i> ' + it.boton); b.type = 'button';
        b.addEventListener('click', function () { llevar(it); if (window.innerWidth < 760) abrir(false); });
        m.appendChild(b);
        if (pregunta) { // solo cuando la persona escribió: puede avisar que no era eso
            var no = el('button', 'pb-no', '👎 No era esto'); no.type = 'button';
            no.addEventListener('click', function () {
                registrar(pregunta, 'no_util', it.id); no.remove();
                msg('Gracias, lo anoté para aprenderlo. Mientras, prueba con una de estas:'); opciones(SUGERENCIAS);
            });
            m.appendChild(no);
        }
    }
    function responderIntent(id, etiqueta) {
        var it = INTENTS.filter(function (x) { return x.id === id; })[0]; if (!it) return;
        msg(etiqueta, 'yo');
        pensar(function () { respuestaConDestino(it); });
    }
    function enviar(texto) {
        texto = String(texto || '').trim(); if (!texto) return;
        msg(texto.replace(/</g, '&lt;'), 'yo'); ui.input.value = '';
        var t = norm(texto);
        if (/ (ensename|ensenar|recorrido|tour|tutorial|como funciona|capacitame) /.test(t)) { iniciarRecorrido(); return; }
        if (esPreguntaDeDatos(t)) { responderDatos(t); return; }
        var f = texto.match(/\b\d{3,12}\b/);
        if (f) { buscarFolio(f[0]); return; } // un número en el mensaje es un folio
        pensar(function () {
            if (/ hola | buenas | holi | hey /.test(t)) { msg('¡Hola! 👋 Dime qué buscas o qué quieres hacer y te llevo.'); return; }
            if (/ gracias | grax | genial | ya po /.test(t)) { msg('¡De nada! Para eso estoy 📦'); return; }
            if (/ pendiente| que tengo | por hacer /.test(t)) { contarPendientes(); return; }
            var it = buscar(texto);
            if (it) { respuestaConDestino(it, texto); return; }
            registrar(texto, 'no_entendida');
            msg('Mmm, eso no lo tengo claro 🤔. Prueba con palabras como <i>sobrante</i>, <i>faltante</i>, <i>auditoría</i>, <i>excel</i> o <i>facturar</i>. O elige una:');
            opciones(SUGERENCIAS);
        });
    }
    function saludar() {
        if (saludado) return; saludado = true;
        var h = new Date().getHours(), hola = h < 12 ? '¡Buenos días' : h < 20 ? '¡Buenas tardes' : '¡Buenas noches', nombre = '';
        try { nombre = localStorage.getItem('vergarin.nombre') || ''; } catch (e) {}
        nombre = nombre.replace(/[&<>"']/g, ''); // va dentro de HTML
        hola += (nombre ? ', ' + nombre : '') + '!';
        msg(hola + ' Soy <b>Giorgito</b> 📦, el ayudante de Pulso de Bodega. Pregúntame dónde está algo, o escríbeme un <b>folio</b> y te digo en qué está.');
        if (resumen && (resumen.flt || resumen.sob)) contarPendientes();
        opciones(SUGERENCIAS);
        var c = el('div', 'pb-chips');
        var tr = el('button', 'pb-chip tour', '🎓 Enséñame'); tr.type = 'button';
        tr.addEventListener('click', iniciarRecorrido);
        c.appendChild(tr);
        EJEMPLOS.forEach(function (q) {
            var bt = el('button', 'pb-chip dato', q); bt.type = 'button';
            bt.addEventListener('click', function () { enviar(q); });
            c.appendChild(bt);
        });
        ui.log.appendChild(c);
    }
    function abrir(v) {
        abierto = (v === undefined) ? !abierto : v;
        ui.panel.classList.toggle('on', abierto);
        ui.mascota.classList.toggle('saluda', abierto);
        ui.globo.classList.remove('on');
        if (abierto) { saludar(); setTimeout(function () { ui.input.focus(); }, 200); }
    }

    function init() {
        var raiz = el('div', 'pb-raiz');
        raiz.innerHTML =
            '<div class="pb-globo" id="pbGlobo">¿Te ayudo a encontrar algo? 👋</div>' +
            '<div class="pb-panel" id="pbPanel" role="dialog" aria-label="Giorgito, ayudante">' +
              '<div class="pb-head"><div class="pb-avatar">' + SVG + '</div><div><b>Giorgito</b><small>Tu ayudante de bodega</small></div>' +
              '<button type="button" class="pb-x pb-max" id="pbMax" title="Agrandar"><i class="fas fa-expand-alt"></i></button>' +
              '<button type="button" class="pb-x" id="pbX" title="Cerrar"><i class="fas fa-times"></i></button></div>' +
              '<div class="pb-log" id="pbLog"></div>' +
              '<form class="pb-form" id="pbForm"><input id="pbInput" type="text" autocomplete="off" placeholder="Un folio, o ¿dónde facturo un sobrante?"><button type="submit" title="Enviar"><i class="fas fa-paper-plane"></i></button></form>' +
            '</div>' +
            '<button type="button" class="pb-mascota" id="pbMascota" title="Giorgito, tu ayudante">' + SVG + '<span class="pb-badge"></span><span class="pb-zzz">z z z</span></button>';
        document.body.appendChild(raiz);
        ui = { panel: raiz.querySelector('#pbPanel'), log: raiz.querySelector('#pbLog'), input: raiz.querySelector('#pbInput'),
               mascota: raiz.querySelector('#pbMascota'), globo: raiz.querySelector('#pbGlobo'), badge: raiz.querySelector('.pb-badge'), raiz: raiz };
        ui.mascota.addEventListener('click', function () { abrir(); });
        raiz.querySelector('#pbX').addEventListener('click', function () { abrir(false); });
        var btMax = raiz.querySelector('#pbMax');
        function agrandar(si) {
            ui.panel.classList.toggle('grande', si);
            btMax.title = si ? 'Achicar' : 'Agrandar';
            btMax.innerHTML = '<i class="fas ' + (si ? 'fa-compress-alt' : 'fa-expand-alt') + '"></i>';
            try { localStorage.setItem('pbGrande', si ? '1' : '0'); } catch (e) {}
            ui.log.scrollTop = ui.log.scrollHeight;
        }
        btMax.addEventListener('click', function () { agrandar(!ui.panel.classList.contains('grande')); });
        try { if (localStorage.getItem('pbGrande') === '1') agrandar(true); } catch (e) {}
        raiz.querySelector('#pbForm').addEventListener('submit', function (e) { e.preventDefault(); enviar(ui.input.value); });
        document.addEventListener('keydown', function (e) { if (e.key !== 'Escape') return; if (tour) terminarRecorrido(); else if (abierto) abrir(false); });

        cargarResumenPablin();
        setInterval(function () { if (!document.hidden) cargarResumenPablin(); }, 180000);
        // Tras confirmar algo (facturar, resolver) se refresca el contador
        document.addEventListener('click', function (e) {
            if (e.target.closest && e.target.closest('#cfSi')) setTimeout(cargarResumenPablin, 6000);
        });

        // Ojos, aburrimiento, siesta, enojo y arrastre (VergarinVida.js)
        if (window.vergarinVida) window.vergarinVida({
            raiz: raiz, mascota: ui.mascota,
            flotantes: function () { return [ui.panel, ui.globo]; },
            abierto: function () { return abierto || !!tour || raiz.classList.contains('celebra'); },
            cerrar: function () { abrir(false); },
            ayuda: function () { return true; } // Pulso de Bodega tiene su "Enséñame"
        });

        // el nombre para saludar (el mismo que usa el Giorgito del resto del sistema)
        if (typeof BASE === 'string') fetch(BASE.replace(/bodega$/, 'asistente/mapa'), { credentials: 'same-origin', headers: { 'X-Requested-With': 'XMLHttpRequest' } })
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (r) {
                if (!r || !r.ok) return;
                localStorage.setItem('vergarin.quien', r.quien || '');
                localStorage.setItem('vergarin.nombre', r.nombre || '');
            })
            .catch(function () { /* sin nombre, saluda igual */ });

        // Se presenta una vez por sesión del navegador
        var visto = false; try { visto = sessionStorage.getItem('pbVisto') === '1'; } catch (e) {}
        if (!visto) {
            setTimeout(function () { if (!abierto) ui.globo.classList.add('on'); }, 1800);
            setTimeout(function () { ui.globo.classList.remove('on'); }, 9000);
            try { sessionStorage.setItem('pbVisto', '1'); } catch (e) {}
        }
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

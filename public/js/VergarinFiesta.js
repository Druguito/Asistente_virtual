/* Celebración de Giorgito: llega una camioneta negra, se sube, levanta el pulgar, sonríe y se va.
 *
 * window.vergarinFiesta('¡Factura lista!') la lanza a mano.
 * Además se lanza sola cuando una petición de jQuery que GUARDA algo responde que salió bien.
 * RACHAS: cuenta en este navegador lo que la persona guarda en el día (partes, facturas, SNC y NC) y al
 * llegar a 5, 10, 20… lo celebra con confeti. No consulta la base ni compara con nadie.
 *
 * Es solo adorno: no bloquea clics, no lee datos y no cambia nada de la pantalla.
 */
(function () {
    'use strict';
    if (window.vergarinFiesta) return;

    var DURA = 5200, activa = false;

    var ESTILO =
        '.vf-capa{position:fixed;left:0;right:0;bottom:0;height:260px;overflow:hidden;pointer-events:none;z-index:2147483000;font-family:system-ui,sans-serif}' +
        '.vf-camion{position:absolute;bottom:4px;left:0;width:340px;transform:translateX(-360px);animation:vfViaje 5.2s cubic-bezier(.45,0,.35,1) forwards}' +
        '.vf-camion svg{display:block;width:100%;overflow:visible}' +
        '.vf-yo{opacity:0;animation:vfSubir 5.2s ease-out forwards}' +
        '.vf-dedo{opacity:0;transform-origin:78px 56px;animation:vfDedo 5.2s ease-out forwards}' +
        '.vf-rueda{transform-box:fill-box;transform-origin:center;animation:vfGiro 5.2s linear forwards}' +
        '.vf-globo{position:absolute;left:150px;top:-26px;background:#fff;color:#0b2a3a;font-weight:700;font-size:15px;white-space:nowrap;padding:7px 14px;border-radius:16px;box-shadow:0 6px 18px rgba(0,0,0,.35);opacity:0;animation:vfGlobo 5.2s forwards}' +
        '.vf-globo:after{content:"";position:absolute;left:14px;bottom:-7px;border:7px solid transparent;border-top-color:#fff;border-bottom:0}' +
        '@keyframes vfViaje{0%{transform:translateX(-360px)}24%,74%{transform:translateX(calc(50vw - 170px))}100%{transform:translateX(calc(100vw + 40px))}}' +
        '@keyframes vfSubir{0%,25%{opacity:0;transform:translate(-70px,40px)}27%{opacity:1;transform:translate(-55px,10px)}34%{opacity:1;transform:translate(-25px,-60px)}42%{opacity:1;transform:translate(0,6px)}46%,100%{opacity:1;transform:translate(0,0)}}' +
        '@keyframes vfDedo{0%,45%{opacity:0;transform:scale(.2)}51%{opacity:1;transform:scale(1.25)}55%,100%{opacity:1;transform:scale(1)}}' +
        '@keyframes vfGlobo{0%,46%{opacity:0;transform:scale(.6)}52%,74%{opacity:1;transform:scale(1)}80%,100%{opacity:0;transform:scale(1)}}' +
        '@keyframes vfGiro{0%{transform:rotate(0)}24%,74%{transform:rotate(720deg)}100%{transform:rotate(1800deg)}}' +
        '@media (prefers-reduced-motion:reduce){.vf-camion{animation:none;transform:translateX(calc(50vw - 170px))}.vf-yo,.vf-dedo,.vf-globo{animation:none;opacity:1}.vf-rueda{animation:none}}' +
        '@media print{.vf-capa{display:none}}';

    function rueda(x) {
        return '<g class="vf-rueda"><circle cx="' + x + '" cy="170" r="27" fill="#0f1115" stroke="#cbd5e1" stroke-width="2"/>' +
               '<circle cx="' + x + '" cy="170" r="13" fill="#cbd5e1"/>' +
               '<path d="M' + (x - 13) + ' 170H' + (x + 13) + 'M' + x + ' 157V183" stroke="#475569" stroke-width="3"/></g>';
    }

    // el mismo Giorgito del chat, con sonrisa grande y el pulgar arriba
    var YO =
        '<g transform="translate(38 36)"><g class="vf-yo">' +
        '<line x1="50" y1="14" x2="50" y2="26" stroke="#8fe6d9" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="12" r="5" fill="#fbbf24"/>' +
        '<rect x="20" y="26" width="60" height="58" rx="14" fill="#d9a35f"/>' +
        '<rect x="20" y="26" width="60" height="16" rx="10" fill="#e8b774"/>' +
        '<rect x="43" y="26" width="14" height="58" fill="rgba(255,255,255,.22)"/>' +
        // ojitos felices
        '<path d="M32 52 Q38 44 44 52M56 52 Q62 44 68 52" stroke="#0b2a3a" stroke-width="3.5" fill="none" stroke-linecap="round"/>' +
        '<path d="M37 60 Q50 80 63 60 Z" fill="#7a4a1d"/><path d="M40 61 H60 L57 65 H43 Z" fill="#fff"/>' +
        '<circle cx="28" cy="62" r="4" fill="rgba(244,114,114,.55)"/><circle cx="72" cy="62" r="4" fill="rgba(244,114,114,.55)"/>' +
        '<g class="vf-ropa"></g>' +
        '<g class="vf-dedo">' +
        '<path d="M78 58 L100 46" stroke="#d9a35f" stroke-width="9" stroke-linecap="round"/>' +
        '<rect x="96" y="35" width="19" height="17" rx="6" fill="#e8b774" stroke="#7a4a1d" stroke-width="1.5"/>' +
        '<rect x="98" y="17" width="8" height="23" rx="4" fill="#e8b774" stroke="#7a4a1d" stroke-width="1.5"/>' +
        '<path d="M106 40H115M106 46H115" stroke="#7a4a1d" stroke-width="1.5"/>' +
        '</g></g></g>';

    var SVG =
        '<svg viewBox="0 0 360 200" aria-hidden="true">' +
        '<ellipse cx="180" cy="195" rx="165" ry="5" fill="rgba(0,0,0,.3)"/>' +
        // fondo de la tolva (queda detrás de Giorgito)
        '<rect x="20" y="104" width="152" height="16" rx="3" fill="#0b0c0f"/>' +
        YO +
        // tolva
        '<path d="M14 112 H172 V170 H20 Q14 170 14 162 Z" fill="#17191f" stroke="#cbd5e1" stroke-width="2"/>' +
        '<path d="M22 124 H164" stroke="#475569" stroke-width="2"/>' +
        // cabina y capó
        '<path d="M172 170 V72 Q172 64 182 64 H250 Q260 64 266 72 L292 110 L332 118 Q346 121 346 136 V162 Q346 170 338 170 Z" fill="#17191f" stroke="#cbd5e1" stroke-width="2"/>' +
        '<path d="M184 76 H216 V110 H184 Z M226 76 H252 Q256 76 260 81 L280 110 H226 Z" fill="#8ecae6" stroke="#cbd5e1" stroke-width="1.5"/>' +
        '<path d="M221 70 V166" stroke="#475569" stroke-width="2"/>' +
        '<rect x="196" y="120" width="14" height="4" rx="2" fill="#cbd5e1"/><rect x="240" y="120" width="14" height="4" rx="2" fill="#cbd5e1"/>' +
        '<rect x="334" y="126" width="12" height="11" rx="3" fill="#fde68a"/><rect x="14" y="128" width="6" height="14" rx="2" fill="#ef4444"/>' +
        '<rect x="340" y="156" width="14" height="10" rx="3" fill="#cbd5e1"/><rect x="6" y="156" width="14" height="10" rx="3" fill="#cbd5e1"/>' +
        '<path d="M42 172 A33 33 0 0 1 108 172 Z M252 172 A33 33 0 0 1 318 172 Z" fill="#0b0c0f"/>' +
        rueda(75) + rueda(285) +
        '</svg>';

    window.vergarinCamionetaSvg = SVG; // la usa también el juego "Giorgito repartidor"

    window.vergarinFiesta = function (texto) {
        if (activa || !document.body) return;
        activa = true;
        if (!document.getElementById('vf-estilo')) {
            var st = document.createElement('style');
            st.id = 'vf-estilo'; st.textContent = ESTILO;
            document.head.appendChild(st);
        }
        var capa = document.createElement('div');
        capa.className = 'vf-capa';
        capa.setAttribute('aria-hidden', 'true');
        capa.innerHTML = '<div class="vf-camion">' + SVG + '<div class="vf-globo"></div></div>';
        capa.querySelector('.vf-globo').textContent = texto || '¡Listo!';
        if (window.vergarinRopa) { // lentes y gorro del momento; aquí los ojos van 6 más arriba
            var ropa = window.vergarinRopa();
            capa.querySelector('.vf-ropa').innerHTML = '<g transform="translate(0 -6)">' + ropa.lentes + '</g>' + ropa.gorro;
        }
        document.body.appendChild(capa);
        setTimeout(function () { capa.remove(); activa = false; }, DURA);
    };

    // ───── Cuándo celebrar ─────
    // [acción (último tramo de la dirección), mensaje]. Eliminar, anular o descentralizar NO se celebra.
    var ACCIONES = [
        [/^guardar_parte_entrada$/, '¡Parte listo! 📦'],
        [/^guardar_solicitud_nc$/, '¡Solicitud lista!'],
        [/^guardar_nc_sin_snc$/, '¡Nota de crédito lista!'],
        [/^guardar_factura(_abastecimiento)?$/, '¡Factura lista! 🧾'],
        [/^centralizar_factura$/, '¡Centralizada!'],
        [/^agregar(Factura|Documento)ASobre$/, '¡Al sobre! ✉️'],
        [/^enviar(Sobre|Correo\w*)$/, '¡Enviado!'],
        [/^(marcarSobreComoRecibido|recibir\w+)$/, '¡Recibido!'],
        [/^subir(Archivo)?$/, '¡Archivo arriba!'],
        [/^(guardar[\w-]*|actualizar\w*|agregarLinea|agregarEliminarProductosParte)$/, '¡Guardado!']
    ];

    function mensajeDe(url) {
        var limpia = String(url || '').split('?')[0].replace(/\/+$/, '');
        var accion = limpia.slice(limpia.lastIndexOf('/') + 1);
        if (/NotaCreditoController\/guardar_factura$/.test(limpia)) return '¡Nota de crédito lista!';
        for (var i = 0; i < ACCIONES.length; i++) if (ACCIONES[i][0].test(accion)) return ACCIONES[i][1];
        return null;
    }

    function salioBien(xhr) {
        var r = xhr.responseJSON;
        if (!r) { try { r = JSON.parse(xhr.responseText); } catch (e) { return false; } }
        return !!r && (r.success === true || r.ok === true || r.status === 'success' || r.status === 'ok');
    }

    // ───── Rachas del día ─────
    var RACHAS = [
        [/NotaCreditoController\/guardar_factura$|\/guardar_nc_sin_snc$/, 'nc', 'notas de crédito'],
        [/\/guardar_factura(_abastecimiento)?$/, 'factura', 'facturas'],
        [/\/guardar_parte_entrada$/, 'parte', 'partes'],
        [/\/guardar_solicitud_nc$/, 'snc', 'solicitudes']
    ];
    // anota lo guardado y, si con esto se llega a una marca, devuelve el mensaje
    function racha(url) {
        var limpia = String(url || '').split('?')[0].replace(/\/+$/, '');
        var tipo = RACHAS.filter(function (r) { return r[0].test(limpia); })[0];
        if (!tipo) return null;
        try {
            var k = 'vergarin.racha.' + (localStorage.getItem('vergarin.quien') || ''), hoy = new Date().toDateString();
            var c = JSON.parse(localStorage.getItem(k) || '{}');
            if (c.dia !== hoy) c = { dia: hoy };
            var n = c[tipo[1]] = (c[tipo[1]] || 0) + 1;
            localStorage.setItem(k, JSON.stringify(c));
            if (n !== 5 && n % 10 !== 0) return null;
            return '¡Van ' + n + ' ' + tipo[2] + ' hoy, ' + (n >= 20 ? 'qué máquina! 🚀' : 'vas volando! 🔥');
        } catch (e) { return null; }
    }
    function confeti() {
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        var colores = ['#5eead4', '#fbbf24', '#f472b6', '#60a5fa', '#a3e635'], capa = document.createElement('div');
        capa.setAttribute('aria-hidden', 'true');
        capa.className = 'vf-confeti';
        capa.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;overflow:hidden;pointer-events:none;z-index:2147482999';
        for (var i = 0; i < 90; i++) {
            var c = document.createElement('i');
            c.style.cssText = 'position:absolute;top:-14px;width:8px;height:13px;left:' + (Math.random() * 100) + '%;background:' + colores[i % colores.length] +
                ';animation:vfCae ' + (1.8 + Math.random() * 1.6) + 's ' + (Math.random() * 0.8) + 's cubic-bezier(.25,.6,.55,1) forwards';
            capa.appendChild(c);
        }
        if (!document.getElementById('vf-cae')) {
            var st = document.createElement('style');
            st.id = 'vf-cae'; st.textContent = '@keyframes vfCae{to{transform:translateY(105vh) rotate(720deg);opacity:.6}}';
            document.head.appendChild(st);
        }
        document.body.appendChild(capa);
        setTimeout(function () { capa.remove(); }, 4500);
    }

    function escuchar() {
        if (!window.jQuery) return;
        window.jQuery(document).on('ajaxSuccess.vergarinFiesta', function (e, xhr, opciones) {
            var texto = mensajeDe(opciones.url);
            if (!texto || !salioBien(xhr)) return;
            var marca = racha(opciones.url);
            if (marca) confeti();
            window.vergarinFiesta(marca || texto);
        });
    }
    // en modo práctica el guion decide cuándo celebrar
    if (/[?&]practica=1/.test(location.search)) return;
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', escuchar); else escuchar();
})();

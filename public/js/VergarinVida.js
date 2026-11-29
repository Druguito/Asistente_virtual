/* La personalidad de Giorgito: la usan el chat global (Vergarin.js) y el de Pulso de Bodega (BodegaMascota.js).
 *
 *   - los ojos siguen el cursor
 *   - 1 minuto sin actividad: se aburre y juega con una pelota; 5 minutos: bosteza y se duerme con antifaz;
 *     al despertar se lo sube a la frente
 *   - muchos clics seguidos: se enoja y deja la pantalla en negro un par de segundos
 *   - se puede arrastrar (soltarlo en la esquina de abajo a la derecha lo devuelve a su lugar); al moverlo se marea y vomita
 *   - si se suelta con vuelo, sale volando y rebota; se le puede atrapar en el aire
 *   - 🎮 en el chat: darle de comer (engorda; si es mucho, vomita; con café se acelera) o entrenarlo (baja de guata;
 *     si es mucho, se rinde), mandarlo a dormir siesta
 *     o jugar "Giorgito bodeguero" (VergarinJuego.js)
 *     o "Giorgito repartidor" (VergarinCamioneta.js); los juegos se cargan solo si los piden. Si nadie le da nada, una vez al día avisa que tiene hambre. Nada de esto es obligación
 *   - se despide al presionar "Salir" y va turnando sus frases (están todas en FRASES)
 *   - usa lentes (👓 en el chat: ópticos, de sol o sin lentes) y gorro en diciembre y septiembre
 *   - se preocupa cuando algo falla, saluda por el nombre y según la hora, se sonroja con cariñitos, estornuda o baila de vez en cuando
 *     y ofrece ayuda si la persona lleva rato en una pantalla que tiene guía
 *   - "modo tranquilo" (😌 en el chat): se quedan los ojos, los lentes, los cariñitos y el arrastre, sin travesuras
 *
 * Para probar fechas sin esperar: agregar ?vergarin_fecha=2026-12-24T13:00 a la dirección.
 *
 * Es solo adorno: no lee datos, no llama al servidor y no toca lo que hay en la pantalla.
 *
 * window.vergarinVida({ raiz, mascota, flotantes: () => [panel, ...], abierto: () => bool, cerrar: () => {}, ayuda: () => bool })
 */
(function () {
    'use strict';
    if (window.vergarinVida) return;
    var PROPIO = document.currentScript ? document.currentScript.src : '';

    var ABURRE = 60000, DUERME = 300000;          // sin actividad
    var CLICS = 6, VENTANA = 2500;                // tantos clics en este rato lo enojan
    var NEGRO = 2500, CALMA = 15000;              // cuánto dura la pantalla negra y cuánto tarda en poder repetirse
    var POS = 'vergarin.pos', TRANQUILO = 'vergarin.tranquilo', LENTES = 'vergarin.lentes';
    var OFRECE = 180000;                          // rato en una pantalla con guía antes de ofrecer ayuda

    // se van turnando para que no repita siempre lo mismo
    var FRASES = {
        despierta: ['¡Ah! No estaba durmiendo 😳', '¡Presente! 🙋', 'Solo descansaba los ojos 😌', '¿Qué? ¿Ya es hora de salir? 😴'],
        aburrido: ['Mmm… qué fome 🥱', '¿Hay alguien ahí? 👀', 'Mientras tanto, juego con mi pelotita ⚽', 'Cuando quieras, aquí estoy… 🙄'],
        arrastre: ['¡Eeeh! ¿A dónde me llevas? 😰', '¡Suave, suave! 😵', '¡Ojo que soy frágil! 📦', '¿Nos vamos de paseo? 🚶'],
        marea: ['Todo me da vueltas… 😵‍💫', 'Uy, uy, uy… 🌀', 'Creo que vi dos pantallas 👀', 'Para, que se me mueve el piso 🥴'],
        vomita: ['¡Buaaaj! 🤮', '¡Ahí va el almuerzo! 🤢', '¡Blaaargh! 🤮'],
        atrapado: ['¡Me atrapaste! 😅', '¡Uf, gracias! Casi no la cuento 😮‍💨', '¡Buena atajada! 🧤'],
        vuela: ['¡Weeeeee! 🚀', '¡Voy volandooo! 🕊️', '¡Agárrenme! 😱'],
        enojo: ['¡¡Deja de apretarme!! 😠', '¡Ya párale! 😤', '¡Que me haces cosquillas feas! 😡'],
        calma: ['Ya, se me pasó 😌', 'Respiré hondo. Seguimos 🧘', 'Amigos de nuevo 🤝'],
        preocupado: ['Chuta, algo no resultó. Lee el aviso con calma 😬', 'Ups, no pasó. Revisa lo que dice el aviso 🧐', 'Algo falló. Tranqui, mira el mensaje primero 😅'],
        mimo: ['Jiji, qué cariñoso 🥰', '¡Ay, me pongo rojo! ☺️', 'Así sí da gusto trabajar 💛', 'Otro poquito más… 😊'],
        achis: ['¡Achís! 🤧', '¡Achú! Debe ser el polvo de la bodega 🤧'],
        baile: ['¡Temazo! 🎵', '¡Pasito de viernes! 🕺', '¡Súbele el volumen! 🎶'],
        mano: ['¿Te echo una mano? Haz clic en mí 👀', '¿Dudas? Pregúntame, no cobro 😉', 'Si quieres, te enseño esta pantalla 🎓'],
        completo: ['¡Con harta palta! 🥑', '¡Qué completo más rico! 🌭', 'Italiano, como debe ser 🇨🇱'],
        sopaipilla: ['¡Con pebre, por favor! 🌶️', 'Sopaipillas… como en día de lluvia 🌧️', '¡Calentitas! 😋'],
        empanada: ['¡De pino, mi favorita! 🥟', 'Ojo con el cuesco de la aceituna 🫒', '¡Jugosa! 😋'],
        cafe: ['¡Ahoraquenomeparanadie! ⚡', 'Yaestoylistoparacontartodalabodega ☕', '¡Dameuncorrelativorápido! 🏃'],
        empacho: ['No puedo más… 🥴', 'Creo que me excedí 😵', 'La última estaba de más… 🤢'],
        listo: ['¡Quedé como nuevo! 💪', '¡Pura fibra! 🏋️', 'Mira estos brazos 😎'],
        rendido: ['Oye loquito, no soy atleta 🥵', 'Me rindo… llamen a la ambulancia 🚑', 'Mañana sigo… quizás 😮‍💨']
    };
    var turnos = {};
    function frase(k) {
        var l = FRASES[k];
        if (turnos[k] === undefined) turnos[k] = Math.floor(Math.random() * l.length);
        return l[turnos[k]++ % l.length];
    }

    function leer(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function guardar(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
    function ahora() {
        var m = location.search.match(/[?&]vergarin_fecha=([0-9T:\-]+)/);
        var d = m ? new Date(m[1].length === 10 ? m[1] + 'T10:00' : m[1]) : new Date();
        return isNaN(d) ? new Date() : d;
    }

    // ───── Lentes y gorros (dibujo en las mismas medidas del cuerpo) ─────
    var DIBUJO_LENTES = {
        opticos: '<g class="vv-optico" fill="rgba(191,232,255,.18)" stroke="#1f2937" stroke-width="2.4" stroke-linecap="round">' +
                 '<circle cx="38" cy="54" r="10"/><circle cx="62" cy="54" r="10"/><path fill="none" d="M48 52 Q50 50 52 52M28 52L21 49M72 52L79 49"/></g>',
        sol: '<g class="vv-sol" stroke="#0b0f19" stroke-width="2" stroke-linecap="round">' +
             '<path fill="#111827" d="M26 47H49V55Q48 64 38 64Q27 64 26 54ZM51 47H74V54Q73 64 62 64Q52 64 51 55Z"/>' +
             '<path fill="none" d="M49 49H51M26 48L20 46M74 48L80 46"/><path stroke="#9ca3af" fill="none" d="M31 51L35 50M56 51L60 50"/></g>',
        no: ''
    };
    var GORROS = {
        navidad: '<g><path d="M24 30 Q40 -4 84 8 Q70 14 76 30 Z" fill="#dc2626"/><rect x="20" y="25" width="60" height="9" rx="4.5" fill="#fff"/><circle cx="84" cy="9" r="6" fill="#fff"/></g>',
        huaso: '<g><ellipse cx="50" cy="28" rx="42" ry="6" fill="#d6b469" stroke="#7a5a1e" stroke-width="1.5"/><path d="M31 27 L34 13 Q50 9 66 13 L69 27 Z" fill="#e5c67c" stroke="#7a5a1e" stroke-width="1.5"/>' +
               '<path d="M32 22 Q50 25 68 22 L69 27 Q50 30 31 27 Z" fill="#111827"/><path d="M39 24V28M45 25V29M51 25V29" stroke="#dc2626" stroke-width="2"/></g>'
    };
    function lentes() { var l = leer(LENTES); return DIBUJO_LENTES.hasOwnProperty(l) ? l : 'opticos'; }
    function gorro() { var m = ahora().getMonth(); return m === 11 ? 'navidad' : m === 8 ? 'huaso' : ''; }
    window.vergarinRopa = function () { return { lentes: DIBUJO_LENTES[lentes()], gorro: GORROS[gorro()] || '' }; };
    // viste todos los Giorgitos dibujados dentro de "donde" (la mascota, la cabecera del chat, la tarjeta del recorrido)
    window.vergarinVestir = function (donde) {
        Array.prototype.forEach.call(donde.querySelectorAll('.pb-svg .pb-cuerpo'), function (c) {
            var antes = c.querySelector('.vv-ropa'); if (antes) antes.remove();
            var g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            g.setAttribute('class', 'vv-ropa');
            c.appendChild(g);
            var r = window.vergarinRopa();
            g.innerHTML = '<g class="vv-gafas">' + r.lentes + '</g>' + r.gorro;
        });
    };

    var ESTILO =
        '.pb-mascota.vv{touch-action:none;user-select:none;-webkit-user-select:none}' +
        '.vv-arrastra{cursor:grabbing!important;transform:scale(1.08)}' +
        '.pb-ojos circle{transition:transform .12s linear}' +
        '.vv-x{display:none}' +
        // aburrido: párpados a media asta y una pelota que rebota
        '.vv-aburrido .vv-parpados,.vv-aburrido .vv-pelota{display:inline}' +
        '.vv-aburrido .pb-brazo{transform-origin:78px 56px;animation:vvLanza .9s ease-in-out infinite!important}' +
        '.vv-pelota circle{animation:vvBota .9s cubic-bezier(.3,0,.7,1) infinite alternate}' +
        '@keyframes vvBota{from{transform:translateY(0)}to{transform:translateY(-42px)}}' +
        '@keyframes vvLanza{0%,100%{transform:rotate(8deg)}50%{transform:rotate(-32deg)}}' +
        // dormido
        '.vv-dormido .pb-ojos{animation:none!important;transform:scaleY(.12)}' +
        '.vv-dormido .pb-cuerpo{animation-duration:5s!important}' +
        '.vv-dormido .vv-sueno{display:inline;animation:vvSueno 2.2s ease-in-out infinite}' +
        '@keyframes vvSueno{0%{opacity:0;transform:translateY(4px)}50%{opacity:1}100%{opacity:0;transform:translateY(-10px)}}' +
        '.vv-dormido .vv-antifaz,.vv-destapa .vv-antifaz{display:inline}' +
        '.vv-dormido .vv-gafas,.vv-destapa .vv-gafas{display:none}' +
        '.vv-destapa .vv-antifaz{animation:vvSube .5s .35s ease-out forwards}' +
        '@keyframes vvSube{to{transform:translateY(-17px)}}' +
        '.vv-dormido .vv-moco{display:inline;transform-origin:53px 66px;animation:vvMoco 3.4s ease-in infinite}' +
        '@keyframes vvMoco{0%{opacity:0;transform:scale(.1)}15%{opacity:1}75%{opacity:1;transform:scale(1)}82%{opacity:.9;transform:scale(1.35)}84%,100%{opacity:0;transform:scale(.1)}}' +
        // bostezo, antes de dormirse
        '.vv-bostezo .vv-parpados{display:inline}' +
        '.vv-bostezo .pb-boca{transform-origin:50px 71px;animation:vvBostezo 2.2s ease-in-out}' +
        '.vv-bostezo .pb-cuerpo{animation:vvEstira 2.2s ease-in-out!important}' +
        '@keyframes vvBostezo{0%,100%{transform:scale(.4)}40%,70%{transform:scale(1.15,1.4)}}' +
        '@keyframes vvEstira{50%{transform:translateY(-4px) scaleY(1.06)}}' +
        // enojado
        '.vv-enojado .vv-cejas{display:inline}' +
        '.vv-enojado .pb-cuerpo{animation:vvTiembla .09s linear infinite!important;filter:sepia(1) saturate(6) hue-rotate(-40deg)}' +
        '@keyframes vvTiembla{0%,100%{transform:translateX(-2px)}50%{transform:translateX(2px)}}' +
        // mareado y vomitando
        '.vv-mareado .pb-ojos circle{display:none}' +
        '.vv-mareado .vv-espiral,.vv-mareado .vv-estrellas{display:inline}' +
        '.vv-mareado .pb-cuerpo{animation:vvMareo .8s ease-in-out infinite!important;filter:hue-rotate(35deg) saturate(.8)}' +
        '.vv-estrellas{transform-origin:50px 18px;animation:vvGira 1.1s linear infinite}' +
        '@keyframes vvMareo{0%,100%{transform:rotate(-9deg)}50%{transform:rotate(9deg)}}' +
        '@keyframes vvGira{to{transform:rotate(360deg)}}' +
        '.vv-vomita .vv-vomito{display:inline}' +
        '.vv-vomita .vv-chorro{animation:vvChorro .35s ease-in infinite}' +
        '.vv-vomita .vv-charco{transform-origin:50px 96px;animation:vvCharco 1.6s ease-out forwards}' +
        '@keyframes vvChorro{0%{transform:translateY(-3px)}100%{transform:translateY(3px)}}' +
        '@keyframes vvCharco{from{transform:scale(.1)}to{transform:scale(1)}}' +
        // comer, café, pesas y rendido
        '.vv-come .vv-comida{display:inline;animation:vvBocado 2s ease-in forwards}' +
        '.vv-come .pb-boca{transform-origin:50px 71px;animation:vvMasca .25s ease-in-out infinite}' +
        '@keyframes vvBocado{0%{opacity:0;transform:translate(30px,6px)}20%{opacity:1;transform:translate(8px,0)}80%{opacity:1;transform:translate(0,0)}100%{opacity:0;transform:translate(0,-4px)}}' +
        '@keyframes vvMasca{50%{transform:scaleY(.35)}}' +
        '.vv-acelerado .pb-cuerpo{animation:vvSalto .22s ease-in-out infinite!important}' +
        '@keyframes vvSalto{0%,100%{transform:translate(-3px,0)}50%{transform:translate(3px,-9px)}}' +
        '.vv-pesas .vv-cintillo,.vv-pesas .vv-barra,.vv-pesas .vv-gota,.vv-rendido .vv-cintillo,.vv-rendido .vv-gota{display:inline}' +
        '.vv-pesas .vv-barra{animation:vvLevanta 1.2s ease-in-out infinite}' +
        '@keyframes vvLevanta{0%,100%{transform:translateY(0)}50%{transform:translateY(-52px)}}' +
        '.vv-pesas .pb-cuerpo{animation:vvFuerza 1.2s ease-in-out infinite!important}' +
        '@keyframes vvFuerza{50%{transform:translateY(-3px) scaleY(1.05)}}' +
        '.vv-pesas .vv-gota,.vv-rendido .vv-gota{animation:vvGota 1s ease-in infinite}' +
        '.vv-rendido .pb-cuerpo{animation:none!important;transform:rotate(-78deg) translate(-8px,-4px)}' +
        '.vv-rendido .pb-ojos{animation:none!important;transform:scaleY(.15)}' +
        '.pb-mascota.vv>svg{transition:transform .4s}' +
        '.vv-menu{display:none;flex-wrap:wrap;gap:6px;padding:8px 12px;border-bottom:1px solid rgba(255,255,255,.12);background:rgba(0,0,0,.18)}' +
        '.vv-menu.on{display:flex}' +
        '.vv-menu button{all:unset;cursor:pointer;padding:4px 10px;border-radius:999px;font-size:.75rem;font-weight:700;color:#fde68a;border:1px solid rgba(251,191,36,.45)}' +
        '.vv-menu button:hover,.vv-menu button:focus-visible{background:rgba(251,191,36,.18)}' +
        // los de sol tapan los ojos de mareado y enojado: se los saca un rato
        '.vv-mareado .vv-sol,.vv-enojado .vv-sol{display:none}' +
        // preocupado
        '.vv-preocupado .vv-gota,.vv-preocupado .vv-penas{display:inline}' +
        '.vv-preocupado .vv-gota{animation:vvGota 1.2s ease-in infinite}' +
        '@keyframes vvGota{0%{opacity:0;transform:translateY(-4px)}40%{opacity:1}100%{opacity:0;transform:translateY(10px)}}' +
        // cariñitos
        '.vv-mimado .vv-corazones{display:inline;animation:vvZ 1.2s ease-out infinite}' +
        '@keyframes vvZ{0%{opacity:0;transform:translateY(6px)}40%{opacity:1}100%{opacity:0;transform:translateY(-12px)}}' +
        // estornudo y baile
        '.vv-estornudo .pb-cuerpo{animation:vvAchis .9s ease-in-out!important}' +
        '@keyframes vvAchis{0%{transform:rotate(0)}45%{transform:translateY(-5px) rotate(-10deg)}60%{transform:translateY(3px) rotate(16deg)}100%{transform:rotate(0)}}' +
        '.vv-baile .vv-notas{display:inline;animation:vvZ 1s ease-out infinite}' +
        '.vv-baile .pb-cuerpo{animation:vvBaile .6s ease-in-out infinite!important}' +
        '@keyframes vvBaile{0%,100%{transform:translate(-4px,0) rotate(-10deg)}50%{transform:translate(4px,-8px) rotate(10deg)}}' +
        '.pb-head .pb-x.vv-btn{font-size:15px;margin-left:0}.pb-head .pb-x.vv-btn.primero{margin-left:auto}.pb-head .vv-btn~.pb-x{margin-left:0}' +
        '.pb-head .pb-x.vv-btn.on{background:rgba(94,234,212,.25)}' +
        // globito y pantalla negra
        '.vv-dice{position:fixed;z-index:3200;max-width:220px;padding:7px 12px;border-radius:14px;background:#fff;color:#0b2a3a;font:700 13px system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.35);pointer-events:none}' +
        '.vv-negro{position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483001;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;color:#fff;font:700 22px system-ui,sans-serif;text-align:center;padding:20px}' +
        '.vv-negro svg{width:160px;height:160px;overflow:visible}' +
        '@media (prefers-reduced-motion:reduce){.vv-comida,.vv-barra,.vv-pesas .pb-cuerpo,.vv-gota,.vv-corazones,.vv-notas,.vv-pelota circle,.vv-estrellas,.vv-sueno,.vv-moco,.vv-bostezo .pb-boca,.vv-chorro,.vv-charco,.pb-mascota.vv .pb-cuerpo,.pb-mascota.vv .pb-brazo{animation:none!important}.vv-destapa .vv-antifaz{animation:none;transform:translateY(-17px)}}' +
        // volando y despedida
        '.vv-vuela .pb-cuerpo{transform-origin:50px 55px!important;animation:vvGira .5s linear infinite!important}' +
        '.vv-chao{position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483001;background:rgba(4,20,30,.75);display:flex;align-items:center;justify-content:center;text-align:center;color:#fff;font:700 24px system-ui,sans-serif;padding:20px}' +
        '.vv-chao svg{display:block;width:180px;height:180px;margin:0 auto 14px;overflow:visible}' +
        '.vv-chao .pb-brazo{transform-origin:78px 56px;animation:vvChao .45s ease-in-out infinite}' +
        '@keyframes vvChao{0%,100%{transform:rotate(0)}50%{transform:rotate(-45deg)}}' +
        '@media print{.vv-dice,.vv-negro,.vv-chao{display:none}}';

    // lo que se agrega al dibujo: queda oculto hasta que un estado lo muestra
    var EXTRAS =
        '<g class="vv-x vv-parpados" fill="#e8b774"><rect x="31" y="46" width="14" height="7" rx="2"/><rect x="55" y="46" width="14" height="7" rx="2"/></g>' +
        '<g class="vv-x vv-cejas" stroke="#3b1d06" stroke-width="3.5" stroke-linecap="round"><path d="M31 42L45 49M69 42L55 49"/></g>' +
        '<g class="vv-x vv-espiral" fill="none" stroke="#0b2a3a" stroke-width="1.6">' +
          '<path d="M38 54a1.5 1.5 0 0 1 3 0 3 3 0 0 1-6 0 4.5 4.5 0 0 1 9 0"/><path d="M62 54a1.5 1.5 0 0 1 3 0 3 3 0 0 1-6 0 4.5 4.5 0 0 1 9 0"/></g>' +
        '<g class="vv-x vv-estrellas" fill="#fbbf24" font-size="11"><text x="24" y="20">★</text><text x="68" y="20">★</text><text x="46" y="6">✦</text></g>' +
        '<g class="vv-x vv-vomito" fill="#84cc16">' +
          '<path class="vv-chorro" d="M45 69 Q50 72 55 69 L58 90 Q54 95 50 90 Q46 96 42 90 Z"/>' +
          '<ellipse class="vv-charco" cx="50" cy="96" rx="27" ry="6"/><circle cx="44" cy="95" r="2" fill="#4d7c0f"/><circle cx="58" cy="97" r="1.6" fill="#facc15"/></g>' +
        '<g class="vv-x vv-pelota"><circle cx="96" cy="46" r="7" fill="#f472b6" stroke="#fff" stroke-width="1.5"/></g>' +
        '<text class="vv-x vv-sueno" x="2" y="22" fill="#8fe6d9" stroke="#0b2a3a" stroke-width=".6" font-size="15" font-weight="800">z z z</text>' +
        '<path class="vv-x vv-gota" d="M77 34 q6 9 0 12 q-6 -3 0 -12" fill="#60a5fa"/>' +
        '<g class="vv-x vv-penas" stroke="#7a4a1d" stroke-width="2.5" stroke-linecap="round"><path d="M31 43L43 39M69 43L57 39"/></g>' +
        '<g class="vv-x vv-corazones" fill="#f43f5e" font-size="15"><text x="6" y="38">♥</text><text x="82" y="30">♥</text><text x="68" y="12">♥</text></g>' +
        '<g class="vv-x vv-notas" fill="#a78bfa" font-size="17"><text x="4" y="36">♪</text><text x="84" y="30">♫</text></g>' +
        '<text class="vv-x vv-comida" x="52" y="82" font-size="24" text-anchor="middle"></text>' +
        '<g class="vv-x vv-cintillo"><rect x="20" y="35" width="60" height="7" fill="#ef4444"/><rect x="46" y="35" width="8" height="7" fill="#fff"/></g>' +
        '<g class="vv-x vv-barra" fill="#374151" stroke="#111827"><rect x="2" y="61" width="96" height="4" rx="2" fill="#9ca3af"/>' +
          '<rect x="0" y="52" width="8" height="22" rx="3"/><rect x="92" y="52" width="8" height="22" rx="3"/></g>' +
        // antifaz de tutito, con sus pestañas bordadas, y el globito
        '<g class="vv-x vv-antifaz">' +
          '<path d="M20 52 H80" stroke="#312e81" stroke-width="2.5"/>' +
          '<path d="M27 50 Q29 44 39 45 Q46 46 50 50 Q54 46 61 45 Q71 44 73 50 Q75 63 62 64 Q55 64 50 57 Q45 64 38 64 Q25 63 27 50 Z" fill="#4f46e5" stroke="#312e81" stroke-width="2"/>' +
          '<path d="M33 55q5 4 10 0M57 55q5 4 10 0M34 57l-2 2M38 58v3M42 57l2 2M58 57l-2 2M62 58v3M66 57l2 2" fill="none" stroke="#e0e7ff" stroke-width="1.4" stroke-linecap="round"/></g>' +
        '<g class="vv-x vv-moco"><circle cx="59" cy="70" r="8" fill="#bae6fd" fill-opacity=".7" stroke="#38bdf8" stroke-width="1"/><circle cx="62" cy="67" r="2" fill="#fff"/></g>';

    var BOCAS = { aburrido: 'M43 70 L57 70', dormido: 'M45 70 Q50 73 55 70', enojado: 'M42 73 Q50 64 58 73', mareado: 'M42 70 q4 -5 8 0 t8 0', vomita: 'M44 67 Q50 78 56 67 Z', sorpresa: 'M46 70 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0',
        bostezo: 'M44 70 a6 7 0 1 0 12 0 a6 7 0 1 0 -12 0', destapa: 'M46 70 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0',
        come: 'M43 68 Q50 80 57 68 Z', pesas: 'M43 71 L57 71', rendido: 'M44 69 Q50 72 56 69 M49 71 q1 8 5 5 l-1 -5', acelerado: 'M40 66 Q50 81 60 66',
        preocupado: 'M43 73 Q50 66 57 73', mimado: 'M40 66 Q50 81 60 66', baile: 'M40 66 Q50 81 60 66', estornudo: 'M45 71 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0' };

    window.vergarinVida = function (o) {
        var raiz = o.raiz, yo = o.mascota;
        if (!raiz || !yo || yo.classList.contains('vv')) return;
        var cuerpo = yo.querySelector('.pb-cuerpo'), boca = yo.querySelector('.pb-boca');
        if (!cuerpo || !boca) return;

        if (!document.getElementById('vv-estilo')) {
            var st = document.createElement('style');
            st.id = 'vv-estilo'; st.textContent = ESTILO;
            document.head.appendChild(st);
        }
        // el dibujo original, antes de agregarle cosas: se reutiliza en la pantalla negra
        var dibujo = yo.querySelector('svg').innerHTML;
        var extra = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        cuerpo.appendChild(extra);
        extra.innerHTML = EXTRAS;
        yo.classList.add('vv');
        window.vergarinVestir(raiz);
        var tranquilo = leer(TRANQUILO) === '1';

        var BOCA = boca.getAttribute('d');
        var pupilas = yo.querySelectorAll('.pb-ojos circle');
        var estado = '', fin = null, siestaHasta = 0, ultima = Date.now(), globo = null, quitarGlobo = null;

        function abierto() { return !!(o.abierto && o.abierto()); }
        function ocupado() { return ['enojado', 'mareado', 'vomita', 'preocupado', 'mimado', 'estornudo', 'baile', 'sorpresa', 'vuela', 'come', 'acelerado', 'pesas', 'rendido', 'destapa'].indexOf(estado) !== -1 || !!arrastre; }

        function poner(nuevo, dura, despues) {
            clearTimeout(fin);
            if (estado) yo.classList.remove('vv-' + estado);
            if (estado === 'vomita') yo.classList.remove('vv-mareado');
            estado = nuevo;
            if (nuevo) yo.classList.add('vv-' + nuevo);
            if (nuevo === 'vomita') yo.classList.add('vv-mareado');
            boca.setAttribute('d', BOCAS[nuevo] || BOCA);
            boca.setAttribute('fill', ['vomita', 'sorpresa', 'estornudo', 'come', 'bostezo', 'destapa'].indexOf(nuevo) !== -1 ? '#7a4a1d' : 'none');
            if (dura) fin = setTimeout(despues || function () { poner(''); }, dura);
        }
        function decir(texto, dura) {
            callar();
            globo = document.createElement('div');
            globo.className = 'vv-dice'; globo.textContent = texto;
            document.body.appendChild(globo);
            var r = yo.getBoundingClientRect();
            globo.style.left = limitar(r.left + r.width / 2 - globo.offsetWidth / 2, 6, window.innerWidth - globo.offsetWidth - 6) + 'px';
            var arriba = r.top - globo.offsetHeight - 8;
            globo.style.top = (arriba > 4 ? arriba : r.bottom + 6) + 'px';
            quitarGlobo = setTimeout(callar, dura || 2200);
        }
        function callar() { clearTimeout(quitarGlobo); if (globo) { globo.remove(); globo = null; } }

        // ───── Actividad, aburrimiento y siesta ─────
        function despertar() {
            ultima = Date.now();
            if (ultima < siestaHasta) return; // recién mandado a dormir: que alcance a verse
            if (estado === 'dormido') { poner('destapa', 2000); decir(frase('despierta')); }
            else if (estado === 'aburrido' || estado === 'bostezo') poner('');
        }
        function dormirse() {
            callar();
            poner('bostezo', 2200, function () { callar(); poner('dormido'); });
            decir('Uaaaah… 🥱', 2000);
        }
        function siesta() {
            if (noPuede()) return;
            if (o.cerrar) o.cerrar();
            siestaHasta = Date.now() + 5000; ultima = Date.now();
            dormirse();
        }
        function mirar() {
            if (ocupado() || tranquilo || Date.now() < siestaHasta) return;
            var quieto = Date.now() - ultima;
            if (abierto()) { if (['aburrido', 'bostezo', 'dormido'].indexOf(estado) !== -1) poner(''); ultima = Date.now(); return; }
            if (quieto >= DUERME) { if (estado !== 'dormido' && estado !== 'bostezo') dormirse(); }
            else if (quieto >= ABURRE && estado !== 'aburrido') { poner('aburrido'); decir(frase('aburrido'), 3000); }
        }
        setInterval(mirar, 1000);
        ['keydown', 'pointerdown', 'wheel', 'touchstart'].forEach(function (t) { document.addEventListener(t, despertar, true); });

        // ───── Ojos que siguen el cursor ─────
        var esperando = false;
        document.addEventListener('mousemove', function (e) {
            despertar();
            if (esperando) return; esperando = true;
            requestAnimationFrame(function () {
                esperando = false;
                var r = yo.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
                var d = Math.sqrt(dx * dx + dy * dy) || 1, k = Math.min(1, d / 200) * 2.6;
                Array.prototype.forEach.call(pupilas, function (ojo) { ojo.style.transform = 'translate(' + (dx / d * k) + 'px,' + (dy / d * k) + 'px)'; });
            });
        }, true);

        // ───── Arrastrar ─────
        var arrastre = null, recienArrastrado = false, movido = false;
        function limitar(v, min, max) { return Math.max(min, Math.min(v, Math.max(min, max))); }

        // el chat y los globos acompañan a Giorgito sin salirse de la pantalla
        function acomodar() {
            (o.flotantes ? o.flotantes() : []).forEach(function (f) {
                if (!f) return;
                var s = f.style;
                if (!movido) { s.position = s.left = s.top = s.margin = ''; return; }
                if (!f.offsetWidth) return;
                var r = yo.getBoundingClientRect(), w = f.offsetWidth, h = f.offsetHeight;
                var top = r.top - h - 8;
                if (top < 8) top = r.bottom + 8 + h <= window.innerHeight ? r.bottom + 8 : 8;
                s.position = 'fixed'; s.margin = '0';
                s.left = limitar(r.right - w, 8, window.innerWidth - w - 8) + 'px';
                s.top = limitar(top, 8, window.innerHeight - h - 8) + 'px';
            });
        }
        function ubicar(x, y) {
            var s = yo.style;
            movido = true;
            s.position = 'fixed';
            s.left = limitar(x, 4, window.innerWidth - yo.offsetWidth - 4) + 'px';
            s.top = limitar(y, 4, window.innerHeight - yo.offsetHeight - 4) + 'px';
            s.zIndex = '2';
            acomodar();
        }
        function aSuLugar() {
            var s = yo.style;
            movido = false;
            s.position = s.left = s.top = s.zIndex = '';
            try { localStorage.removeItem(POS); } catch (e) {}
            acomodar();
        }

        // donde queda al soltarlo: en la esquina vuelve a su lugar; si no, se recuerda
        function aterrizar() {
            var p = yo.getBoundingClientRect();
            if (window.innerWidth - p.right < 60 && window.innerHeight - p.bottom < 60) aSuLugar();
            else guardar(POS, JSON.stringify({ x: p.left, y: p.top }));
        }

        // ───── Lanzarlo: vuela, rebota en los bordes y llega mareado ─────
        var vuelo = null, sinClic = false;
        function volar(vx, vy) {
            var r = yo.getBoundingClientRect(), x = r.left, y = r.top, antes = Date.now(), desde = antes;
            var tope = Math.min(1, 3.5 / Math.sqrt(vx * vx + vy * vy));
            vx *= tope; vy *= tope;
            poner('vuela'); decir(frase('vuela'), 1200);
            (function cuadro() {
                vuelo = requestAnimationFrame(function () {
                    var t = Date.now(), dt = Math.min(32, t - antes); antes = t;
                    var maxX = window.innerWidth - yo.offsetWidth - 4, maxY = window.innerHeight - yo.offsetHeight - 4;
                    x += vx * dt; y += vy * dt;
                    if (x < 4 || x > maxX) { x = limitar(x, 4, maxX); vx *= -0.8; }
                    if (y < 4 || y > maxY) { y = limitar(y, 4, maxY); vy *= -0.8; }
                    var roce = Math.pow(0.998, dt); vx *= roce; vy *= roce;
                    ubicar(x, y);
                    if (Math.sqrt(vx * vx + vy * vy) > 0.08 && t - desde < 4000) { cuadro(); return; }
                    vuelo = null; callar(); aterrizar(); marearse();
                });
            })();
        }

        yo.addEventListener('pointerdown', function (e) {
            if (e.button) return;
            if (vuelo !== null) { // atrapado en el aire
                cancelAnimationFrame(vuelo); vuelo = null; sinClic = true;
                poner(''); aterrizar(); decir(frase('atrapado'));
                return;
            }
            sinClic = false;
            var muestras = [];
            var r = yo.getBoundingClientRect();
            arrastre = null;
            var inicio = { x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, id: e.pointerId };
            function mover(ev) {
                if (ev.pointerId !== inicio.id) return;
                if (!arrastre) {
                    if (Math.abs(ev.clientX - inicio.x) + Math.abs(ev.clientY - inicio.y) < 8) return; // un clic normal
                    arrastre = inicio;
                    callar(); poner('sorpresa'); if (!tranquilo) decir(frase('arrastre'), 1500);
                    yo.classList.add('vv-arrastra');
                }
                ev.preventDefault();
                var t = Date.now();
                muestras.push({ x: ev.clientX, y: ev.clientY, t: t });
                while (muestras.length > 2 && t - muestras[0].t > 100) muestras.shift();
                ubicar(ev.clientX - inicio.dx, ev.clientY - inicio.dy);
            }
            function soltar(ev) {
                if (ev.pointerId !== inicio.id) return;
                document.removeEventListener('pointermove', mover, true);
                document.removeEventListener('pointerup', soltar, true);
                document.removeEventListener('pointercancel', soltar, true);
                if (!arrastre) return;
                arrastre = null;
                yo.classList.remove('vv-arrastra');
                recienArrastrado = true;
                setTimeout(function () { recienArrastrado = false; }, 50);
                // ¿lo soltó con vuelo? se mira la velocidad del último tramo
                var a = muestras[0], z = muestras[muestras.length - 1], quieto = !z || Date.now() - z.t > 80;
                var dt = a && z ? Math.max(16, z.t - a.t) : 1, vx = a ? (z.x - a.x) / dt : 0, vy = a ? (z.y - a.y) / dt : 0;
                var sinMovimiento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                if (!tranquilo && !sinMovimiento && ev.type === 'pointerup' && !quieto && Math.sqrt(vx * vx + vy * vy) > 1.2) { volar(vx, vy); return; }
                aterrizar();
                if (tranquilo) poner(''); else marearse();
            }
            document.addEventListener('pointermove', mover, true);
            document.addEventListener('pointerup', soltar, true);
            document.addEventListener('pointercancel', soltar, true);
        });
        yo.addEventListener('dragstart', function (e) { e.preventDefault(); });

        function marearse() {
            ultima = Date.now();
            poner('mareado', 1600, function () {
                poner('vomita', 2000, function () { poner(''); decir('Oye loquito, con calma que me mareo 🤢'); });
                decir(frase('vomita'), 1800);
            });
            decir(frase('marea'), 1500);
        }

        // ───── Muchos clics: se enoja ─────
        var clics = [], enojoAntes = 0;
        function enojarse() {
            enojoAntes = Date.now(); clics = [];
            if (o.cerrar) o.cerrar();
            poner('enojado', 900, function () {
                var negro = document.createElement('div');
                negro.className = 'vv-negro';
                negro.innerHTML = '<svg viewBox="0 0 100 100" style="overflow:visible">' + dibujo + window.vergarinRopa().gorro + '</svg><div>Oye loquito, aburrite, trabaja o te acuso 😤</div>';
                var c = negro.querySelector('.pb-cuerpo');
                c.insertAdjacentHTML('beforeend', '<path d="M31 42L45 49M69 42L55 49" stroke="#3b1d06" stroke-width="3.5" stroke-linecap="round"/>');
                negro.querySelector('.pb-boca').setAttribute('d', BOCAS.enojado);
                document.body.appendChild(negro);
                // se quita sola: no se pierde nada de lo que había en la pantalla
                setTimeout(function () { negro.remove(); poner(''); decir(frase('calma')); ultima = Date.now(); }, NEGRO);
            });
            decir(frase('enojo'), 900);
        }
        // en la raíz y en captura: se revisa el clic antes de que el chat lo reciba
        raiz.addEventListener('click', function (e) {
            if (!yo.contains(e.target)) return;
            if (recienArrastrado || sinClic) { sinClic = false; e.stopPropagation(); e.preventDefault(); return; }
            if (estado === 'enojado') { e.stopPropagation(); return; }
            if (tranquilo) return;
            var t0 = Date.now();
            clics = clics.filter(function (t) { return t0 - t < VENTANA; });
            clics.push(t0);
            if (clics.length >= CLICS && t0 - enojoAntes > CALMA) { e.stopPropagation(); enojarse(); }
        }, true);

        // ───── Algo falló: cara de preocupado ─────
        var preocupadoAntes = 0;
        function preocuparse() {
            if (Date.now() - preocupadoAntes < 15000 || estado === 'enojado' || arrastre) return;
            preocupadoAntes = Date.now(); ultima = Date.now();
            poner('preocupado', 4000);
            if (!tranquilo) decir(frase('preocupado'), 3800);
        }
        // solo se mira si la petición falló o si una que GUARDA algo respondió que no; no se lee nada más
        var GUARDA = /^(guardar|actualizar|agregar|eliminar|anular|enviar|marcar|recibir|subir|centralizar|descentralizar|resolver|crear|corregir|completar)/i;
        if (window.jQuery) {
            window.jQuery(document)
                .on('ajaxError.vergarinVida', function (e, xhr, opciones) {
                    if (xhr.statusText === 'abort' || !xhr.status || /asistente\//.test(String(opciones.url))) return;
                    preocuparse();
                })
                .on('ajaxSuccess.vergarinVida', function (e, xhr, opciones) {
                    var url = String(opciones.url).split('?')[0].replace(/\/+$/, '');
                    if (!GUARDA.test(url.slice(url.lastIndexOf('/') + 1)) || /asistente\//.test(url)) return;
                    var r = xhr.responseJSON;
                    if (!r) { try { r = JSON.parse(xhr.responseText); } catch (err) { return; } }
                    if (r && (r.success === false || r.ok === false || r.status === 'error')) preocuparse();
                });
        }

        // ───── Cariñitos: pasarle el mouse de un lado a otro ─────
        var vaiven = [], xAntes = null, sentido = 0, mimoAntes = 0;
        yo.addEventListener('mousemove', function (e) {
            if (e.buttons || arrastre) return;
            if (xAntes !== null && Math.abs(e.clientX - xAntes) > 2) {
                var s = e.clientX > xAntes ? 1 : -1, t = Date.now();
                if (sentido && s !== sentido) vaiven.push(t);
                sentido = s;
                vaiven = vaiven.filter(function (v) { return t - v < 1500; });
                if (vaiven.length >= 4 && t - mimoAntes > 8000 && (!ocupado() || estado === 'sorpresa')) {
                    mimoAntes = t; vaiven = [];
                    poner('mimado', 2500); decir(frase('mimo'));
                }
            }
            xAntes = e.clientX;
        });

        // ───── De vez en cuando: estornudo o bailecito ─────
        function mas() { return Date.now() + 600000 + Math.random() * 900000; } // entre 10 y 25 minutos
        var travesura = mas();
        setInterval(function () {
            if (Date.now() < travesura) return;
            travesura = mas();
            if (tranquilo || document.hidden || abierto() || estado || Date.now() - ultima > ABURRE) return;
            if (Math.random() < 0.5) { poner('estornudo', 900); decir(frase('achis')); }
            else { poner('baile', 3200); decir(frase('baile')); }
        }, 5000);

        // ───── Saludo según la hora y el día (cada uno, una vez al día) ─────
        function especial() {
            var d = ahora(), h = d.getHours();
            if (d.getMonth() === 11 && d.getDate() >= 23 && d.getDate() <= 25) return ['navidad', '¡Feliz Navidad! 🎄'];
            if (d.getMonth() === 8 && d.getDate() >= 17 && d.getDate() <= 19) return ['18', '¡Felices Fiestas Patrias! 🇨🇱'];
            if (h < 9) return ['manana', 'Todavía tengo sueño 🥱'];
            if (h === 13) return ['almuerzo', '¿Ya almorzaste? 🍽️'];
            if (h >= 19) return ['tarde', '¿Todavía por aquí? No te quedes muy tarde 🌙'];
            if (d.getDay() === 5) return ['viernes', '¡Es viernes! 🎉'];
            return null;
        }
        setTimeout(function () {
            if (tranquilo || abierto() || document.hidden) return;
            var dia = ahora().toDateString() + ' ' + (leer('vergarin.quien') || ''), hecho;
            try { hecho = JSON.parse(leer('vergarin.saludo') || '{}'); } catch (e) { hecho = {}; }
            if (hecho.dia !== dia) hecho = { dia: dia };
            var s = especial(), texto = '';
            if (!hecho.hola) { // lo primero del día: por el nombre
                var h = ahora().getHours(), nombre = leer('vergarin.nombre');
                texto = (h < 12 ? 'Buenos días' : h < 20 ? 'Buenas tardes' : 'Buenas noches') + (nombre ? ', ' + nombre : '') + ' 👋';
                hecho.hola = 1;
            }
            if (s && !hecho[s[0]]) { texto += (texto ? ' ' : '') + s[1]; hecho[s[0]] = 1; }
            if (!texto) return;
            guardar('vergarin.saludo', JSON.stringify(hecho));
            decir(texto, 4500);
        }, 4000);

        // ───── Ofrecer ayuda (una vez por pantalla) ─────
        setTimeout(function () {
            var k = 'vergarin.mano.' + location.pathname;
            try {
                if (tranquilo || document.hidden || abierto() || ocupado() || Date.now() - ultima > ABURRE) return;
                if (!o.ayuda || !o.ayuda() || sessionStorage.getItem(k)) return;
                sessionStorage.setItem(k, '1');
            } catch (e) { return; }
            decir(frase('mano'), 6000);
        }, OFRECE);

        // ───── Botones en la cabecera del chat ─────
        var cabeza = raiz.querySelector('.pb-head'), primerX = cabeza && cabeza.querySelector('.pb-x');
        if (primerX) {
            var bLentes = document.createElement('button'), bCalma = document.createElement('button');
            bLentes.type = bCalma.type = 'button';
            bLentes.className = 'pb-x vv-btn primero'; bCalma.className = 'pb-x vv-btn';
            bLentes.textContent = '👓'; bCalma.textContent = '😌';
            bLentes.title = 'Cambiar de lentes';
            var pintarCalma = function () {
                bCalma.classList.toggle('on', tranquilo);
                bCalma.setAttribute('aria-pressed', tranquilo ? 'true' : 'false');
                bCalma.title = tranquilo ? 'Modo tranquilo activado (sin travesuras)' : 'Activar modo tranquilo (sin travesuras)';
            };
            bLentes.addEventListener('click', function () {
                var orden = ['opticos', 'sol', 'no'], sigue = orden[(orden.indexOf(lentes()) + 1) % orden.length];
                guardar(LENTES, sigue);
                window.vergarinVestir(raiz);
                decir(sigue === 'sol' ? '¡Qué facha! 😎' : sigue === 'no' ? 'A ojo pelado 👀' : 'Ahora sí veo 🤓');
            });
            bCalma.addEventListener('click', function () {
                tranquilo = !tranquilo;
                guardar(TRANQUILO, tranquilo ? '1' : '0');
                poner(''); pintarCalma(); ultima = Date.now();
                decir(tranquilo ? 'Modo tranquilo: me porto bien 😇' : '¡Volvieron las travesuras! 😏');
            });
            pintarCalma();
            // 🎮 abre una fila con la comida y las pesas, bajo la cabecera
            var bJuego = document.createElement('button'), menu = document.createElement('div');
            bJuego.type = 'button'; bJuego.className = 'pb-x vv-btn'; bJuego.textContent = '🎮';
            bJuego.title = 'Jugar, darle de comer o entrenarlo';
            bJuego.setAttribute('aria-expanded', 'false');
            menu.className = 'vv-menu';
            var MENU = [['juego', '📦', 'Bodeguero'], ['manejar', '🛻', 'Repartidor'], ['siesta', '😴', 'Siesta'], ['completo', '🌭', 'Completo'], ['sopaipilla', '🥯', 'Sopaipilla'], ['empanada', '🥟', 'Empanada'], ['cafe', '☕', 'Cafecito'], ['pesas', '🏋️', 'Entrenar']];
            MENU.forEach(function (m) {
                var b = document.createElement('button');
                b.type = 'button'; b.textContent = m[1] + ' ' + m[2];
                b.addEventListener('click', function () {
                    if (m[0] === 'juego') jugar();
                    else if (m[0] === 'manejar') manejar();
                    else if (m[0] === 'siesta') siesta();
                    else if (m[0] === 'pesas') entrenar();
                    else comer(m[0], m[1]);
                });
                menu.appendChild(b);
            });
            bJuego.addEventListener('click', function () {
                var si = menu.classList.toggle('on');
                bJuego.classList.toggle('on', si);
                bJuego.setAttribute('aria-expanded', si ? 'true' : 'false');
            });
            cabeza.parentNode.insertBefore(menu, cabeza.nextSibling);
            cabeza.insertBefore(bLentes, primerX);
            cabeza.insertBefore(bCalma, primerX);
            cabeza.insertBefore(bJuego, primerX);
        }

        // ───── Mini juegos: se cargan recién cuando los piden ─────
        function cargar(archivo, listo, despues) {
            if (window[listo]) { despues(); return; }
            var s = document.createElement('script');
            s.src = PROPIO.replace(/VergarinVida\.js.*$/, archivo);
            s.onload = function () { if (window[listo]) despues(); else decir('No pude abrir el juego 😕'); };
            s.onerror = function () { s.remove(); decir('No pude abrir el juego 😕'); };
            document.head.appendChild(s);
        }
        function antesDeJugar() {
            if (o.cerrar) o.cerrar();
            callar(); poner(''); ultima = Date.now();
        }
        function jugar() {
            antesDeJugar();
            cargar('VergarinJuego.js?v=1', 'vergarinJuego', function () {
                var ropa = window.vergarinRopa();
                window.vergarinJuego({ dibujo: dibujo, extras: EXTRAS, ropa: ropa.lentes + ropa.gorro });
            });
        }
        function manejar() {
            antesDeJugar();
            cargar('VergarinFiesta.js?v=5', 'vergarinCamionetaSvg', function () { // la camioneta es la de la celebración
                cargar('VergarinCamioneta.js?v=1', 'vergarinRepartidor', function () { window.vergarinRepartidor(); });
            });
        }

        // ───── Comida y ejercicio (todo queda en este navegador) ─────
        var PANZA = 'vergarin.panza', comidas = [], entrenos = [], cuenta = [];
        function panza() {
            var p;
            try { p = JSON.parse(leer(PANZA) || '{}') || {}; } catch (e) { p = {}; }
            p.guata = p.guata || 0;
            var hoy = ahora().toDateString();
            if (p.dia && p.dia !== hoy) p.guata = Math.max(0, p.guata - 1); // de un día para otro baja un poco solo
            p.dia = hoy;
            return p;
        }
        function guardarPanza(p) { guardar(PANZA, JSON.stringify(p)); verGuata(p.guata); }
        function verGuata(g) { yo.querySelector('svg').style.transform = g ? 'scaleX(' + (1 + g * 0.09) + ')' : ''; }
        function noPuede() { return ['enojado', 'mareado', 'vomita', 'come', 'pesas', 'rendido', 'vuela'].indexOf(estado) !== -1 || !!arrastre; }
        function recientes(lista, rato) { var t = Date.now(); lista.push(t); return lista.filter(function (x) { return t - x < rato; }); }

        function comer(cual, emoji) {
            if (noPuede()) return;
            ultima = Date.now(); callar();
            var p = panza();
            p.comio = p.dia;
            if (cual !== 'cafe') p.guata = Math.min(4, p.guata + 1);
            guardarPanza(p);
            comidas = recientes(comidas, 60000);
            yo.querySelector('.vv-comida').textContent = emoji;
            poner('come', 2000, function () {
                if (comidas.length >= 4) { // se pasó
                    comidas = [];
                    if (tranquilo) { poner(''); decir(frase('empacho')); return; }
                    poner('vomita', 2000, function () { poner(''); decir(frase('empacho')); });
                    decir(frase('vomita'), 1800);
                    return;
                }
                if (cual === 'cafe') { poner('acelerado', 5000); decir(frase('cafe'), 4500); }
                else { poner('mimado', 1500); decir(frase(cual)); }
            });
        }
        function entrenar() {
            if (noPuede()) return;
            ultima = Date.now();
            entrenos = recientes(entrenos, 120000);
            cuenta.forEach(clearTimeout);
            var mucho = entrenos.length >= 3;
            var p = panza();
            p.guata = Math.max(0, p.guata - 1);
            guardarPanza(p);
            poner('pesas', 4800, function () {
                if (mucho) { entrenos = []; poner('rendido', 4000); decir(frase('rendido'), 3800); }
                else { poner(''); decir(frase('listo')); }
            });
            cuenta = ['Uno… 💪', 'Dos… 😤', 'Tres… 🥵', mucho ? '¡No… puedo… más!' : '¡Y cuatro!'].map(function (texto, i) {
                return setTimeout(function () { if (estado === 'pesas') decir(texto, 1100); }, i * 1200);
            });
        }
        verGuata(panza().guata);

        // si en el día nadie le dio nada, avisa una sola vez (desde el mediodía)
        function hambre() {
            var p = panza();
            if (ahora().getHours() < 12 || p.comio === p.dia || p.pidio === p.dia) return;
            if (tranquilo || document.hidden || abierto() || ocupado() || globo) return;
            p.pidio = p.dia;
            guardarPanza(p);
            decir('Oye loquito, hace hambre 🥺', 5000);
        }
        setTimeout(hambre, 12000);
        setInterval(hambre, 60000);

        // ───── Despedida al salir ─────
        var chao = null;
        function quitarChao() { if (chao) { chao.remove(); chao = null; } }
        // en burbujeo: si la pantalla ya frenó el clic (p. ej. para confirmar), no se mete
        document.addEventListener('click', function (e) {
            var a = e.target.closest ? e.target.closest('a[href*="CerrarSesion"]') : null;
            if (!a || chao || tranquilo || e.defaultPrevented || e.button || e.ctrlKey || e.shiftKey || e.metaKey) return;
            e.preventDefault();
            var d = ahora(), nombre = leer('vergarin.nombre'), finde = d.getDay() === 0 || d.getDay() === 6 || (d.getDay() === 5 && d.getHours() >= 12);
            chao = document.createElement('div');
            chao.className = 'vv-chao';
            chao.innerHTML = '<div><svg viewBox="0 0 100 100">' + dibujo + window.vergarinRopa().lentes + window.vergarinRopa().gorro + '</svg><b></b></div>';
            chao.querySelector('b').textContent = '¡Chao' + (nombre ? ', ' + nombre : '') + '! ' + (finde ? '¡Buen finde! 🎉' : d.getHours() >= 19 ? '¡Que descanses! 🌙' : '¡Nos vemos! 👋');
            var ir = function () { location.href = a.href; };
            chao.addEventListener('click', ir);
            document.body.appendChild(chao);
            setTimeout(ir, 1300); // la sesión se cierra igual, con o sin saludo
        });
        window.addEventListener('pageshow', function (e) { if (e.persisted) quitarChao(); }); // si vuelven con "atrás"

        // ───── Volver donde lo dejaron ─────
        try {
            var p = JSON.parse(localStorage.getItem(POS) || 'null');
            if (p) ubicar(p.x, p.y);
        } catch (e) {}
        window.addEventListener('resize', function () {
            if (!movido) return;
            var r = yo.getBoundingClientRect();
            ubicar(r.left, r.top);
        });
        // al abrir o agrandar el chat, o aparecer un globo, se vuelve a acomodar
        if (window.ResizeObserver) {
            var vigia = new ResizeObserver(acomodar);
            var mirados = [];
            var vigilar = function () {
                (o.flotantes ? o.flotantes() : []).forEach(function (f) {
                    if (f && mirados.indexOf(f) === -1) { mirados.push(f); vigia.observe(f); }
                });
            };
            vigilar();
            new MutationObserver(vigilar).observe(raiz, { childList: true });
        }
    };
})();

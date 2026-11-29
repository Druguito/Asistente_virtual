/* Guion de práctica de Giorgito — Crear Factura de Compra. Datos 100% inventados.
 * Sigue el mismo ejemplo del guion del Parte (parte 999500, total 59.381).
 * Solo define el guion: lo ejecuta VergarinPractica.js (que debe cargarse justo después).
 */
(function ($) {
    'use strict';
    if (!$) return;

    function dos(n) { return ('0' + n).slice(-2); }
    var d = new Date();
    var HOY_ISO = d.getFullYear() + '-' + dos(d.getMonth() + 1) + '-' + dos(d.getDate());
    var HOY = HOY_ISO.replace(/-/g, '');
    var PARTE = { mve_foliofisico: '999500', mve_numerodoc: '999500', cta_razonsocial: 'LIBRERÍA DE PRÁCTICA LTDA.',
                  mve_codpersona: '11111111-1', mve_direccion: 'Calle Ejemplo 123', feccreacion: HOY, mve_total: 59381 };
    function producto(codigo, nombre, cant, precio) {
        return { mvd_codprod: codigo, nombre_producto: nombre, cantidad_disponible: cant, mvd_cant: cant, mvd_precio: precio,
                 mvd_porcdrlinea1: 0, codigos_barras: '', codigo_externo: '' };
    }

    function respuestaFalsa(url) {
        if (/i18n\/es-ES\.json/.test(url)) {
            return { emptyTable: 'Sin datos', zeroRecords: 'Sin resultados', search: 'Buscar:', lengthMenu: 'Mostrar _MENU_',
                     info: '_START_ a _END_ de _TOTAL_', infoEmpty: '0 registros', paginate: { previous: 'Anterior', next: 'Siguiente' } };
        }
        if (/obtener_info_proveedor/.test(url)) return { success: true, data: PARTE };
        if (/obtenerDetallePorFolio/.test(url)) {
            return { success: true, productos: [
                producto('PRAC-001', 'CUADERNO DE PRÁCTICA 100 HOJAS', 8, 1200),
                producto('PRAC-002', 'LÁPICES DE COLORES DE PRÁCTICA 12 UN', 6, 1850),
                producto('PRAC-003', 'PEGAMENTO EN BARRA DE PRÁCTICA 40 G', 20, 900),
                producto('PRAC-004', 'TIJERA ESCOLAR DE PRÁCTICA', 12, 700),
                producto('PRAC-005', 'SACAPUNTAS DE PRÁCTICA DOBLE', 5, 500),
                producto('05036287', 'DIFERENCIA DE PRECIO OC', 1, 300)
            ] };
        }
        if (/PagoCondicionController/.test(url)) return { success: true, data: [{ codigo: '30', descripcion: '30 DÍAS (práctica)', dias_vencimiento: 30 }] };
        if (/obtener_tipo_pago/.test(url)) return { success: true, tipo_pago: '30' };
        if (/obtener_correlativo/.test(url)) return { success: true, correlativo: '125', periodo: HOY.slice(0, 6) };
        if (/guardar_factura/.test(url)) return { success: true, numero_documento: '999600' };
        if (/centralizar_factura/.test(url)) return { success: true, message: 'PRÁCTICA: no se centralizó nada', numero_centralizacion: '000' };
        if (/agregarFacturaASobre/.test(url)) return { success: true, sobre: { codigo_sobre: 'PRÁCTICA-01' } };
        return { success: false, message: 'Modo práctica', data: [] };
    }

    // la pantalla se recarga al elegir sala: en la práctica se deja una elegida antes de que arranque
    function preparar() {
        var sala = $('.empresa-btn').first().data('empresa');
        try { if (sala) sessionStorage.setItem('empresaSeleccionada', sala); } catch (e) {}
    }

    function filas() { return $('#detalleProductosOrigen tr.producto-row').length; }
    function aviso(texto) { return $('.swal2-popup:visible .swal2-title').text().indexOf(texto) !== -1; }
    function apretar(selector) { var b = document.querySelector(selector); if (b) b.click(); }

    // hacer: lo que Giorgito ejecuta al entrar al paso. listo: cuándo se puede seguir.
    var PASOS = [
        { t: '¡Practiquemos la factura!', x: 'Haré la factura del <b>parte de práctica 999500</b>: la compra de útiles escolares (cuadernos, lápices, pegamento, tijeras y sacapuntas) por <b>$59.381</b>. Son datos inventados y nada se guarda.' },
        { sel: '.empresa-btn.active', t: 'La sala', x: 'Primero se elige la sala. Al hacerlo la pantalla <b>se recarga</b> y se habilita el buscador. Aquí ya dejé elegida una de las tuyas.',
          listo: function () { return $('.empresa-btn.active').length > 0; } },
        { sel: '.input-group:has(#buscarFolio)', t: 'El folio del parte', x: 'Se escribe el folio del <b>Parte de Entrada</b>, no el de la factura. Si vienes desde "crear la factura" al guardar un parte, ya llega puesto.',
          hacer: function () { $('#buscarFolio').val(PARTE.mve_foliofisico); } },
        { sel: '#modalTraspaso .modal-content', t: 'Se abre la factura', x: 'Presioné <b>Buscar</b>. Arriba van los datos de la factura, al medio los productos y abajo los totales.',
          hacer: function () { $('#btnBuscarFolio').trigger('click'); },
          listo: function () { return $('#modalTraspaso').hasClass('show') && filas() === 6; } },
        { sel: '#tablaProductosOrigen', t: 'Los productos vienen del parte', x: 'Cantidades y precios son los del parte (incluida la línea de diferencia de precio) y <b>aquí no se editan</b>. Si hay que ajustar algo, se hace en el <b>parte</b>, <b>antes</b> de guardar: con la factura creada ya no se puede.' },
        { sel: '#folioFisicoFactura', t: 'Folio físico', x: 'El número impreso en la <b>factura del proveedor</b>. Es obligatorio.',
          hacer: function () { $('#folioFisicoFactura').val('123456'); } },
        { sel: '#fechaFactura', t: 'Fecha de la factura', x: 'Va la fecha que trae la factura. Al cambiarla se calcula el correlativo.',
          hacer: function () { $('#fechaFactura').val(HOY_ISO).trigger('change'); },
          listo: function () { return !!$('#correlativoNumero').val(); } },
        { sel: '.input-group:has(#correlativoNumero)', t: 'Correlativo y período', x: 'Se llenan solos con la fecha. Si quedan vacíos (por ejemplo, no cambiaste la fecha porque ya era la de hoy), escribe el período <b>AAAAMM</b> y presiona el botón de recalcular.' },
        { sel: '#tipoPagoOC', t: 'Tipo de pago', x: 'Viene de la orden de compra. Si el código no se reconoce, aparece <b>Cambiar</b> para elegirlo; sin un tipo válido no se guarda.',
          listo: function () { return /práctica/.test($('#tipoPagoOC').val()); } },
        { sel: '#wrapperComentario', t: 'Comentario (opcional)', x: 'Con <b>Agregar comentario</b> puedes dejar una nota en la factura.',
          hacer: function () {
              if (!$('#wrapperComentario').is(':visible')) $('#btnAgregarComentario').trigger('click');
              $('#comentarioFactura').val('Práctica: de cuadernos llegaron 7 de los 8 facturados');
          } },
        { sel: '.total-card', t: 'Revisar totales', x: '<b>Afecto $49.900, IVA $9.481, Total $59.381</b> calzan con la factura en papel, porque la factura es <b>la foto del parte</b>. Los ajustes para que calce se hacen <b>en el parte</b>.' },
        { sel: '#btnGuardarFactura', t: 'Guardar', x: 'Todo revisado. En el siguiente paso presiono <b>Guardar Factura de Compra</b>.' },
        { sel: '.swal2-popup', t: '¡Factura guardada! 🎉', x: 'Puedes <b>Centralizar</b>, crear otra, ver las facturas o cerrar. Pero antes, un detalle importante.',
          hacer: function () { $('#btnGuardarFactura').trigger('click'); },
          listo: function () { return $('#btnCentralizar:visible').length > 0; },
          fiesta: '¡Factura lista! 🧾' },
        { sel: '.swal2-popup', t: '✍️ Anótalo en el documento físico', x: 'En la <b>factura en papel</b> escribe el <b>correlativo 125</b> y el <b>período ' + HOY.slice(0, 6) + '</b>, los que quedaron al guardar (junto al <b>PE 999500</b> del parte). Después sigo con <b>Centralizar</b>.' },
        { sel: '.swal2-popup', t: 'Centralizada', x: 'La centralización entrega un número. Al aceptar, el sistema ofrece subir el archivo.',
          hacer: function () { apretar('#btnCentralizar'); },
          listo: function () { return aviso('Centralizada'); } },
        { sel: '.swal2-popup', t: 'Subir la factura', x: 'Se adjunta el <b>PDF o la imagen</b> de la factura (máximo 10 MB). Es opcional; en la práctica elijo <b>No, después</b>.',
          hacer: function () { apretar('.swal2-confirm'); },
          listo: function () { return aviso('Subir'); } },
        { sel: '.swal2-popup', t: 'Agregar al sobre', x: 'El <b>sobre</b> junta las facturas que se envían a Compras. Respondo que <b>sí</b> en el siguiente paso.',
          hacer: function () { apretar('.swal2-cancel'); },
          listo: function () { return aviso('Agregar al sobre'); } },
        { sel: '.swal2-popup', t: 'En el sobre', x: 'La factura queda en el sobre abierto. Cada sobre se cierra al llegar a <b>20 facturas</b>.',
          hacer: function () { apretar('.swal2-confirm'); },
          listo: function () { return aviso('Agregada'); } },
        { sel: '.swal2-popup', t: '¿Y ahora?', x: 'Si llegó menos de lo facturado, como los cuadernos del ejemplo, lo que sigue es la <b>Solicitud de Nota de Crédito (SNC)</b>. Era práctica: no se guardó nada.',
          hacer: function () { apretar('.swal2-confirm'); },
          listo: function () { return $('#btnCrearSncPost:visible').length > 0; } }
    ];

    window.VergarinGuion = {
        falsa: respuestaFalsa,
        preparar: preparar,
        pasos: PASOS,
        sigue: { texto: '🕹️ Seguir con la SNC', ruta: 'Solicitud_NC_Controler/crear_solicitud_nota_credito',
                 puede: function () { return window.VERGARIN_VE_SNC === true; } },
        sinSalas: 'No tienes salas habilitadas para crear facturas, así que no puedo hacer la práctica en esta pantalla.'
    };
})(window.jQuery);

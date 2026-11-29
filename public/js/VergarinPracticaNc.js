/* Guion de práctica de Giorgito — Crear Nota de Crédito. Datos 100% inventados.
 * Cierra el ejemplo: NC de la librería por el cuaderno que faltó (solicitud 999700).
 * Solo define el guion: lo ejecuta VergarinPractica.js (que debe cargarse justo después).
 */
(function ($) {
    'use strict';
    if (!$) return;

    function dos(n) { return ('0' + n).slice(-2); }
    var d = new Date();
    var HOY_ISO = d.getFullYear() + '-' + dos(d.getMonth() + 1) + '-' + dos(d.getDate());
    var HOY = HOY_ISO.replace(/-/g, '');
    var SNC = { mve_foliofisico: '999700', mve_numerodoc: '999700', cta_razonsocial: 'LIBRERÍA DE PRÁCTICA LTDA.',
                mve_codpersona: '11111111-1', mve_direccion: 'Calle Ejemplo 123', feccreacion: HOY, mve_total: 1428,
                mve_glosadoc: 'OT: OT-12345 - Transporte: TRANSPORTE DE PRÁCTICA - Falta 1 cuaderno: facturados 8, llegaron 7' };

    function respuestaFalsa(url) {
        if (/i18n\/es-ES\.json/.test(url)) {
            return { emptyTable: 'Sin datos', zeroRecords: 'Sin resultados', search: 'Buscar:', lengthMenu: 'Mostrar _MENU_',
                     info: '_START_ a _END_ de _TOTAL_', infoEmpty: '0 registros', paginate: { previous: 'Anterior', next: 'Siguiente' } };
        }
        if (/obtener_info_proveedor/.test(url)) return { success: true, data: SNC };
        if (/obtenerDetallePorFolio/.test(url)) {
            return { success: true, productos: [{ mvd_codprod: 'PRAC-001', nombre_producto: 'CUADERNO DE PRÁCTICA 100 HOJAS', cantidad_disponible: 1,
                                                  mvd_cant: 1, mvd_precio: 1200, mvd_porcdrlinea1: 0, codigos_barras: '', codigo_externo: '' }] };
        }
        if (/PagoCondicionController/.test(url)) return { success: true, data: [{ codigo: '30', descripcion: '30 DÍAS (práctica)', dias_vencimiento: 30 }] };
        if (/obtener_tipo_pago/.test(url)) return { success: true, tipo_pago: '30' };
        if (/obtener_correlativo/.test(url)) return { success: true, correlativo: '42', periodo: HOY.slice(0, 6) };
        if (/guardar_factura/.test(url)) return { success: true, numero_documento: '999800' };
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
        { t: '¡Practiquemos la nota de crédito!', x: 'La librería mandó la <b>nota de crédito</b> por el cuaderno que faltó. La registramos desde la <b>solicitud 999700</b>. Son datos inventados y nada se guarda.' },
        { sel: '.empresa-btn.active', t: 'La sala', x: 'Primero se elige la sala. Al hacerlo la pantalla <b>se recarga</b> y se habilita el buscador. Aquí ya dejé elegida una de las tuyas.',
          listo: function () { return $('.empresa-btn.active').length > 0; } },
        { sel: '.input-group:has(#buscarFolio)', t: 'El folio de la solicitud', x: 'Se escribe el folio de la <b>Solicitud de NC</b>, no el de la factura. Si vienes desde "Crear NC" al guardar la solicitud, ya llega puesto.',
          hacer: function () { $('#buscarFolio').val(SNC.mve_foliofisico); } },
        { sel: '#modalTraspaso .modal-content', t: 'Se abre la nota de crédito', x: 'Presioné <b>Buscar</b>. Arriba van los datos de la nota, al medio lo que se reclamó y abajo los totales.',
          hacer: function () { $('#btnBuscarFolio').trigger('click'); },
          listo: function () { return $('#modalTraspaso').hasClass('show') && filas() === 1 && !!$('#otNumeroNC').val(); } },
        { sel: '#tablaProductosOrigen', t: 'Viene de la solicitud', x: 'El producto, la cantidad y el precio son los de la solicitud y <b>aquí no se editan</b>. Si no calza con la nota del proveedor, corrige la solicitud <b>antes</b> de guardar.' },
        { sel: '#folioFisicoFactura', t: 'Folio físico', x: 'El número impreso en la <b>nota de crédito del proveedor</b>. Es obligatorio.',
          hacer: function () { $('#folioFisicoFactura').val('555'); } },
        { sel: '#fechaFactura', t: 'Fecha de la nota', x: 'Va la fecha que trae la nota de crédito. Al cambiarla se calcula el correlativo.',
          hacer: function () { $('#fechaFactura').val(HOY_ISO).trigger('change'); },
          listo: function () { return !!$('#correlativoNumero').val(); } },
        { sel: '.input-group:has(#correlativoNumero)', t: 'Correlativo y período', x: 'Si quedan vacíos (por ejemplo, la fecha ya era la de hoy), escribe el período <b>AAAAMM</b> y presiona el botón de recalcular.' },
        { sel: '#tipoPagoOC', t: 'Forma de pago', x: 'Se hereda de la <b>factura</b> que se está acreditando. Solo se muestra.',
          listo: function () { return /práctica/.test($('#tipoPagoOC').val()); } },
        { sel: '#otNumeroNC', t: 'OT y transporte', x: 'El <b>N° de OT</b> y el <b>transporte</b> llegan puestos desde la solicitud. Se pueden corregir y son obligatorios.' },
        { sel: '#comentarioFactura', t: 'Comentario', x: 'También viene de la solicitud. Es opcional.' },
        { sel: '.total-card', t: 'Revisar totales', x: '<b>Afecto $1.200, IVA $228, Total $1.428</b> deben calzar con la nota de crédito del proveedor.' },
        { sel: '#btnGuardarFactura', t: 'Guardar', x: 'Todo revisado. En el siguiente paso presiono <b>Guardar Nota de Crédito</b>.' },
        { sel: '.swal2-popup', t: '¡Nota de crédito guardada! 🎉', x: 'Puedes <b>Centralizar</b>, crear otra, ver las notas o cerrar. Sigo con <b>Centralizar</b>.',
          hacer: function () { $('#btnGuardarFactura').trigger('click'); },
          listo: function () { return $('#btnCentralizar:visible').length > 0; },
          fiesta: '¡Nota de crédito lista!' },
        { sel: '.swal2-popup', t: 'Centralizada', x: 'La centralización entrega un número. Al aceptar, el sistema ofrece subir el archivo.',
          hacer: function () { apretar('#btnCentralizar'); },
          listo: function () { return aviso('Centralizada'); } },
        { sel: '.swal2-popup', t: 'Subir la nota', x: 'Se adjunta el <b>PDF o la imagen</b> (máximo 10 MB). Es opcional; en la práctica elijo <b>No, después</b>.',
          hacer: function () { apretar('.swal2-confirm'); },
          listo: function () { return aviso('Subir'); } },
        { sel: '.swal2-popup', t: 'Agregar al sobre', x: 'El <b>sobre</b> junta los documentos que se envían a Compras. Respondo que <b>sí</b> en el siguiente paso.',
          hacer: function () { apretar('.swal2-cancel'); },
          listo: function () { return aviso('Agregar al sobre'); } },
        { sel: '.swal2-popup', t: 'En el sobre', x: 'La nota queda en el sobre abierto. Cada sobre se cierra al llegar a <b>20 documentos</b>.',
          hacer: function () { apretar('.swal2-confirm'); },
          listo: function () { return aviso('Agregada'); } },
        { sel: '.swal2-popup', t: '¡Cadena completa! 🏁', x: '<b>Parte → Factura → Solicitud → Nota de Crédito</b>. Ya hiciste el recorrido entero. Era práctica: no se guardó nada.',
          hacer: function () { apretar('.swal2-confirm'); },
          listo: function () { return $('#btnCerrarPost:visible').length > 0; },
          fiesta: '¡Cadena completa! 🏁' }
    ];

    window.VergarinGuion = {
        falsa: respuestaFalsa,
        preparar: preparar,
        pasos: PASOS,
        sinSalas: 'No tienes salas habilitadas para crear notas de crédito, así que no puedo hacer la práctica en esta pantalla.'
    };
})(window.jQuery);

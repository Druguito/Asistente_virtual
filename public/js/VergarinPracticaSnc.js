/* Guion de práctica de Giorgito — Crear Solicitud de Nota de Crédito. Datos 100% inventados.
 * Sigue el mismo ejemplo: factura 123456 de la librería; se facturaron 8 cuadernos y llegaron 7.
 * Solo define el guion: lo ejecuta VergarinPractica.js (que debe cargarse justo después).
 */
(function ($) {
    'use strict';
    if (!$) return;

    var d = new Date();
    var HOY = '' + d.getFullYear() + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2);
    var FACTURA = { mve_foliofisico: '123456', mve_numerodoc: '999600', cta_razonsocial: 'LIBRERÍA DE PRÁCTICA LTDA.',
                    mve_codpersona: '11111111-1', mve_direccion: 'Calle Ejemplo 123', feccreacion: HOY, mve_total: 59381 };
    function producto(codigo, nombre, cant, precio) {
        return { mvd_codprod: codigo, nombre_producto: nombre, cantidad_disponible: cant, mvd_cant: cant, mvd_precio: precio,
                 codigos_barras: '', codigo_externo: '' };
    }

    function respuestaFalsa(url) {
        if (/i18n\/es-ES\.json/.test(url)) {
            return { emptyTable: 'Sin datos', zeroRecords: 'Sin resultados', search: 'Buscar:', lengthMenu: 'Mostrar _MENU_',
                     info: '_START_ a _END_ de _TOTAL_', infoEmpty: '0 registros', paginate: { previous: 'Anterior', next: 'Siguiente' } };
        }
        if (/getFacturasByEmpresa/.test(url)) return { data: [FACTURA] };
        if (/obtener_info_proveedor/.test(url)) return { success: true, data: FACTURA };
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
        if (/obtener_ultimo_folio/.test(url)) return { siguiente_folio: '999700' };
        if (/obtener_sucursales/.test(url)) return { success: true, sucursales: [{ cta_sucursal: '1', cta_razonsocial: 'BODEGA DE PRÁCTICA' }] };
        if (/guardar_solicitud_nc/.test(url)) return { success: true, folio_usado: '999700', message: 'PRÁCTICA: SNC guardada correctamente con el folio 999700 (no se guardó nada).' };
        return { success: false, message: 'Modo práctica', data: [], productos: [] };
    }

    function origen() { return $('#detalleProductosOrigen .producto-row').length; }
    function enDestino() { return $('#detalleProductosDestino tr').length; }
    function cuaderno() { return $('#detalleProductosOrigen .producto-row').filter(':contains(PRAC-001)'); }

    // hacer: lo que Giorgito ejecuta al entrar al paso. listo: cuándo se puede seguir.
    var PASOS = [
        { t: '¡Practiquemos la SNC!', x: 'La factura <b>123456</b> de la librería trae <b>8 cuadernos</b>, pero llegaron <b>7</b>. Vamos a pedir la nota de crédito por el que falta. Son datos inventados y nada se guarda.' },
        { sel: '.empresa-btn.active', t: 'Elegir la sala', x: 'Primero se elige la sala. Aquí tomé una de las tuyas.',
          hacer: function () { $('.empresa-btn').first().trigger('click'); },
          listo: function () { return $('#facDisponiblesBody .btn-crear-desde-oc').length > 0; } },
        { sel: '#ocCard', t: 'Las facturas disponibles', x: 'Aparecen las facturas sin solicitud. También se puede buscar por su folio abajo.' },
        { sel: '#modalTraspaso .modal-content', t: 'Se abre la solicitud', x: 'Presioné <b>Crear SNC</b>. A la izquierda está lo que trae la factura; a la derecha, <b>solo lo que se reclama</b>.',
          hacer: function () { $('#facDisponiblesBody .btn-crear-desde-oc').first().trigger('click'); },
          listo: function () { return $('#modalTraspaso').hasClass('show') && origen() === 6 && $('#sucursalDestino option').length > 1 && !!$('#folioDestino').val(); } },
        { sel: '#detalleProductosOrigen .producto-row:contains(PRAC-001)', t: 'Solo lo que falta', x: 'Viene puesta la cantidad completa de la factura (<b>8</b>). La cambio por la que se reclama: <b>1</b>. Los demás productos llegaron bien y no se tocan.',
          hacer: function () { cuaderno().find('.cantidad-edit').val('1').trigger('input'); } },
        { sel: '#detalleProductosDestino', t: 'Pasar a la solicitud', x: 'Con la <b>flecha</b> el cuaderno pasa a la derecha. Si te equivocas, la flecha roja lo devuelve.',
          hacer: function () { cuaderno().find('.btn-transferir-individual').trigger('click'); },
          listo: function () { return enDestino() === 1; } },
        { sel: '.total-card', t: 'Revisar totales', x: 'Es lo que se está reclamando: <b>afecto $1.200, IVA $228, total $1.428</b>.' },
        { sel: '#sucursalDestino', t: 'Fecha y sucursal', x: 'La <b>sucursal es obligatoria</b>. Revisa también la fecha.',
          hacer: function () { $('#sucursalDestino').val('1'); } },
        { sel: '#motivoSNC', t: 'Motivo', x: 'Es obligatorio: <b>Anulación</b>, <b>Corrige Texto</b> o <b>Corrige Monto</b>. Cuando <b>falta mercadería</b>, va <b>Corrige Monto</b>.',
          hacer: function () { $('#motivoSNC').val('CorrigeMonto'); } },
        { sel: '#comentario_SNC', t: 'Comentario', x: 'También es obligatorio: explica por qué se pide la nota de crédito.',
          hacer: function () { $('#comentario_SNC').val('Falta 1 cuaderno: facturados 8, llegaron 7'); } },
        { sel: '#ot_numero_SNC', t: 'Orden de transporte', x: 'El <b>número de OT</b> viene en los <b>documentos físicos que le llegan al jefe de sala</b>. Es obligatorio.',
          hacer: function () { $('#ot_numero_SNC').val('OT-12345'); } },
        { sel: '#ot_transporte_SNC', t: 'Transporte', x: 'El <b>nombre del transporte</b> viene en esos mismos documentos. También es obligatorio.',
          hacer: function () { $('#ot_transporte_SNC').val('TRANSPORTE DE PRÁCTICA'); } },
        { sel: '#btnGuardarSNC', t: 'Guardar', x: 'Todo revisado. En el siguiente paso presiono <b>Guardar Solicitud NC</b>.' },
        { sel: '.swal2-popup', t: '¡Solicitud creada! 🎉', x: 'Puedes <b>ver las SNC</b>, <b>crear otra</b> o, si tienes permiso, <b>crear la NC</b> cuando llegue la del proveedor. Era práctica: no se guardó nada.',
          hacer: function () { $('#btnGuardarSNC').trigger('click'); },
          listo: function () { return $('.swal2-popup .swal2-confirm:visible').length > 0; },
          fiesta: '¡Solicitud lista!' },
        { sel: '.swal2-popup', t: '✍️ Anótalo en la factura física', x: 'En la <b>factura en papel</b> escribe <b>SNC 999700</b>: “SNC” y el folio de la solicitud que muestra este aviso.' }
    ];

    window.VergarinGuion = {
        falsa: respuestaFalsa,
        pasos: PASOS,
        sigue: { texto: '🕹️ Seguir con la NC', ruta: 'NotaCreditoController/crear_factura_compra',
                 puede: function () { return window.puedeCrearNC === true; } },
        sinSalas: 'No tienes salas habilitadas para crear solicitudes, así que no puedo hacer la práctica en esta pantalla.'
    };
})(window.jQuery);

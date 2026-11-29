/* Guion de práctica de Giorgito — Abastecimiento Durban. Datos 100% inventados.
 * Cadena completa de una venta de Durban: orden de compra → factura de ingreso → auditoría → SNC.
 *
 * La vista deja en <template> la tabla y la ventana de auditoría REALES, dibujadas con datos inventados:
 *   #vp-listado: una fila por estado (0 sin OC · 1 con OC · 2 por auditar · 3 descuadrada)
 *   #vp-auditar: el formulario de auditoría
 */
(function ($) {
    'use strict';
    if (!$) return;

    function dos(n) { return ('0' + n).slice(-2); }
    var d = new Date();
    var HOY_ISO = d.getFullYear() + '-' + dos(d.getMonth() + 1) + '-' + dos(d.getDate());
    var estado = 0; // avanza cuando la práctica "guarda" algo

    function plantilla(id) { var t = document.getElementById(id); return t ? t.innerHTML : ''; }

    // la tabla con solo la fila del estado actual y sus contadores al día
    function listado() {
        var caja = $('<div>').html(plantilla('vp-listado'));
        caja.find('#tablaDatos tbody tr').each(function (i) { if (i !== estado) $(this).remove(); });
        var tags = ' ' + (caja.find('#tablaDatos tbody tr').attr('data-tags') || '') + ' ';
        caja.find('#kpis .kpi').each(function () {
            var f = $(this).attr('data-f');
            $(this).find('b').text(f === 'todo' || tags.indexOf(' ' + f + ' ') !== -1 ? 1 : 0);
        });
        return caja.html();
    }

    function respuestaFalsa(url) {
        if (/trazabilidad\/data$/i.test(url)) return listado();
        if (/dataPendientes|revPendientes/i.test(url)) return { pendientes: estado === 2 ? 1 : 0 };
        if (/trazabilidad\/fila/i.test(url)) return { ok: false }; // la pantalla vuelve a pedir la lista
        if (/genoc/i.test(url)) { estado = 1; return '700'; }
        if (/obtenerFacturaAbastecimiento/i.test(url)) {
            return { success: true,
                encabezado: { proveedor_razon: 'DURBAN (PRÁCTICA)', codpersona: '11111111-1', numerodoc: '999600', foliofisico: '500', fecha: HOY_ISO, tipo_pago: '99' },
                productos: [
                    { mvd_codprod: 'PRAC-001', nombre_producto: 'CUADERNO DE PRÁCTICA 100 HOJAS', mvd_cant: 8, mvd_precio: 1200, mvd_porcdrlinea1: 0, mvd_precioajustado: 1200 },
                    { mvd_codprod: 'PRAC-002', nombre_producto: 'LÁPICES DE COLORES DE PRÁCTICA 12 UN', mvd_cant: 6, mvd_precio: 1850, mvd_porcdrlinea1: 0, mvd_precioajustado: 1850 }
                ] };
        }
        if (/obtener_correlativo/i.test(url)) return { success: true, correlativo: '33' };
        if (/guardar_factura_abastecimiento/i.test(url)) { estado = 2; return { success: true, numero_documento: '999900', numero_centralizacion: '000' }; }
        if (/trazabilidad\/auditarDoc/i.test(url)) return plantilla('vp-auditar');
        if (/guardarAuditoria/i.test(url)) { estado = 3; return { status: 'success', message: 'PRÁCTICA: auditoría guardada (no se grabó nada)', id_enc: 1, sala: 'Camilo' }; }
        if (/sncPreview/i.test(url)) {
            return { ok: true, empresa: 'la sala (práctica)', lineas: [{ codigo: 'PRAC-001', descripcion: 'CUADERNO DE PRÁCTICA 100 HOJAS', cantidad: 1, precioConDescuento: 1200, subtotal: 1200 }],
                     subtotal: 1200, iva: 228, total: 1428, folio_snc: '999700' };
        }
        if (/sncGuardar/i.test(url)) return { ok: true, folio_snc: '999700', unidades: 1, total: 1428 };
        return { success: false, ok: false, results: [], data: [], message: 'Modo práctica' };
    }

    // las ventanas de aviso son de la propia pantalla (bootbox)
    function ventana() { return $('.bootbox.modal.show').last(); }
    function dice(texto) { return ventana().text().indexOf(texto) !== -1; }
    function aceptar() { ventana().find('.modal-footer button').last().trigger('click'); }
    function abierta(sel) { return $(sel).hasClass('show'); }

    var PASOS = [
        { sel: '.ab-toolbar', t: '¡Practiquemos Abastecimiento!', x: 'Seguiremos una venta de Durban de punta a punta: <b>orden de compra → factura de ingreso → auditoría → SNC</b>. Son datos inventados y nada se guarda.' },
        { sel: '.ab-controls', t: 'Buscar', x: 'Se elige la sala y el rango, y se presiona <b>Ver</b>.',
          hacer: function () { $('#btnVer').trigger('click'); },
          listo: function () { return $('#tablaDatos tbody .btn_crear').length > 0; } },
        { sel: '#tablaDatos tbody tr', t: 'La venta de Durban', x: 'Hay una nota de venta con su factura <b>500</b>, y todavía no tiene orden de compra.' },
        { sel: '#tablaDatos .btn_crear', t: 'Gen. O.C.', x: '<b>Ojo:</b> en la pantalla real este botón crea la orden <b>al primer clic</b>, sin preguntar. En el siguiente paso lo aprieto.' },
        { sel: '#tablaDatos tbody tr', t: 'Orden de compra creada', x: 'Quedó la <b>O.C. 700</b> y aparece <b>Gen. Fact. Abast.</b>',
          hacer: function () { $('#tablaDatos .btn_crear').trigger('click'); },
          listo: function () { return $('#tablaDatos .btn_abast').length > 0; } },
        { sel: '#modal_abastecimiento .modal-content', t: 'Factura de ingreso', x: 'Los datos y las líneas vienen de la factura de Durban.',
          hacer: function () { $('#tablaDatos .btn_abast').trigger('click'); },
          listo: function () { return abierta('#modal_abastecimiento') && $('#abasContenido').is(':visible') && $('#abasCorrelativo').val() === '33'; } },
        { sel: '#abasContenido .card:has(#abasFolioFisico)', t: 'Revisa los datos', x: '<b>Folio físico</b>, <b>fecha</b>, <b>correlativo y período</b> y <b>tipo de pago</b>. Vienen puestos: compáralos con el documento.' },
        { sel: '#abasProductosBody', t: 'Las líneas', x: 'Cantidad, precio y descuento se pueden corregir haciendo clic. Los totales de abajo se recalculan solos.' },
        { sel: '#btnGuardarAbastecimiento', t: 'Guardar', x: 'Todo revisado. En el siguiente paso presiono <b>Guardar</b>.' },
        { sel: '.bootbox.show .modal-content', t: 'Confirmación', x: 'Pide confirmar la sala, el folio y el total.',
          hacer: function () { $('#btnGuardarAbastecimiento').trigger('click'); },
          listo: function () { return dice('Guardar Factura de Abastecimiento'); } },
        { sel: '.bootbox.show .modal-content', t: 'Factura guardada y centralizada', x: 'Se guarda y se <b>centraliza</b> sola; muestra los números.',
          hacer: aceptar,
          listo: function () { return dice('Centralización'); },
          fiesta: '¡Factura lista! 🧾' },
        { sel: '#tablaDatos tbody tr', t: 'Falta auditar', x: 'La fila avanzó: ahora aparece <b>Auditar</b>, para cuando llega la mercadería.',
          hacer: aceptar,
          listo: function () { return !abierta('#modal_abastecimiento') && $('#tablaDatos .btn_per2:visible').length > 0; } },
        { sel: '#modal_auditar .modal-content', t: 'Auditar la recepción', x: 'Cada producto viene con lo facturado. Hay que dejar lo que <b>de verdad se recibió</b>.',
          hacer: function () { $('#tablaDatos a.btn_per2[onclick*="auditarDoc("]').filter(':visible')[0].click(); },
          listo: function () { return abierta('#modal_auditar') && $('#input_PRAC-001').length > 0; } },
        { sel: '#tablaProductosAuditar tr:first', t: 'Llegaron 7 cuadernos', x: 'Facturaron <b>8</b> y llegaron <b>7</b>: con el botón <b>−</b> bajo uno. Aquí sí va lo recibido, porque esto es la auditoría.',
          hacer: function () { $('#tablaProductosAuditar .btnMenos[data-codigo="PRAC-001"]').trigger('click'); },
          listo: function () { return $('#input_PRAC-001').val() === '7'; } },
        { sel: '#comentarioAuditar', t: 'Comentario', x: 'Es obligatorio, con al menos 5 caracteres.',
          hacer: function () { $('#comentarioAuditar').val('Faltó 1 cuaderno'); } },
        { sel: '#btnAuditar', t: 'Guardar auditoría', x: 'En el siguiente paso presiono <b>Guardar auditoría</b>.' },
        { sel: '.bootbox.show .modal-content', t: '¿Seguro?', x: 'Pide confirmación. Si hubieras puesto más de lo facturado, aquí lo avisaría como sobrante.',
          hacer: function () { $('#btnAuditar').trigger('click'); },
          listo: function () { return dice('Confirmar Auditoría'); } },
        { sel: '.bootbox.show .modal-content', t: 'Auditoría guardada', x: 'Como faltó mercadería, a continuación ofrece la <b>SNC</b>.',
          hacer: aceptar,
          listo: function () { return dice('PRÁCTICA: auditoría guardada'); } },
        { sel: '.bootbox.show .modal-content', t: 'La SNC se arma sola', x: 'Trae el faltante con el precio de la factura de compra: <b>1 cuaderno, $1.428</b> con IVA. Motivo: <b>Corrige monto</b>.',
          hacer: aceptar,
          listo: function () { return $('#sncOT:visible').length > 0; } },
        { sel: '.bootbox.show .modal-content', t: 'OT y transporte', x: 'Vienen en los <b>documentos físicos que le llegan al jefe de sala</b>. Son obligatorios, igual que el comentario. Si no es el momento, está <b>Más tarde</b>.',
          hacer: function () { $('#sncOT').val('OT-12345'); $('#sncTransporte').val('TRANSPORTE DE PRÁCTICA'); } },
        { sel: '.bootbox.show .modal-content', t: 'SNC generada 🎉', x: 'Queda creada con su folio.',
          hacer: aceptar,
          listo: function () { return dice('Se generó la SNC'); },
          fiesta: '¡Solicitud lista!' },
        { sel: '#tablaDatos tbody tr', t: 'Descuadrado', x: 'La fila queda como <b>DESCUADRADO</b> para que quien da el <b>visto bueno</b> revise si el error fue de sala o de bodega. Era práctica: no se guardó nada.',
          hacer: aceptar,
          listo: function () { return !ventana().length && $('#tablaDatos .btn_incompleto').length > 0; } }
    ];

    window.VergarinGuion = {
        falsa: respuestaFalsa,
        // la pantalla cierra su aviso de "preparando" apenas responde: necesita que alcance a abrirse
        demora: function (url) { return /sncPreview|sncGuardar/i.test(url) ? 900 : 250; },
        requiere: '#sala option',
        pasos: PASOS,
        sinSalas: 'No tienes salas habilitadas en Abastecimiento, así que no puedo hacer la práctica en esta pantalla.'
    };
})(window.jQuery);

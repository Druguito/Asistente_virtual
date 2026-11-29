/* Guion de práctica de Giorgito — Trazabilidad de Documentos. Datos 100% inventados.
 * Lista documentos, muestra la cadena OC → PE → FC → SNC → NC y abre detalles.
 */
(function ($) {
    'use strict';
    if (!$) return;

    var HOY = new Date().toISOString().slice(0, 10);
    var PROV = 'LIBRERÍA DE PRÁCTICA LTDA.';
    var CON_HIJOS = 'Tiene documentos posteriores';

    function nodo(tipo, folio, total, editable) {
        return { tipo: tipo, numerodoc: folio, folio: folio, proveedor: PROV, fecha: HOY, total: total, editable: !!editable,
                 razon_bloqueo: editable ? '' : CON_HIJOS };
    }
    function cadena() {
        var nc = nodo('NC', '555', 1428, true);
        var snc = $.extend(nodo('SNC', '999700', 1428), { ncs: [nc] });
        var fc = $.extend(nodo('FC', '123456', 59381), { sncs: [snc] });
        var pe = $.extend(nodo('PE', '999500', 59381), { fcs: [fc] });
        return { success: true, tipo_buscado: 'PE', ocs: [nodo('OC', '999001', 48909)], pes: [pe] };
    }
    function detalle(tipo) {
        var esNc = tipo === 'NC';
        var empresa = $('#inputEmpresa').val();
        return {
            success: true, tipo: tipo, bitacora: [],
            detalle: {
                numerodoc: esNc ? '555' : '999500', empresa: empresa, nombre_tipo: esNc ? 'Nota de Crédito' : 'Parte de Entrada',
                proveedor_razon: PROV, muestra_total: true, total: esNc ? '1.428' : '59.381',
                editable: esNc, razon_bloqueo: esNc ? '' : CON_HIJOS,
                enc: { folio: esNc ? '555' : '999500', fecha: HOY, comentario: 'Documento de práctica' },
                campos_enc_schema: [{ col: 'folio', label: 'Folio', ancho: '1' }, { col: 'fecha', label: 'Fecha', tipo: 'fecha', ancho: '1' }, { col: 'comentario', label: 'Comentario', tipo: 'textarea' }],
                editable_enc: esNc ? ['folio', 'fecha', 'comentario'] : [],
                campos_det_schema: [{ col: 'mvd_codprod', label: 'Código' }, { col: 'nombre_producto', label: 'Producto' }, { col: 'mvd_cant', label: 'Cantidad', tipo: 'numero' }, { col: 'mvd_precio', label: 'Precio', tipo: 'moneda' }],
                editable_det: esNc ? ['mvd_cant', 'mvd_precio'] : []
            },
            productos: [{ mvd_linea: 1, mvd_codprod: 'PRAC-001', nombre_producto: 'CUADERNO DE PRÁCTICA 100 HOJAS', mvd_cant: esNc ? 1 : 8, mvd_precio: 1200 }]
        };
    }

    function respuestaFalsa(url, datos) {
        if (/listarDocs/.test(url)) return { success: true, documentos: [{ folio: '999500', numerodoc: '999500', fecha: HOY, proveedor: PROV, total: 59381 }] };
        if (/DocTrazabilidadController\/buscar$/.test(url)) return cadena();
        if (/trazabilidad-docs\/detalle$/.test(url)) return detalle(new URLSearchParams(datos).get('tipo'));
        if (/PagoCondicionController/.test(url)) return { success: true, data: [] };
        return { success: false, message: 'Modo práctica' };
    }

    function abierta(sel) { return $(sel).hasClass('show'); }
    function tarjeta(tipo) { return document.querySelector('.doc-card[data-tipo="' + tipo + '"]'); }
    function cerrar() { var b = $('#modalDetalleDoc .modal-header [data-bs-dismiss="modal"]')[0]; if (b) b.click(); }

    var PASOS = [
        { sel: '.search-card', t: '¡Practiquemos Trazabilidad!', x: 'Buscaremos un parte y veremos toda su historia. Son datos inventados y nada se guarda.' },
        { sel: '.cselect[data-for="inputEmpresa"]', t: 'La empresa', x: 'Primero la sala. Aquí tomé una de las tuyas.',
          hacer: function () { var o = document.querySelector('.cselect[data-for="inputEmpresa"] .cselect-option'); if (o) o.click(); },
          listo: function () { return !!$('#inputEmpresa').val(); } },
        { sel: '.cselect[data-for="inputTipo"]', t: 'Qué documento', x: 'Flujo <b>Compra</b> y el tipo de documento. Dejo <b>Parte de Entrada</b>.',
          hacer: function () {
              if (!$('#inputTipo option[value="PE"]').length) $('#inputTipo').append($('<option>').val('PE').text('PE — Parte de Entrada'));
              $('#inputTipo').val('PE');
          } },
        { sel: '#modalListadoDocs .modal-content', t: 'Si no sabes el folio', x: 'Dejando el folio vacío, el botón dice <b>Listar</b> y muestra los documentos de los últimos 30 días.',
          hacer: function () { $('#btnBuscar').trigger('click'); },
          listo: function () { return abierta('#modalListadoDocs') && $('.listado-doc-row').length > 0; } },
        { sel: '#swimlane-container', t: 'La cadena completa', x: 'Elegí el folio de la lista. Se ve de dónde viene y en qué terminó: <b>OC → Parte → Factura → SNC → Nota de Crédito</b>.',
          hacer: function () { $('.listado-doc-row').first().trigger('click'); },
          listo: function () { return !abierta('#modalListadoDocs') && $('.doc-card').length === 5 && !$('#loadingOverlay').is(':visible'); } },
        { sel: '.doc-card[data-tipo="PE"]', t: 'Editable o bloqueado', x: 'Cada tarjeta lo dice. El parte está <b>Bloqueado</b> porque ya tiene documentos posteriores.' },
        { sel: '#modalDetalleDoc .modal-content', t: 'Ver el detalle', x: 'Al hacer clic se abre el documento, con el motivo del bloqueo, sus productos y los botones de <b>PDF</b> y <b>Excel</b>.',
          hacer: function () { tarjeta('PE').click(); },
          listo: function () { return abierta('#modalDetalleDoc') && $('#docProductosBody tr').length > 0; } },
        { sel: '#modalDetalleDoc .modal-content', t: 'El último de la cadena', x: 'La nota de crédito no tiene nada después, por eso aparece <b>Editable</b> (si además tienes permiso).',
          hacer: function () { cerrar(); setTimeout(function () { tarjeta('NC').click(); }, 700); },
          listo: function () { return abierta('#modalDetalleDoc') && /Nota de Cr/.test($('#docModalTitle').text()); } },
        { sel: '#modalDetalleDoc .modal-content', t: 'Editar', x: 'Con <b>Editar</b> se habilitan los campos permitidos; <b>Guardar cambios</b> los graba y queda en la <b>bitácora</b>. Si no ves el botón, es que no tienes permiso para este documento.',
          hacer: function () { if ($('#btnEditDoc').is(':visible')) $('#btnEditDoc').trigger('click'); } },
        { sel: '#swimlane-container', t: '¡Listo! 🔎', x: 'Cerré sin guardar. En el flujo <b>Venta</b> los documentos son solo de consulta. Era práctica: no se guardó nada.',
          hacer: function () { if ($('#btnCancelarEditDoc').is(':visible')) $('#btnCancelarEditDoc').trigger('click'); cerrar(); },
          listo: function () { return !abierta('#modalDetalleDoc'); } }
    ];

    window.VergarinGuion = {
        falsa: respuestaFalsa,
        requiere: '#inputEmpresa option[value!=""]',
        pasos: PASOS,
        sinSalas: 'No tienes salas habilitadas aquí, así que no puedo hacer la práctica en esta pantalla.'
    };
})(window.jQuery);

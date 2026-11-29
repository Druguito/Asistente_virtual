/* Guion de práctica de Giorgito — Test de Consistencia de Inventario. Datos 100% inventados.
 * Ejecutar → revisar diferencias → ver el historial de un producto → corregir.
 */
(function ($) {
    'use strict';
    if (!$) return;

    var corregido = false;

    function fila(codprod, nombre, real, teorico, serie, prodsal) {
        return { codprod: codprod, nombre_producto: nombre, bodega: '1', saldo_real: real, saldo_teorico: teorico, diferencia: teorico - real,
                 es_serializado: serie, existe_en_prodsal: prodsal };
    }
    function reporte() {
        var filas = [];
        if (!corregido) filas.push(fila('PRAC-001', 'CUADERNO DE PRÁCTICA 100 HOJAS', 12, 9, false, true));
        filas.push(fila('PRAC-006', 'CALCULADORA DE PRÁCTICA (CON SERIE)', 3, 2, true, true));
        filas.push(fila('PRAC-007', 'REGLA DE PRÁCTICA 30 CM', 0, 4, false, false));
        return { success: true, total_revisados: 120, con_diferencia: filas.length, limite_aplicado: false, productos: filas };
    }
    function mov(fecha, abrev, nombre, numero, cant, factor, acum) {
        return { fecha_fmt: fecha, tipo_doc_abrev: abrev, tipo_doc_nombre: nombre, mvd_numerodoc: numero, mve_foliofisico: numero, mvd_cant: cant,
                 mvd_factorinventario: factor, movimiento: cant * factor, saldo_acumulado: acum, uscreacion: 'práctica', mve_glosadoc: 'Documento de práctica' };
    }

    function respuestaFalsa(url) {
        if (/test-consistencia\/reporte/.test(url)) return reporte();
        if (/test-consistencia\/detalle/.test(url)) {
            return { success: true, codprod: 'PRAC-001', nombre_producto: 'CUADERNO DE PRÁCTICA 100 HOJAS', bodega: '1', saldo_real: 12, saldo_teorico: 9, diferencia: -3,
                     es_serializado: false, series: [], total_documentos: 2,
                     documentos: [mov('20-11-2026', 'PE', 'Parte de Entrada', '999500', 10, 1, 10), mov('22-11-2026', 'BOL', 'Venta', '1001', 1, -1, 9)] };
        }
        if (/test-consistencia\/corregir/.test(url)) { corregido = true; return { success: true, corregidos: 1, omitidos_serializados: 1, omitidos_otros: 1 }; }
        return { success: false, message: 'Modo práctica' };
    }

    function aviso(texto) { return $('.swal2-popup:visible').text().indexOf(texto) !== -1; }
    function filas() { return $('#tablaProductos tbody tr').length; }
    function confirmar() { var b = document.querySelector('.swal2-confirm'); if (b) b.click(); }

    var PASOS = [
        { sel: '.tc-card-top', t: '¡Practiquemos el test!', x: 'Compararemos lo que el sistema dice que hay con lo que debería haber según los documentos. Son datos inventados y nada se guarda.' },
        { sel: '#selSala', t: 'La sala', x: 'Primero la sala. Aquí tomé una de las tuyas.',
          hacer: function () { $('#selSala').val($('#selSala option[value!=""]').first().val()).trigger('change'); } },
        { sel: '.tc-card-top', t: 'Ejecutar', x: 'Con <b>Ejecutar test</b> recalcula los saldos. Resume cuántos productos revisó y cuántos no cuadran.',
          hacer: function () { $('#btnEjecutar').trigger('click'); },
          listo: function () { return filas() === 3; } },
        { sel: '#tablaProductos', t: 'Las diferencias', x: '<b>Saldo real</b> es lo que dice el sistema; <b>teórico</b>, lo que resulta de sumar los documentos. <b>Auto</b> se puede corregir solo; <b>Manual</b> hay que revisarlo a mano.' },
        { sel: '#modalDetalle .modal-content', t: 'El historial del producto', x: 'Haciendo clic en una fila se ven los últimos documentos que lo movieron, para entender de dónde sale la diferencia.',
          hacer: function () { $('#tablaProductos tbody tr').first().trigger('click'); },
          listo: function () { return $('#modalDetalle').hasClass('show') && $('#detDocsBody tr').length === 2; } },
        { sel: '#btnCorregir', t: 'Corregir Inventario', x: '<b>Ojo:</b> este botón deja el saldo real igual al teórico en <b>todos</b> los productos <b>Auto</b> de la sala, no solo en uno.',
          hacer: function () { $('#modalDetalle .modal-header [data-dismiss="modal"]').trigger('click'); },
          listo: function () { return !$('#modalDetalle').hasClass('show'); } },
        { sel: '.swal2-popup', t: 'Revisa antes de confirmar', x: 'Muestra qué va a cambiar y cuántos quedan fuera. Revisa la lista con calma <b>antes</b> de confirmar.',
          hacer: function () { $('#btnCorregir').trigger('click'); },
          listo: function () { return aviso('Corregir inventario'); } },
        { sel: '.swal2-popup', t: 'Corrección aplicada', x: 'Informa cuántos corrigió y cuántos omitió: los con <b>serie</b> y los de datos ambiguos.',
          hacer: confirmar,
          listo: function () { return aviso('Corrección aplicada'); },
          fiesta: '¡Inventario corregido!' },
        { sel: '#tablaProductos', t: '¡Listo! ⚖️', x: 'El test se vuelve a ejecutar solo: quedan los que hay que revisar a mano. Era práctica: no se guardó nada.',
          hacer: confirmar,
          listo: function () { return filas() === 2 && !$('#loadingOverlay').is(':visible'); } }
    ];

    window.VergarinGuion = {
        falsa: respuestaFalsa,
        requiere: '#selSala option[value!=""]',
        pasos: PASOS,
        sinSalas: 'No tienes salas habilitadas aquí, así que no puedo hacer la práctica en esta pantalla.'
    };
})(window.jQuery);

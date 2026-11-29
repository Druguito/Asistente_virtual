/* Guiones de práctica de Giorgito — Sobre de Documentos (envío y recepción). Datos 100% inventados.
 * Sirve para las dos pantallas: se reconoce cuál es por lo que hay en la página.
 */
(function ($) {
    'use strict';
    if (!$) return;

    var RECEPCION = /\/recepcion\/?$/i.test(location.pathname) || !!document.getElementById('filtroEstado');
    var AHORA = new Date().toISOString().slice(0, 19).replace('T', ' ');
    var docs = [], enviado = false;          // envío
    var estado = 'notificado';               // recepción
    var DOCS_SOBRE = [
        { id: 1, nombre_documento: 'GUÍA DE DESPACHO (PRÁCTICA)', referencia: '123', descripcion: 'Librería' },
        { id: 2, nombre_documento: 'CERTIFICADO (PRÁCTICA)', referencia: '456', descripcion: '' }
    ];

    function sobre() { return { id: 1, sobre_id: 1, codigo_sobre: 'PRÁCTICA-01', empresa: 'Sala de práctica', estado: estado }; }
    function fila() {
        return { sobre_id: 1, empresa: 'Sala de práctica', codigo_sobre: 'PRÁCTICA-01', cantidad_documentos: 2, nombre_envia: 'Persona de práctica',
                 fecha_envio: AHORA, comentario_envio: 'Juan Pérez', estado: estado, comentario_recepcion: 'No llegó el certificado',
                 documentos_no_recibidos: JSON.stringify([{ id: 2, nombre_documento: 'CERTIFICADO (PRÁCTICA)', referencia: '456' }]) };
    }

    function respuestaFalsa(url, datos) {
        // ── envío ──
        if (/getContadorNotificaciones/.test(url)) return { success: true, count: 1 };
        if (/getContadoresSobres/.test(url)) return { success: true, data: { abiertos: {}, porEnviar: {}, recibidos: {} } };
        if (/getSobreAbierto/.test(url)) return { success: true, sobre: docs.length && !enviado ? sobre() : null, documentos: enviado ? [] : docs };
        if (/getSobresCerradosPendientes|getSobresRecibidos/.test(url)) return { success: true, data: [] };
        if (/agregarDocumentoASobre/.test(url)) {
            var p = new URLSearchParams(datos);
            docs.push({ id: docs.length + 1, nombre_documento: p.get('nombre_documento'), referencia: p.get('referencia'), descripcion: p.get('descripcion') });
            return { success: true };
        }
        if (/enviarSobre/.test(url)) { enviado = true; return { success: true, message: 'PRÁCTICA: sobre enviado (no se grabó nada)' }; }
        // ── recepción ──
        if (/getNotificaciones/.test(url)) {
            var filtro = new URLSearchParams(datos).get('estado') || '';
            return { success: true, data: !filtro || filtro === estado ? [fila()] : [] };
        }
        if (/getSobreConDocumentos/.test(url)) return { success: true, sobre: $.extend(sobre(), { documentos: DOCS_SOBRE }) };
        if (/marcarSobreComoRecibido/.test(url)) { estado = 'recibido_inconforme'; return { success: true, message: 'PRÁCTICA: recepción registrada (no se grabó nada)' }; }
        if (/completarSobreInconforme/.test(url)) { estado = 'recibido_completado'; return { success: true }; }
        if (/getTiposDocumento/.test(url)) return { success: true, data: [{ id: 1, nombre: 'Guía de despacho (práctica)' }] };
        if (/getRecepcionesDirectasDocumentos/.test(url)) return { success: true, data: [] };
        return { success: false, message: 'Modo práctica', data: [] };
    }

    function aviso(texto) { return $('.swal2-popup:visible').text().indexOf(texto) !== -1; }
    function confirmar() { var b = document.querySelector('.swal2-confirm'); if (b) b.click(); }
    function escribir(tipo, ref, desc) {
        // el catálogo real puede estar vacío: se usa un tipo de práctica
        if (!$('#docNombre option[value="' + tipo + '"]').length) $('#docNombre').append($('<option>').val(tipo).text(tipo));
        $('#docNombre').val(tipo); $('#docReferencia').val(ref); $('#docDescripcion').val(desc);
    }

    var ENVIO = [
        { sel: '.neu-stat-row', t: '¡Practiquemos el envío!', x: 'Armaremos un sobre con dos documentos y lo enviaremos. Son datos inventados y nada se guarda.' },
        { sel: '.neu-sala-selector', t: 'Elegir la sala', x: 'Primero la sala. Aquí tomé una de las tuyas.',
          hacer: function () { $('.btn-sala-doc').first().trigger('click'); },
          listo: function () { return $('#panelSobreAbierto').is(':visible') && $('#listaDocumentosSobre .neu-doc-empty').length > 0; } },
        { sel: '#panelSobreAbierto .row', t: 'El documento', x: 'Se elige el <b>tipo</b> y se completa la <b>referencia</b> o la <b>descripción</b> (al menos una).',
          hacer: function () { escribir('GUÍA DE DESPACHO (PRÁCTICA)', '123', 'Librería'); } },
        { sel: '#listaDocumentosSobre', t: 'Agregado al sobre', x: 'Con <b>Agregar</b> entra al sobre, que se crea con el primer documento. La <b>X</b> lo quita.',
          hacer: function () { $('#btnAgregarDocumento').trigger('click'); },
          listo: function () { return $('#listaDocumentosSobre .neu-doc-item').length === 1; } },
        { sel: '#listaDocumentosSobre', t: 'Otro más', x: 'Agrego un segundo documento. El sobre se cierra solo al llegar a <b>20</b>.',
          hacer: function () { escribir('CERTIFICADO (PRÁCTICA)', '456', ''); $('#btnAgregarDocumento').trigger('click'); },
          listo: function () { return $('#listaDocumentosSobre .neu-doc-item').length === 2; } },
        { sel: '#btnEnviarSobre', t: 'Enviar', x: 'Cuando está completo, se presiona <b>Enviar sobre</b>.' },
        { sel: '.swal2-popup', t: '¿Con quién va?', x: 'Es obligatorio anotar <b>con quién se envía</b> el sobre.',
          hacer: function () { $('#btnEnviarSobre').trigger('click'); },
          listo: function () { return $('#comentarioEnvioDoc').length > 0; } },
        { sel: '.swal2-popup', t: 'Escribo el nombre', x: 'Pongo quién lo lleva y en el siguiente paso confirmo.',
          hacer: function () { $('#comentarioEnvioDoc').val('Juan Pérez'); } },
        { sel: '.swal2-popup', t: '¡Sobre enviado! 🎉', x: 'Queda avisado en la <b>Recepción central</b>. Era práctica: no se guardó nada.',
          hacer: confirmar,
          listo: function () { return aviso('PRÁCTICA: sobre enviado'); },
          fiesta: '¡Sobre enviado! ✉️' }
    ];

    function boton(titulo) { return $('#tblNotificaciones button[title="' + titulo + '"]')[0]; }
    var RECIBIR = [
        { sel: '.neu-stat-row', t: '¡Practiquemos la recepción!', x: 'Llega un sobre con dos documentos, pero falta uno. Son datos inventados y nada se guarda.' },
        { sel: '#tblNotificaciones', t: 'El sobre por revisar', x: 'Los pendientes aparecen aquí, con quién lo envió y con quién venía.',
          listo: function () { return !!boton('Confirmar recepción'); } },
        { sel: '#modalRecibir .modal-content', t: 'Revisar documento por documento', x: 'Con el <b>✓</b> se abre el sobre. Vienen todos marcados: se <b>desmarca</b> lo que no llegó.',
          hacer: function () { boton('Confirmar recepción').click(); },
          listo: function () { return $('#modalRecibir').hasClass('show') && $('.chk-doc').length === 2 && !$('.swal2-popup:visible').length; } },
        { sel: '#tbodyDocumentosRecepcion', t: 'Falta el certificado', x: 'Lo desmarco. El botón cambia a <b>Recepcionar Inconforme</b>.',
          hacer: function () { $('.chk-doc').eq(1).prop('checked', false).trigger('change'); },
          listo: function () { return $('#btnConfirmarInconforme').is(':visible'); } },
        { sel: '#comentarioRecepcion', t: 'Explicar', x: 'En una recepción inconforme el <b>comentario es obligatorio</b>.',
          hacer: function () { $('#comentarioRecepcion').val('No llegó el certificado'); } },
        { sel: '.swal2-popup', t: 'Confirmación', x: 'Dice cuántos documentos quedarán como no recibidos.',
          hacer: function () { $('#btnConfirmarInconforme').trigger('click'); },
          listo: function () { return aviso('Confirmar recepción inconforme'); } },
        { sel: '.swal2-popup', t: 'Registrado', x: 'El sobre queda <b>Inconforme</b>.',
          hacer: confirmar,
          listo: function () { return aviso('PRÁCTICA: recepción registrada'); } },
        { sel: '#tblNotificaciones', t: 'Cuando llega lo que faltaba', x: 'Pongo el filtro en <b>Todos</b>. El sobre inconforme tiene el botón <b>Completar sobre</b>.',
          hacer: function () { confirmar(); $('#filtroEstado').val('').trigger('change'); },
          listo: function () { return !$('#modalRecibir').is(':visible') && !!boton('Completar sobre'); } },
        { sel: '#modalCompletarSobre .modal-content', t: 'Completar', x: 'Muestra solo lo que faltaba. Se marca lo que está llegando.',
          hacer: function () { boton('Completar sobre').click(); },
          listo: function () { return $('#modalCompletarSobre').hasClass('show') && $('.chk-completar-doc').length === 1; } },
        { sel: '.swal2-popup', t: 'Confirmo', x: 'El sobre pasará a <b>Completado</b>.',
          hacer: function () { $('#btnConfirmarCompletar').trigger('click'); },
          listo: function () { return aviso('Confirmar completación'); } },
        { sel: '.swal2-popup', t: '¡Sobre completado! 🎉', x: 'Quedó cerrado el ciclo. Para papeles que llegan sin sobre está <b>Recibir Documento Suelto</b>. Era práctica: no se guardó nada.',
          hacer: confirmar,
          listo: function () { return aviso('Sobre completado'); },
          fiesta: '¡Sobre completo! ✉️' }
    ];

    window.VergarinGuion = {
        falsa: respuestaFalsa,
        requiere: RECEPCION ? '#filtroEstado' : '.btn-sala-doc',
        pasos: RECEPCION ? RECIBIR : ENVIO,
        sigue: RECEPCION ? null : { texto: '🕹️ Seguir con la recepción', ruta: 'SobresDocumentosController/recepcion',
                                    puede: function () { return window.VERGARIN_VE_RECEPCION === true; } },
        sinSalas: 'No tienes salas habilitadas para armar sobres, así que no puedo hacer la práctica en esta pantalla.'
    };
})(window.jQuery);

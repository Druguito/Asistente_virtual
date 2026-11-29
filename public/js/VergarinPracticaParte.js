/* Guion de práctica de Giorgito — Crear Parte de Entrada. Datos 100% inventados.
 * Solo define el guion: lo ejecuta VergarinPractica.js (que debe cargarse justo después).
 */
(function ($) {
    'use strict';
    if (!$) return;

    var HOY = (function () { var d = new Date(); return '' + d.getFullYear() + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2); })();
    var OC = { mve_foliofisico: '999001', mve_numerodoc: '999001', cta_razonsocial: 'LIBRERÍA DE PRÁCTICA LTDA.',
               mve_codpersona: '11111111-1', mve_direccion: 'Calle Ejemplo 123', feccreacion: HOY, mve_total: 48909 };
    function producto(codigo, nombre, cant, precio) {
        return { mvd_numerodoc: OC.mve_numerodoc, mve_foliofisico: OC.mve_foliofisico, mvd_codprod: codigo, nombre_producto: nombre,
                 cantidad_disponible: cant, mvd_cant: cant, mvd_precio: precio, codigos_barras: '', codigo_externo: '' };
    }
    function respuestaFalsa(url, datos) {
        var segunda = /folio=999002/.test(datos); // la segunda OC de la misma factura
        if (/i18n\/es-ES\.json/.test(url)) {
            return { emptyTable: 'Sin datos', zeroRecords: 'Sin resultados', search: 'Buscar:', lengthMenu: 'Mostrar _MENU_',
                     info: '_START_ a _END_ de _TOTAL_', infoEmpty: '0 registros', paginate: { previous: 'Anterior', next: 'Siguiente' } };
        }
        if (/getPartesByEmpresa/.test(url)) return { data: [OC] };
        if (/obtener_info_proveedor/.test(url)) return { success: true, data: OC };
        if (/obtenerDetallePorFolio/.test(url) && segunda) {
            var tijeras = producto('PRAC-004', 'TIJERA ESCOLAR DE PRÁCTICA', 12, 700);
            tijeras.mvd_numerodoc = tijeras.mve_foliofisico = '999002';
            return { success: true, productos: [tijeras] };
        }
        if (/obtenerDetallePorFolio/.test(url)) {
            return { success: true, productos: [
                producto('PRAC-001', 'CUADERNO DE PRÁCTICA 100 HOJAS', 10, 1200),
                producto('PRAC-002', 'LÁPICES DE COLORES DE PRÁCTICA 12 UN', 6, 1850),
                producto('PRAC-003', 'PEGAMENTO EN BARRA DE PRÁCTICA 40 G', 20, 900)
            ] };
        }
        if (/buscarProductoLista/.test(url)) return { success: true, productos: [{ codigo_interno: 'PRAC-005', nombre_producto: 'SACAPUNTAS DE PRÁCTICA DOBLE', precio_final: 500 }] };
        if (/buscarProductoPorCodigo/.test(url)) return { success: true, producto: { pro_codprod: '05036287', pro_desc: 'DIFERENCIA DE PRECIO OC', pre_precio: 0, pro_costo: 0 } };
        if (/obtener_ultimo_folio/.test(url)) return { siguiente_folio: '999500' };
        if (/obtener_sucursales/.test(url)) return { success: true, sucursales: [{ cta_sucursal: '1', cta_razonsocial: 'BODEGA DE PRÁCTICA' }] };
        if (/guardar_parte/.test(url)) return { success: true, folio_usado: '999500', message: 'PRÁCTICA: Parte de entrada guardado correctamente con el folio 999500 (no se guardó nada).' };
        return { success: false, message: 'Modo práctica', data: [], productos: [], count: 0 };
    }
    function fila(codigo) { return $('#detalleProductosOrigen .producto-row').filter(':contains(' + codigo + ')'); }
    function origen() { return $('#detalleProductosOrigen .producto-row').length; }
    function enDestino() { return $('#detalleProductosDestino tr').length; }
    function cuando(condicion, fn) {
        (function mirar(n) { if (condicion()) return fn(); if (n < 80) setTimeout(function () { mirar(n + 1); }, 100); })(0);
    }
    function ventanaProducto() { return $('#modalAgregarProducto'); }
    function abrirAgregar(luego) {
        $('#btnAbrirModalProducto').trigger('click');
        cuando(function () { return ventanaProducto().hasClass('show'); }, function () { setTimeout(luego, 350); });
    }
    function productoCargado() { return $('#datosProducto').is(':visible') && ventanaProducto().is(':visible'); }
    function agregarAlParte(cantidad, precio, comentario) {
        $('#cantidadProducto').val(cantidad);
        if (precio !== null) $('#precioProducto').val(precio);
        $('#comentarioProducto').val(comentario);
        $('#btnAgregarProducto').trigger('click');
    }
    // al cerrar la ventana chica, la del parte debe seguir pudiendo desplazarse
    function ventanaCerrada() {
        if (ventanaProducto().is(':visible')) return false;
        $('body').addClass('modal-open');
        return true;
    }

    // hacer: lo que Giorgito ejecuta al entrar al paso. listo: cuándo se puede seguir.
    var PASOS = [
        { t: '¡Vamos a practicar!', x: 'Haré un parte de entrada completo con <b>datos inventados</b>. La factura de este ejemplo viene con <b>dos órdenes de compra</b>, un producto que no se pidió y un precio distinto. Nada se guarda.' },
        { sel: '.empresa-btn.active', t: 'Elegir la sala', x: 'Primero se elige la sala. Aquí tomé una de las tuyas.',
          hacer: function () { $('.empresa-btn').first().trigger('click'); },
          listo: function () { return $('#ocDisponiblesBody .btn-crear-desde-oc').length > 0; } },
        { sel: '#ocCard', t: 'La orden de compra', x: 'Aparecen las órdenes disponibles. Esta es de práctica. En el siguiente paso la tomo con el botón <b>Crear Parte</b>.' },
        { sel: '#modalTraspaso .modal-content', t: 'Se abre el parte', x: 'Esta es la ventana <b>Nuevo Parte de Entrada</b>. A la izquierda, lo que dice la orden; a la derecha, lo que entra al parte, que debe ser <b>lo que dice la factura</b>.',
          hacer: function () { $('#ocDisponiblesBody .btn-crear-desde-oc').first().trigger('click'); },
          listo: function () { return $('#modalTraspaso').hasClass('show') && origen() > 0 && $('#sucursalDestino option').length > 1; } },
        { sel: '#modalTraspaso .card:has(#folioOcAdicional)', t: 'Factura con 2 órdenes de compra', x: 'Si la factura trae <b>más de una OC</b>, escribe el folio de la otra en <b>Agregar otra OC</b> y presiona el botón. Debe ser del mismo proveedor, y sus productos se suman a la lista.',
          hacer: function () { $('#folioOcAdicional').val('999002'); $('#btnAgregarOcAdicional').trigger('click'); },
          listo: function () { return origen() === 4; } },
        { sel: '#detalleProductosOrigen .producto-row:contains(PRAC-001)', t: 'Manda la factura', x: 'La orden pedía <b>10</b> cuadernos, pero la factura dice <b>8</b>: pongo <b>8</b>. Siempre va la cantidad <b>facturada</b>. Si llega menos que eso, igual se ingresa lo de la factura y después se descuenta con <b>SNC y NC</b>.',
          hacer: function () { fila('PRAC-001').find('.cantidad-edit').val('8').trigger('input'); } },
        { sel: '#detalleProductosDestino', t: 'Pasar al parte', x: 'Con la <b>flecha</b> el producto pasa a la derecha con la cantidad que escribiste.',
          hacer: function () { fila('PRAC-001').find('.btn-transferir-individual').trigger('click'); },
          listo: function () { return enDestino() === 1; } },
        { sel: '#detalleProductosDestino', t: 'El resto coincide', x: 'En los demás, la factura dice lo mismo que las órdenes. Para pasar todo junto está <b>Traspasar Todo</b>, en la flecha del encabezado. Si te equivocas, la flecha roja devuelve el producto.',
          hacer: function () { $('#detalleProductosOrigen .producto-row .btn-transferir-individual').each(function () { $(this).trigger('click'); }); },
          listo: function () { return enDestino() === 4 && origen() === 0; } },
        { sel: '#modalAgregarProducto .modal-content', t: 'Viene algo que no está en la OC', x: 'La factura trae <b>sacapuntas</b>, que no estaban en ninguna orden. Con el botón <b>Agregar Producto</b> los buscas por código o descripción.',
          hacer: function () { abrirAgregar(function () { $('#codigoProducto').val('PRAC-005'); $('#btnBuscarProducto').trigger('click'); }); },
          listo: productoCargado },
        { sel: '#detalleProductosDestino', t: 'Queda en el parte', x: 'Puse la <b>cantidad y el precio de la factura</b> y presioné <b>Agregar</b>. Los sacapuntas aparecen al final de la lista.',
          hacer: function () { agregarAlParte(5, null, ''); },
          listo: function () { return enDestino() === 5 && ventanaCerrada(); } },
        { sel: '#modalAgregarProducto .modal-content', t: 'Precio distinto al de la OC', x: 'La caja de lápices de colores venía a <b>$1.850</b> en la orden y la factura dice <b>$1.900</b>. Como la diferencia es de <b>más de $10 por unidad</b>, se agrega el código especial <b>05036287 — Dif. precio OC</b>, que está arriba en la ventana de Agregar Producto. (Con $10 o menos bastaba cambiar el precio unitario en la línea; si la factura viniera <b>más barata</b>, se informa a <b>Compras</b>.)',
          hacer: function () { abrirAgregar(function () { var b = $('#modalAgregarProducto button[onclick*="05036287"]')[0]; if (b) b.click(); }); },
          listo: function () { return productoCargado() && /DIFERENCIA/.test($('#nombreProducto').val()); } },
        { sel: '#detalleProductosDestino', t: 'La diferencia queda aparte', x: 'La línea de los lápices se deja como en la OC y la diferencia va en su propia línea, con <b>cantidad 1</b> y el total: <b>$50 × 6 unidades = $300</b>. Si fueran varios productos con diferencia, comunícate con <b>Compras</b>.',
          hacer: function () { agregarAlParte(1, 300, 'Dif. precio lápices: 6 un. x $50'); },
          listo: function () { return enDestino() === 6 && ventanaCerrada(); } },
        { sel: '.total-card', t: 'Revisar totales', x: 'Compara el <b>afecto, IVA y total</b> con la <b>factura</b> del proveedor: deben calzar. <b>Este es el momento de ajustar</b>: la factura que se ingresa después es la foto del parte. El IVA se puede ajustar.' },
        { sel: '#sucursalDestino', t: 'Folio, fecha y sucursal', x: 'La <b>sucursal es obligatoria</b>. Revisa también la fecha.',
          hacer: function () { $('#sucursalDestino').val('1'); } },
        { sel: '#comentario_parte', t: 'Comentario', x: 'Si llegó menos de lo facturado, anótalo: sirve para hacer después la <b>SNC</b>. Las cantidades del parte no se tocan.',
          hacer: function () { $('#comentario_parte').val('Práctica: de cuadernos llegaron 7 de los 8 facturados, falta SNC por 1'); } },
        { sel: '#btnGuardarParte', t: 'Guardar', x: 'Todo revisado. En el siguiente paso presiono <b>Guardar Parte de Entrada</b>.' },
        { sel: '.swal2-popup', t: '¡Parte creado! 🎉', x: 'Desde aquí puedes <b>ver los partes</b>, <b>crear otro</b> o pasar directo a <b>crear la factura</b>. Era práctica: no se guardó nada.',
          hacer: function () { $('#btnGuardarParte').trigger('click'); },
          listo: function () { return $('.swal2-popup .swal2-confirm:visible').length > 0; },
          fiesta: '¡Parte listo! 📦' },
        { sel: '.swal2-popup', t: '✍️ Anótalo en el documento físico', x: 'No te olvides: en la <b>factura en papel</b> escribe <b>PE 999500</b>, o sea “PE” y el folio del parte que muestra este aviso. Si quieres, seguimos practicando la factura de este mismo parte.' }
    ];
    window.VergarinGuion = {
        falsa: respuestaFalsa,
        pasos: PASOS,
        sigue: { texto: '🕹️ Seguir con la factura', ruta: 'FacturaCompraController/crear_factura_compra' },
        sinSalas: 'No tienes salas habilitadas para crear partes, así que no puedo hacer la práctica en esta pantalla.'
    };
})(window.jQuery);

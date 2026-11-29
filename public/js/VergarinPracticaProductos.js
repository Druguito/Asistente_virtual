/* Guion de práctica de Giorgito — Mantenedor de Productos. Datos 100% inventados.
 * Cubre lo que más se modifica: el producto, sus mínimos y máximos, y dónde están sus precios.
 */
(function ($) {
    'use strict';
    if (!$) return;

    var nombre = 'CUADERNO DE PRÁCTICA 100 HOJAS', minimo = 10, maximo = 20;

    function respuestaFalsa(url, datos) {
        if (/es-ES\.json/.test(url)) return { sEmptyTable: 'Sin datos', sZeroRecords: 'Sin resultados', sSearch: 'Buscar:', sLengthMenu: 'Mostrar _MENU_',
                                              sInfo: '_START_ a _END_ de _TOTAL_', sInfoEmpty: '0 registros', oPaginate: { sPrevious: '‹', sNext: '›' } };
        // alta de producto: tipo → subtipo → código sugerido, y la ventana de replicar a las salas
        if (/codigos-familia/.test(url)) return { success: true, familias: [{ codigo: 'ES', desc: 'ESCOLAR (PRÁCTICA)' }] };
        if (/codigos-subfamilia\//.test(url)) return { success: true, subfamilias: [{ codigo: 'ES01', desc: 'CUADERNOS (PRÁCTICA)' }] };
        if (/codigos-unidad-medida|unidades-codigo-barra/.test(url)) return { success: true, unidades: [{ codigo: 'UN', desc: 'UNIDAD' }] };
        if (/sugerir-codigo\//.test(url)) return { success: true, codigo: 'PRAC-009' };
        if (/comparativa-sala\/comparar\//.test(url)) return { success: true, durban: { codigo: 'PRAC-009', descripcion: 'CUADERNO UNIVERSITARIO DE PRÁCTICA', inv_minimo: 10, inv_maximo: 20 }, salas: {} };
        if (/precios\/listar/.test(url)) {
            return { success: true, productos: [{ codigo: 'PRAC-001', descripcion: nombre, vigencia: 'S', saldo: 40, costo: 1200, precio_ficha: 1800, l1: {}, l6: {}, atlantik: 0, cm: 0 }] };
        }
        if (/precios\/costo-promedio/.test(url)) return { success: true, costo_promedio: 1190 };
        if (/precios\/marcas/.test(url)) return { success: true, marcas: [] };
        if (/min-max\/guardar/.test(url)) { minimo = 15; maximo = 30; return { success: true, resultados: [{ codigo: 'PRAC-001', success: true }] }; }
        if (/mantenedor-productos\/buscar$/.test(url)) {
            return { success: true, productos: [{ codigo: 'PRAC-001', descripcion: nombre, familia: 'ESCOLAR', subfamilia: 'CUADERNOS', subfamilia2: '', vigencia: 'S',
                                                  saldo: 40, inv_minimo: minimo, inv_maximo: maximo }] };
        }
        if (/mantenedor-productos\/get\//.test(url)) {
            return { success: true, producto: { codigo: 'PRAC-001', descripcion: nombre, glosa: nombre, vigencia: 'S', procedencia: '', inv_minimo: minimo, inv_maximo: maximo, costo: 1000, codigos_barra: [] } };
        }
        if (/guardar$/.test(url)) {
            if (!new URLSearchParams(datos).get('_editar')) return { success: true, message: 'PRÁCTICA: producto creado (no se grabó nada)' };
            nombre = new URLSearchParams(datos).get('descripcion') || nombre;
            return { success: true, message: 'PRÁCTICA: producto guardado (no se grabó nada)' };
        }
        return { success: true, familias: [], subfamilias: [], unidades: [], atributos: [], marcas: [], productos: [], data: [], listas: [], resultados: [] };
    }

    function menu(s) { return '.sidebar-nav-item[data-section="' + s + '"]'; }
    function ir(s) { $(menu(s)).trigger('click'); }
    function aviso(texto) { return $('.swal2-popup:visible').text().indexOf(texto) !== -1; }

    var PASOS = [
        { sel: '.app-sidebar', t: '¡Practiquemos Productos!', x: 'Veremos cómo editar y crear un producto, cambiar sus mínimos y máximos y dónde están los precios. Son datos inventados y nada se guarda.' },
        { sel: '#tabla_prod', t: 'Buscar el producto', x: 'En <b>Mantenedor de Productos</b> se busca por código o descripción, y se puede filtrar por familia y vigencia.',
          hacer: function () { ir('mantenedor'); $('#filtro_texto').val('cuaderno'); window.cargarProductos(); },
          listo: function () { return $('#tabla_prod button[title="Editar"]').length > 0; } },
        { sel: '#modalProd .modal-content', t: 'Editar', x: 'El <b>lápiz</b> abre la ficha: descripción, glosa, familia, marca, mínimos, costo y códigos de barra. Para uno nuevo está <b>Nuevo producto</b>.',
          hacer: function () { $('#tabla_prod button[title="Editar"]')[0].click(); },
          listo: function () { return $('#modalProd').hasClass('show') && $('#p_codigo').val() === 'PRAC-001'; } },
        { sel: '#p_descripcion', t: 'Cambiar la descripción', x: 'Cambio la descripción. El <b>código</b> no se puede modificar.',
          hacer: function () { $('#p_descripcion').val('CUADERNO DE PRÁCTICA 100 HOJAS TAPA DURA').trigger('input'); $('#p_glosa').val('CUADERNO DE PRÁCTICA 100 HOJAS TAPA DURA'); } },
        { sel: '.swal2-popup', t: 'Guardado', x: 'Con <b>Guardar</b> queda grabado y el listado se refresca. Al crear uno nuevo, además ofrece mandarlo a las salas.',
          hacer: function () { $('#modalProd button[onclick="guardarProducto()"]').trigger('click'); },
          listo: function () { return aviso('PRÁCTICA: producto guardado'); },
          fiesta: '¡Producto guardado!' },
        { sel: '#modalProd .modal-content', t: 'Crear un producto nuevo', x: 'Con <b>Nuevo producto</b> se abre la ficha vacía.',
          hacer: function () { window.Swal.close(); $('button[onclick="abrirModalNuevo()"]').trigger('click'); },
          listo: function () { return $('#modalProd').hasClass('show') && !$('#p_editar').val() && !$('.swal2-popup:visible').length && $('#p_cod_familia option[value="ES"]').length > 0; } },
        { sel: '#bloque_generador_codigo', t: 'Tipo y subtipo', x: 'Primero el <b>tipo</b> y el <b>subtipo</b>: con eso el <b>código se genera solo</b>.',
          hacer: function () {
              $('#p_cod_familia').val('ES').trigger('change');
              (function elegir(n) {
                  if ($('#p_cod_subfamilia option[value="ES01"]').length) { $('#p_cod_subfamilia').val('ES01').trigger('change'); return; }
                  if (n < 60) setTimeout(function () { elegir(n + 1); }, 100);
              })(0);
          },
          listo: function () { return $('#p_codigo').val() === 'PRAC-009'; } },
        { sel: '#bloque_generador_codigo', t: 'Unidad de medida', x: 'Es obligatoria, igual que el tipo y el subtipo.',
          hacer: function () { $('#p_unidad_medida').val('UN').trigger('change'); } },
        { sel: '#p_descripcion', t: 'Descripción', x: 'También obligatoria. La <b>glosa</b> la copia sola mientras esté marcado “Igual a la descripción”.',
          hacer: function () { $('#p_descripcion').val('CUADERNO UNIVERSITARIO DE PRÁCTICA').trigger('input'); } },
        { sel: '#lista_codigos_barra', t: 'Código de barra', x: 'Es opcional y un producto puede tener varios.',
          hacer: function () { $('#lista_codigos_barra .codbar-codigo').first().val('7800000000019'); } },
        { sel: '.swal2-popup', t: '¡Producto creado!', x: 'Con <b>Guardar</b> queda creado en Durban.',
          hacer: function () { $('#modalProd button[onclick="guardarProducto()"]').trigger('click'); },
          listo: function () { return aviso('PRÁCTICA: producto creado'); },
          fiesta: '¡Producto creado!' },
        { sel: '.modal.show .modal-content', t: 'Mandarlo a las salas', x: 'Recién creado ofrece <b>replicarlo</b>: se marcan las salas y, donde no existe, se indican familia, mínimo y máximo. En la práctica no replico.',
          hacer: function () { window.Swal.close(); },
          listo: function () { return $('.modal.show .replicar-sala-row').length > 0; } },
        { sel: '#tabla_minmax', t: 'Mínimos y máximos', x: 'En <b>Min y Max</b> se elige la <b>sala</b> arriba: lo que se edite es de esa sala.',
          hacer: function () { $('.modal.show .modal-header [data-dismiss="modal"]').trigger('click'); window.Swal.close(); ir('min-max'); window.cargarMinMax(); },
          listo: function () { return $('#tabla_minmax .inp-minmax-min').length > 0 && !$('.swal2-popup:visible').length && !$('.modal.show').length; } },
        { sel: '#tabla_minmax tbody tr', t: 'Cambiar los valores', x: 'Se escribe directo en la fila, que queda marcada hasta guardar. <b>Vigente</b> también se puede cambiar con un clic.',
          hacer: function () { $('#tabla_minmax .inp-minmax-min').val(15).trigger('input').trigger('change'); $('#tabla_minmax .inp-minmax-max').val(30).trigger('input').trigger('change'); } },
        { sel: '.swal2-popup', t: 'Replicar a otras salas', x: '<b>Guardar cambios</b> graba las filas marcadas y después ofrece copiar esos valores a <b>otras salas</b>. En la práctica no replico.',
          hacer: function () { $('#btnGuardarMinMax').trigger('click'); },
          listo: function () { return $('.chk-minmax-replicar-sala').length > 0; },
          fiesta: '¡Min y Max guardados!' },
        { sel: '#tabla_precios', t: 'Precios', x: 'En <b>Precios</b> se busca el producto: se ven costo, ficha y los precios de cada lista. Todos los valores llevan IVA.',
          hacer: function () { window.Swal.close(); ir('precios'); window.cargarPrecios(); },
          listo: function () { return $('#tabla_precios .btn-editar-precios').length > 0; } },
        // el panel solo se abre si la pantalla de precios está completa; si no, se explica sobre el botón
        { sel: '#tabla_precios .btn-editar-precios', t: 'El panel de precios', x: '<b>Editar</b> abre todos sus precios: ficha, rangos de Librería Giorgio y de Durban, y las listas especiales. <b>Ojo:</b> cada uno indica en qué salas se graba. En la práctica no cambio ninguno.',
          hacer: function () {
              if (typeof window._acumuladosPanel !== 'function') return;
              this.sel = '#modal_precios .modal-content';
              $('#tabla_precios .btn-editar-precios')[0].click();
          },
          listo: function () { return typeof window._acumuladosPanel !== 'function' || $('#modal_precios').hasClass('show'); } },
        { sel: '.app-sidebar', t: '¡Listo! 📦', x: 'En el menú tienes además Código de barra, Listas de precio, Comparativa por sala e Imágenes: pídeme <b>Enséñame esta pantalla</b>. Era práctica: no se guardó nada.',
          hacer: function () { $('#modal_precios .modal-header [data-dismiss="modal"]').trigger('click'); },
          listo: function () { return !$('#modal_precios').hasClass('show'); } }
    ];

    window.VergarinGuion = {
        falsa: respuestaFalsa,
        requiere: '.sidebar-nav-item[data-section="mantenedor"]',
        pasos: PASOS,
        sinSalas: 'Tu cuenta no tiene acceso al mantenedor completo, así que no puedo hacer esta práctica.'
    };
})(window.jQuery);

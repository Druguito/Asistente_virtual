/* Recorridos "Enséñame" de Giorgito, por pantalla (la clave es el id del destino en AsistenteController).
 * Solo texto de ayuda: sin datos del negocio.
 *
 * Cada paso: t = título, x = explicación, sel = elemento a resaltar (opcional), zona = contenedor a resaltar.
 *   - Si el elemento no existe o no está a la vista (por permisos), el paso se SALTA.
 *   - despues: true  → es algo que aparece más adelante: se explica igual, sin resaltar.
 *   - sel: [a, b]    → se marca el primero de la lista que esté a la vista.
 *   - abre: selector → se hace clic para abrir una ventana de consulta (NUNCA algo que guarde); al salir del paso se cierra.
 *     sin: texto que se agrega si no hay qué abrir.
 *   - vista: botón que se activa para ese paso (y se vuelve al anterior después); espera: mientras exista, está cargando.
 *     sinVista: texto si ese botón no existe. soloSi: el paso solo aparece si existe ese elemento.
 *   - pulsa / hasta: si no existe "hasta", se aprieta "pulsa" una vez (solo botones de búsqueda).
 *   - sigue: [ids]   → desde este paso se puede seguir a otra guía: la primera de la lista que el usuario tenga permitida.
 */
// Pantallas que además tienen "modo práctica" (se abren con ?practica=1)
window.VERGARIN_PRACTICAS = { parte_crear: true, fc_crear: true, snc_crear: true, nc_crear: true, abastecimiento: true, sobres_docs: true, sobres_docs_recepcion: true, traza_docs: true, consistencia: true, mant_productos: true };

window.VERGARIN_RECORRIDOS = {

    flujo_partes: [
        { t: 'Flujo de Partes', x: 'Aquí está el camino completo de una compra: <b>Parte de Entrada → Factura → Solicitud de NC → Nota de Crédito</b>.' },
        { sel: 'a[href*="SobresController/vistaNotificaciones"]', zona: '.card', t: 'Sobres de envío', x: 'Los sobres de facturas por sala, con cuántos están pendientes.' },
        { sel: 'a[href*="ParteEntradaController/crear_parte_entrada"]', zona: '.row', t: 'Partes de Entrada', x: 'Es el primer paso, cuando llega la mercadería. <b>Crear</b> un parte, <b>Listar</b> las órdenes de compra que aún no tienen parte y ver <b>Reportes</b>.', sigue: ['parte_crear', 'oc_sin_parte', 'parte_reporte'] },
        { sel: 'a[href*="FacturaCompraController/crear_factura_compra"]', zona: '.row', t: 'Facturas de Compra', x: 'Con el parte hecho, viene la factura. Puedes crearla, ver los partes que aún no tienen factura y sacar reportes.', sigue: ['fc_crear', 'partes_sin_fc', 'fc_reporte'] },
        { sel: 'a[href*="Solicitud_NC_Controler/crear_solicitud_nota_credito"]', zona: '.row', t: 'Solicitud de Nota de Crédito', x: 'Cuando hay que reclamar algo de una factura, se hace la solicitud (SNC).', sigue: ['snc_crear', 'fc_sin_snc', 'snc_reporte'] },
        { sel: 'a[href*="NotaCreditoController/crear_factura_compra"]', zona: '.row', t: 'Nota de Crédito', x: 'Cuando llega la nota de crédito, se registra a partir de su solicitud.', sigue: ['nc_crear', 'parte_crear', 'oc_sin_parte', 'parte_reporte'] }
    ],

    parte_crear: [
        { sel: '.empresa-btn', zona: '.btn-group', t: '1. Elige la sala', x: 'Parte por aquí. Solo aparecen las salas donde puedes crear partes.' },
        { sel: '#ocCard', despues: true, t: '2. Órdenes de compra disponibles', x: 'Al elegir la sala aparece esta lista. Ajusta las fechas si no ves la tuya, y usa el botón verde para crear el parte desde esa orden.' },
        { sel: '#buscarFolio', zona: '.input-group', t: 'O búscala por folio', x: 'Escribe el folio de la orden de compra y presiona <b>Enter</b> o <b>Buscar</b>.' },
        { sel: '#btnAbrirSinOC', despues: true, t: '¿No hay orden de compra?', x: 'Con <b>Crear sin Previo</b> haces el parte a mano: RUT del proveedor, folio, fecha, sucursal y productos.' },
        { sel: '#infoCard', despues: true, t: '3. Revisa y genera', x: 'Confirma proveedor y total de la orden, y presiona <b>Generar Parte de Entrada</b>.' },
        { t: '4. La ventana del parte', x: 'A la izquierda están los productos de la orden y a la derecha lo que <b>entra</b> en el parte. Las cantidades deben ser <b>las que dice la factura</b> del proveedor, aunque haya llegado menos: la diferencia se descuenta después con la <b>SNC</b> y la <b>NC</b>. Puedes comentar cada producto.' },
        { t: 'Factura con 2 órdenes de compra', x: 'Escribe el folio de la segunda en <b>Agregar otra OC</b> y presiona el botón. Debe ser del mismo proveedor.' },
        { t: 'Producto que no está en la OC', x: 'Si la factura trae algo que no se pidió, agrégalo con el botón <b>Agregar Producto</b>, con la cantidad y el precio de la factura.' },
        { t: 'Diferencia de precio', x: 'Si la factura viene más cara que la OC por <b>$10 o menos por unidad</b>, cambia el <b>precio unitario</b> en la línea antes de pasarla. Si es por <b>más de $10 por unidad</b>, agrega en <b>Agregar Producto</b> el código especial <b>05036287 — Dif. precio OC</b>, con <b>cantidad 1</b> y como precio el <b>total de la diferencia</b>. Si son varios productos con diferencia, comunícate con <b>Compras</b>. Y si la factura viene <b>más barata</b> que la OC, informa al <b>departamento de Compras</b>.' },
        { t: '5. Guardar', x: 'Revisa folio, fecha y <b>sucursal</b> (es obligatoria) y presiona <b>Guardar Parte de Entrada</b>. Después anota en el <b>documento físico</b> (la factura en papel) <b>PE</b> y el <b>folio del parte</b> que muestra el aviso. ¡Listo! 📦', sigue: ['fc_crear', 'oc_sin_parte', 'parte_reporte'] }
    ],

    fc_crear: [
        { sel: '.empresa-btn', zona: '.btn-group', t: '1. Elige la sala', x: 'Al elegirla la pantalla se recarga y se habilita el buscador.' },
        { sel: '#buscarFolio', zona: '.input-group', t: '2. El folio del parte', x: 'Escribe el folio del <b>Parte de Entrada</b> (no el de la factura) y presiona <b>Enter</b> o <b>Buscar</b>. Si vienes desde "crear la factura" al guardar un parte, ya llega puesto.' },
        { sel: '#infoCard', despues: true, t: '3. La ventana de la factura', x: 'Se muestran los datos del proveedor y se abre la ventana de la factura. Los productos vienen del parte y <b>aquí no se editan</b>: la factura es la foto del parte: cualquier ajuste se hace <b>en el parte</b>, antes de guardar la factura.' },
        { t: 'Folio y fecha', x: 'Pon el <b>folio físico</b> y la <b>fecha</b> de la factura del proveedor. Al cambiar la fecha se calcula el <b>correlativo</b>; si queda vacío, escribe el período (AAAAMM) y presiona el botón de recalcular.' },
        { t: 'Tipo de pago', x: 'Viene de la orden de compra. Si el código no se reconoce aparece <b>Cambiar</b> para elegirlo; sin un tipo válido no se puede guardar.' },
        { t: 'Totales', x: '<b>Afecto, IVA y Total</b> deben calzar con la factura en papel. Como vienen del parte, es ahí donde se hacen los ajustes.' },
        { t: '4. Guardar y centralizar', x: 'Presiona <b>Guardar Factura de Compra</b> y anota en el <b>documento físico</b> el <b>correlativo</b> y el <b>período</b> con que quedó. Después puedes <b>Centralizar</b>, subir el PDF o la imagen y agregarla al <b>sobre</b> para Compras.', sigue: ['snc_crear', 'partes_sin_fc', 'fc_reporte'] }
    ],

    partes_sin_fc: [
        { sel: '#fecha_inicio', zona: '.input-group', t: 'El periodo', x: 'Elige desde y hasta, y presiona <b>Filtrar</b>.' },
        { sel: '.empresa-btn', zona: '.btn-group', t: 'La sala', x: 'El número de cada botón indica sus partes sin factura. Haz clic en una sala para verlos.' },
        { sel: '#tblPartes', despues: true, t: 'Partes sin factura', x: 'Son partes que todavía no tienen factura de compra. El <b>ojo</b> muestra el detalle.' },
        { sel: 'a[href*="FacturaCompraController/crear_factura_compra"]', despues: true, t: 'Crear la factura', x: 'Con <b>Crear Factura de Compra</b>, debajo de la lista, pasas a hacerla.', sigue: ['fc_crear', 'fc_reporte'] }
    ],

    fc_reporte: [
        { sel: '#fecha_inicio', zona: '.form-group', t: '1. El periodo', x: 'Desde y hasta qué fecha buscar.' },
        { sel: '#empresa', zona: '.form-group', t: '2. La sala', x: 'Solo aparecen las salas que puedes ver.' },
        { sel: '#btnFiltrar', t: '3. Buscar', x: 'Presiona <b>Buscar</b>.' },
        { sel: '#tblReporte', zona: '.card', t: 'Las facturas', x: 'En cada una puedes <b>ver el detalle</b>, descargar o previsualizar el PDF, centralizar, ver su archivo y su sobre, según tus permisos y el estado de la factura.' },
        { t: 'Sobres', x: 'Las facturas centralizadas se juntan en un <b>sobre</b> para enviarlas a Compras. El sobre se cierra al llegar a 20.' },
        { t: 'Eliminar o descentralizar', x: 'Si puedes crear en la sala, tienes <b>24 horas</b> desde que se creó. Después necesitas permiso. Con un documento posterior no se puede tocar.' }
    ],

    snc_crear: [
        { sel: '.empresa-btn', zona: '.btn-group', t: '1. Elige la sala', x: 'Al elegirla aparecen las facturas disponibles.' },
        { sel: '#ocCard', despues: true, t: '2. La factura', x: 'Usa <b>Crear SNC</b> en la lista (ajusta las fechas si no ves la tuya).' },
        { sel: '#buscarFolio', zona: '.input-group', t: 'O búscala por folio', x: 'Escribe el folio de la factura y presiona <b>Enter</b> o <b>Buscar</b>.' },
        { t: '3. Solo lo que se reclama', x: 'A la izquierda está la factura y a la derecha la solicitud. <b>Cambia la cantidad</b> por la que se reclama antes de pasar cada producto: viene puesta la cantidad completa.' },
        { t: 'Datos obligatorios', x: '<b>Sucursal</b>, <b>motivo</b> (si falta mercadería, <b>Corrige Monto</b>), <b>comentario</b>, <b>número de OT</b> y <b>transporte</b> (vienen en los documentos físicos que le llegan al jefe de sala). Sin ellos no se guarda.' },
        { t: '4. Guardar', x: 'Presiona <b>Guardar Solicitud NC</b>. Después anota en la <b>factura en papel</b> <b>SNC</b> y el folio que muestra el aviso. Cuando llegue la nota de crédito del proveedor, se registra a partir de esta solicitud.', sigue: ['nc_crear', 'fc_sin_snc', 'snc_reporte'] }
    ],

    fc_sin_snc: [
        { sel: '#fecha_inicio', zona: '.input-group', t: 'El periodo', x: 'Elige desde y hasta, y presiona <b>Filtrar</b>.' },
        { sel: '.empresa-btn', zona: '.btn-group', t: 'La sala', x: 'Haz clic en una sala para ver sus facturas.' },
        { sel: '#tblPartes', despues: true, t: 'Facturas sin SNC', x: 'Facturas que no tienen solicitud de nota de crédito. El <b>ojo</b> muestra el detalle.' },
        { sel: 'a[href*="Solicitud_NC_Controler/crear_solicitud_nota_credito"]', despues: true, t: 'Crear la solicitud', x: 'Con <b>Crear SNC</b>, debajo de la lista, pasas a hacerla.', sigue: ['snc_crear', 'snc_reporte'] }
    ],

    snc_reporte: [
        { sel: '#fecha_inicio', zona: '.form-group', t: '1. El periodo', x: 'Desde y hasta qué fecha buscar.' },
        { sel: '#empresa', zona: '.form-group', t: '2. La sala', x: 'Solo aparecen las salas que puedes ver.' },
        { sel: '#btnFiltrar', t: '3. Buscar', x: 'Presiona <b>Buscar</b>.' },
        { sel: '#tblReporte', zona: '.card', t: 'Las solicitudes', x: 'En cada una puedes <b>ver el detalle</b>, descargar el PDF, exportar a Excel y, si te corresponde, eliminarla.' },
        { sel: '#btnAbrirConsolidado', t: 'Consolidado por proveedor', x: 'Junta las solicitudes de un proveedor para enviarlas por correo.' },
        { t: 'Editar o eliminar', x: 'Si puedes crear en la sala, tienes <b>24 horas</b> desde que se creó. Después necesitas permiso. Con un documento posterior no se puede tocar.' }
    ],

    nc_crear: [
        { sel: '.empresa-btn', zona: '.btn-group', t: '1. Elige la sala', x: 'Al elegirla la pantalla se recarga y se habilita el buscador.' },
        { sel: '#buscarFolio', zona: '.input-group', t: '2. El folio de la solicitud', x: 'Escribe el folio de la <b>Solicitud de NC</b> y presiona <b>Enter</b> o <b>Buscar</b>.' },
        { sel: '#btnCrearNCSinSNC', t: '¿No hay solicitud?', x: 'Con <b>Crear NC sin SNC</b> eliges la factura y la solicitud se genera sola.' },
        { t: '3. La ventana de la nota', x: 'Los productos vienen de la solicitud y <b>aquí no se editan</b>. El <b>OT</b>, el <b>transporte</b> y el comentario llegan puestos desde ella.' },
        { t: 'Folio y fecha', x: 'Pon el <b>folio físico</b> y la <b>fecha</b> de la nota del proveedor. Al cambiar la fecha se calcula el <b>correlativo</b>; si queda vacío, escribe el período (AAAAMM) y recalcula.' },
        { t: '4. Guardar y centralizar', x: 'Revisa los totales y presiona <b>Guardar Nota de Crédito</b>. Después puedes <b>Centralizar</b>, subir el archivo y agregarla al <b>sobre</b>.', sigue: ['snc_sin_nc', 'nc_reporte'] }
    ],

    snc_sin_nc: [
        { sel: '#fecha_inicio', zona: '.input-group', t: 'El periodo', x: 'Elige desde y hasta, y presiona <b>Filtrar</b>.' },
        { sel: '.empresa-btn', zona: '.btn-group', t: 'La sala', x: 'Haz clic en una sala para ver sus solicitudes.' },
        { sel: '#tblPartes', despues: true, t: 'Solicitudes sin NC', x: 'Solicitudes que todavía esperan la nota de crédito del proveedor.' },
        { sel: 'a[href*="NotaCreditoController/crear_factura_compra"]', despues: true, t: 'Crear la nota', x: 'Con el botón de crear, debajo de la lista, pasas a registrarla.', sigue: ['nc_crear', 'nc_reporte'] }
    ],

    nc_reporte: [
        { sel: '#fecha_inicio', zona: '.form-group', t: '1. El periodo', x: 'Desde y hasta qué fecha buscar.' },
        { sel: '#empresa', zona: '.form-group', t: '2. La sala', x: 'Solo aparecen las salas que puedes ver.' },
        { sel: '#btnFiltrar', t: '3. Buscar', x: 'Presiona <b>Buscar</b>.' },
        { sel: '#tblReporte', zona: '.card', t: 'Las notas de crédito', x: 'En cada una puedes <b>ver el detalle</b> y, según tus permisos y su estado, centralizar, ver su archivo, agregarla a un sobre o eliminarla.' },
        { t: 'Eliminar o descentralizar', x: 'Si puedes crear en la sala, tienes <b>24 horas</b> desde que se creó. Después necesitas permiso.' }
    ],

    selector: [
        { t: 'El selector de módulos', x: 'Desde aquí se entra a todo. Te muestro <b>solo los módulos que tienes habilitados</b>. El botón <b>i</b> de cada tarjeta dice qué se puede hacer y qué permiso pide.' },
        { sel: 'a.selector-card-link[href$="/dashboard"]', t: 'Pulso de Sala', x: 'El resumen de cada sala: pendientes, compras, proveedores y abastecimiento.', sigue: ['pulso_sala'] },
        { sel: 'a.selector-card-link[href$="/bodega"]', t: 'Pulso de Bodega', x: 'Faltantes y sobrantes del abastecimiento Durban, y su facturación.' },
        { sel: 'a.selector-card-link[href$="/trazabilidad"]', t: 'Abastecimiento Durban', x: 'Las facturas de Durban hacia las salas: auditar, generar la orden de compra y la factura de abastecimiento.', sigue: ['abastecimiento'] },
        { sel: 'a.selector-card-link[href$="/flujo-partes"]', t: 'Flujo de Partes de Entrada', x: 'El camino de una compra: parte, factura, solicitud de nota de crédito y nota de crédito.', sigue: ['flujo_partes'] },
        { sel: 'a.selector-card-link[href$="/SobresDocumentosController"]', t: 'Sobre de Documentos', x: 'Envío y recepción de documentos varios, agrupados en sobres por sala.', sigue: ['sobres_docs'] },
        { sel: 'a.selector-card-link[href$="/trazabilidad-docs"]', t: 'Trazabilidad de Documentos', x: 'Busca un documento por folio y muestra la cadena orden de compra → parte → factura.', sigue: ['traza_docs'] },
        { sel: 'a.selector-card-link[href$="/mantenedor-config-docs"]', t: 'Config. Documentos', x: 'Los tipos de documento del sistema y su configuración.' },
        { sel: 'a.selector-card-link[href$="/ajuste"]', t: 'Ajustes de Inventario', x: 'Suma o resta de stock por sala, con su motivo.' },
        { sel: 'a.selector-card-link[href$="/test-consistencia"]', t: 'Test de Consistencia', x: 'Compara el saldo real con el teórico por sala y muestra las diferencias.', sigue: ['consistencia'] },
        { sel: 'a.selector-card-link[href$="/mantenedor-productos"]', t: 'Mantenedor de Productos', x: 'El maestro de artículos.', sigue: ['mant_productos'] },
        { t: '¿Dudas?', x: 'Escríbeme en el chat lo que quieres hacer y te llevo. Donde haya guía, te ofrezco <b>Enséñame</b>.' }
    ],

    pulso_sala: [
        { sel: '#salaRow', t: '1. La sala', x: 'Elige la sala: solo aparecen las que puedes ver. Si tienes más de una, <b>Consolidado</b> las suma.' },
        { sel: '.db-periodo-inline', t: '2. El periodo', x: 'Elige desde y hasta, o usa <b>Mes actual</b> y <b>Trimestre</b>. El botón de las flechas vuelve a cargar.' },
        { sel: '.db-stat-grid', t: '3. Los números del periodo', x: '<b>Compras</b> y <b>NC / rebajas</b> (con IVA), qué porcentaje de las compras son notas de crédito, y los <b>partes sin factura</b>.' },
        { sel: '#pendPanel', t: '4. Pendientes y alertas', x: 'Lo que falta cerrar: <b>OC sin parte</b>, <b>OC con recepción parcial</b>, <b>PE sin factura</b>, <b>PE sobrantes</b> (sin OC previa) y <b>SNC sin NC</b>. Al lado se ven los días; desde 15 se marcan en rojo.' },
        { sel: '#pendPanel', t: 'Ver el documento', x: 'Haz clic en una fila para ver su detalle. Con <b>Ver / Exportar</b> aparece la lista completa, para bajarla a PDF o Excel.' },
        { soloSi: '.db-sala-item.consolidado', vista: '.db-sala-item.consolidado', espera: '#pendPanel.db-panel-loading', sel: '.db-sala-item.consolidado', t: 'Te llevo al Consolidado', x: 'Junta las salas que puedes ver. Te cambio a esa vista porque ahí están todos los avisos al proveedor; al terminar vuelves a la sala en que estabas.' },
        { vista: '.db-sala-item.consolidado', espera: '#pendPanel.db-panel-loading', abre: '#pendBox .db-vertodos-pendiente[data-categoria="snc_sin_nc"]', sel: ['#sncEnvioPanel', '#modalDetalleLista .modal-content', '#pendPanel'], sin: 'Ahora no hay SNC pendientes en este periodo, así que no puedo abrir la lista.', sinVista: 'Como tienes una sola sala no te aparece el Consolidado: desde tu sala puedes avisar las SNC sin NC.', t: 'Avisar al proveedor', x: 'Si eres del área de <b>Compras</b>, desde esta lista puedes avisar al proveedor por correo las <b>SNC sin NC</b>.' },
        { soloSi: '.db-sala-item.consolidado', vista: '.db-sala-item.consolidado', espera: '#pendPanel.db-panel-loading', abre: '#pendBox .db-vertodos-pendiente[data-categoria="oc_parcial"]', sel: ['#sncEnvioPanel', '#modalDetalleLista .modal-content', '#pendPanel'], sin: 'Ahora no hay recepciones parciales en este periodo, así que no puedo abrir la lista.', t: 'Parciales y sobrantes', x: 'Solo en el <b>Consolidado</b> se avisa también de las <b>recepciones parciales</b> y de los <b>PE sobrantes</b>.' },
        { vista: '.db-sala-item.consolidado', espera: '#pendPanel.db-panel-loading', abre: '#pendBox .db-alert-row-clickable[data-tipo="OC"]', sel: ['#modalDocumento .db-btn-desactivar', '#modalDocumento .modal-content', '#pendPanel'], sin: 'Ahora no hay órdenes pendientes en este periodo, así que no puedo abrir una.', t: 'Dar de baja una línea', x: 'Cuando algo de una orden de compra ya no va a llegar, quien tiene permiso puede <b>desactivar</b> esa línea desde el detalle de la OC, indicando el motivo.' },
        { sel: '#provPanel', t: '5. Proveedores', x: 'A quiénes se les compró más en el periodo. <b>Ver todos</b> abre la lista completa.' },
        { sel: '#descartadosPanel', t: '6. Productos sin recepción', x: 'Lo que se dio de baja de las órdenes de compra porque no se va a recibir.' },
        { sel: '#abastPanel', t: '7. Abastecimiento', x: 'Las facturas de Durban hacia las salas. En una sala: total, pendientes de auditar, cuadradas y descuadradas (haz clic para verlas). En Durban: cuánto se emitió a cada destino.' }
    ],

    // Abastecimiento Durban. "abre" SOLO usa botones de consulta: Gen. O.C. y Corregir escriben al tiro y nunca se aprietan.
    abastecimiento: [
        { sel: '.ab-toolbar', t: 'Abastecimiento Durban', x: 'Sigue cada venta de Durban a las salas: <b>Nota de venta → Factura → Orden de compra → Factura de ingreso → Auditoría</b>.' },
        { sel: '.ab-field', t: '1. La sala', x: 'Solo aparecen las salas que puedes ver.' },
        { sel: '.ab-controls', t: '2. El rango', x: '<b>Hoy</b>, <b>7 días</b>, <b>30 días</b> o las fechas que quieras, y <b>Ver</b>.' },
        { pulsa: '#btnVer', hasta: '#tablaDatos', espera: '.ab-loader', sel: ['#kpis', '#contenido_total'], despues: true, t: '3. Los contadores', x: 'Notas de venta, sin orden de compra, sin factura de ingreso, por auditar y descuadradas. <b>Haz clic en uno</b> para filtrar la lista. (Apreté <b>Ver</b> por ti.)' },
        { espera: '.ab-loader', sel: ['#tablaDatos .avance', '#contenido_total'], despues: true, t: '4. El avance', x: 'Cada fila es una nota de venta. Los cinco puntos muestran en qué paso va; pon el mouse encima para ver cuál es.' },
        { espera: '.ab-loader', abre: '#tablaDatos a[onclick*="verDoc(\'nv\'"]', sel: ['#modal_doc .modal-content', '#contenido_total'], despues: true, sin: 'No hay notas de venta en este rango.', t: 'Ver un documento', x: 'Haz clic en el número de la <b>nota de venta</b>, la <b>factura</b> o la <b>NC</b> para ver su contenido.' },
        { espera: '.ab-loader', sel: ['#tablaDatos .btn_crear', '#tablaDatos thead th:nth-child(7)', '#contenido_total'], despues: true, t: '5. Orden de compra', x: 'Si falta, con permiso de crear aparece <b>Gen. O.C.</b> Ojo: la genera <b>al tiro</b>, así que yo no lo aprieto.' },
        { espera: '.ab-loader', abre: '#tablaDatos .btn_abast', sel: ['#modal_abastecimiento .modal-content', '#tablaDatos thead th:nth-child(8)', '#contenido_total'], despues: true, sin: 'Ahora no hay ninguna pendiente de factura de ingreso (o no tienes permiso para crearla).', t: '6. Factura de ingreso', x: 'Con <b>Gen. Fact. Abast.</b> se abre este formulario: folio físico, fecha, correlativo, tipo de pago y las líneas. Nada se ingresa hasta apretar <b>Guardar</b>.' },
        { espera: '.ab-loader', abre: '#tablaDatos a.btn_per2[onclick*="auditarDoc("]', sel: ['#modal_auditar .modal-content', '#tablaDatos thead th:nth-child(10)', '#contenido_total'], despues: true, sin: 'Ahora no hay documentos por auditar (o no tienes permiso para auditar).', t: '7. Auditar la recepción', x: 'Se anota cuánto <b>se recibió</b> de cada producto (con − y + o en 0), se puede <b>agregar</b> uno que no venía y dejar un <b>comentario</b>. Si faltó algo, al guardar te ofrece generar la <b>SNC</b>.' },
        { espera: '.ab-loader', abre: '#tablaDatos a[onclick*="verDocAuditado("]', sel: ['#modal_auditado .modal-content', '#tablaDatos thead th:nth-child(10)', '#contenido_total'], despues: true, sin: 'Todavía no hay documentos auditados en este rango.', t: '8. Lo ya auditado', x: '<b>Cuadrado</b> es que llegó conforme; <b>Descuadrado</b>, que hubo diferencias. Haz clic en la etiqueta para ver el detalle.' },
        { espera: '.ab-loader', abre: '#tablaDatos a.btn_incompleto[onclick*="VBDocAuditado("]', sel: ['#modal_vb .modal-content', '#tablaDatos .btn_incompleto', '#tablaDatos thead th:nth-child(10)', '#contenido_total'], despues: true, sin: 'Ahora no hay descuadradas por revisar (o no tienes permiso de visto bueno).', t: 'Visto bueno', x: 'Quien tiene ese permiso revisa las <b>descuadradas</b> y clasifica el error: de <b>sala</b>, de <b>bodega</b> u otro.' },
        { espera: '.ab-loader', sel: ['#tablaDatos .corregir', '#tablaDatos thead th:nth-child(11)', '#contenido_total'], despues: true, t: 'Columna Error', x: 'Si el folio de la factura de ingreso no coincide con el de Durban, aparece <b>Corregir</b>. Cambia el dato <b>al tiro</b>, así que yo no lo aprieto.' }
    ],

    sobres_docs: [
        { sel: '.neu-stat-row', t: 'Sobre de Documentos', x: 'Para mandar papeles que no están en el sistema. Arriba: sobres abiertos, por enviar y recibidos.' },
        { sel: '.neu-sala-selector', t: '1. Tu sala', x: 'Elige la sala. El número es lo que hay en sobres abiertos.' },
        { pulsa: '.btn-sala-doc', hasta: '.btn-sala-doc.active', sel: ['#panelSobreAbierto .row', '.neu-sala-selector'], despues: true, t: '2. Agregar documentos', x: 'Elige el <b>tipo</b> y completa <b>referencia</b> o <b>descripción</b> (al menos una). (Elegí una sala por ti.)' },
        { sel: ['#listaDocumentosSobre', '.neu-sala-selector'], despues: true, t: '3. Lo que va en el sobre', x: 'Aquí se ve lo agregado; la <b>X</b> lo quita. Al llegar a <b>20</b> el sobre se cierra solo.' },
        { sel: ['#btnEnviarSobre', '.neu-sala-selector'], despues: true, t: '4. Enviar', x: 'Con <b>Enviar sobre</b> se pide <b>con quién</b> se manda.' },
        { sel: ['#panelSobresCerrados', '#panelSobreAbierto', '.neu-sala-selector'], despues: true, t: 'Cerrados sin enviar', x: 'Si hay sobres cerrados que no se han enviado, aparecen abajo para verlos y enviarlos.' },
        { sel: ['#panelSobresRecibidos', '#panelSobreAbierto', '.neu-sala-selector'], despues: true, t: 'Recibidos', x: 'Los sobres que ya llegaron, con quién los recibió y si hubo diferencias.' },
        { sel: '.neu-recepcion-banner', t: 'Recepción central', x: 'Tienes acceso a recibir los sobres de todas las salas.', sigue: ['sobres_docs_recepcion'] }
    ],

    // "abre" solo abre ventanas de consulta o formularios vacíos; nunca confirma nada
    sobres_docs_recepcion: [
        { sel: '.neu-stat-row', t: 'Recepción central', x: 'Cuántos sobres hay por revisar, revisados y en total.' },
        { sel: '#filtroEstado', zona: '.neu-card', t: '1. Filtrar', x: 'Pendientes, recibidos conforme, inconformes, completados o todos.' },
        { sel: '#tblNotificaciones', zona: '.neu-card', t: '2. Los sobres', x: 'Cada uno con su sala, quién lo envió y con quién venía.' },
        { abre: '#tblNotificaciones button[title="Ver detalle"]', sel: ['.swal2-popup', '#tblNotificaciones'], sin: 'Ahora no hay sobres en la lista.', t: 'Ver el contenido', x: 'El <b>ojo</b> muestra los documentos que trae.' },
        { abre: '#tblNotificaciones button[title="Confirmar recepción"]', sel: ['#modalRecibir .modal-content', '#tblNotificaciones'], sin: 'Ahora no hay sobres pendientes (o filtra por Pendientes).', t: '3. Recibir', x: 'Con el <b>✓</b> se revisa documento por documento. Todo marcado es <b>conforme</b>; si desmarcas algo es <b>inconforme</b> y el comentario es obligatorio.' },
        { abre: '#tblNotificaciones button[title="Completar sobre"]', sel: ['#modalCompletarSobre .modal-content', '#tblNotificaciones'], sin: 'Ahora no hay sobres inconformes a la vista (se ven con el filtro Todos o Inconformes).', t: 'Completar un inconforme', x: 'Cuando llega lo que faltaba, se marca aquí y el sobre queda <b>completado</b>.' },
        { abre: '#btnAbrirDocumentoSuelto', sel: ['#modalDocumentoSuelto .modal-content', '#btnAbrirDocumentoSuelto'], t: 'Documento suelto', x: 'Para papeles que llegan <b>sin sobre</b>: sala, tipo y referencia o descripción.' },
        { sel: '.btn-sala-suelta-doc', zona: '.neu-card', t: 'Los sueltos recibidos', x: 'Elige una sala para ver lo que se recibió así.' },
        { sel: '#listaTiposDocumento', zona: '.neu-card', t: 'Tipos de documento', x: 'Los tipos que aparecen al armar un sobre. Se agregan, se quitan y se ordenan arrastrando.' }
    ],

    // Trazabilidad de Documentos. "abre" solo abre el detalle (consulta)
    traza_docs: [
        { sel: '.search-card', t: 'Trazabilidad de Documentos', x: 'Busca un documento y muestra toda su historia: de dónde viene y en qué terminó.' },
        { sel: '.cselect[data-for="inputEmpresa"]', t: '1. La empresa', x: 'La sala donde está el documento. Solo aparecen las que puedes ver.' },
        { sel: '.cselect[data-for="inputFlujo"]', t: '2. El flujo', x: '<b>Compra</b> o <b>Venta</b>. Los documentos de venta son solo de consulta.' },
        { sel: '.cselect[data-for="inputTipo"]', t: '3. El tipo', x: 'Qué documento quieres buscar. Se puede escribir para filtrar.' },
        { sel: '#inputFolio', t: '4. El folio', x: 'Si lo sabes, escríbelo. Si lo dejas vacío, el botón pasa a <b>Listar</b>.' },
        { sel: '#btnBuscar', t: '5. Buscar o listar', x: '<b>Listar</b> muestra los de los últimos 30 días; al hacer clic en uno se arma su cadena.' },
        { sel: ['#swimlane-container', '#btnBuscar'], despues: true, t: 'La cadena', x: 'Cada columna es un paso: orden de compra, parte, factura, solicitud y nota de crédito. En abastecimiento aparecen además la nota de venta y la factura de Durban.' },
        { sel: ['.doc-card', '#btnBuscar'], despues: true, t: 'Editable o bloqueado', x: 'Cada tarjeta dice si se puede editar; si está bloqueada, pon el mouse encima para ver el motivo.' },
        { abre: '.doc-card[onclick]', sel: ['#modalDetalleDoc .modal-content', '#btnBuscar'], despues: true, sin: 'Todavía no has buscado nada: busca un documento y vuelve a pedirme la guía.', t: 'El detalle', x: 'Haz clic en una tarjeta: datos, productos, <b>PDF</b>, <b>Excel</b>, la <b>bitácora</b> de cambios y, si te corresponde, <b>Editar</b>.' }
    ],

    // Test de Consistencia. "Corregir Inventario" solo se marca: nunca se aprieta ni se abre su confirmación
    consistencia: [
        { sel: '.tc-card-top', t: 'Test de Consistencia', x: 'Compara el saldo que dice el sistema con el que resulta de sumar los documentos que mueven inventario.' },
        { sel: '#selSala', t: '1. La sala', x: 'Solo aparecen las salas que puedes ver.' },
        { sel: '#btnEjecutar', t: '2. Ejecutar', x: 'Con <b>Ejecutar test</b> recalcula todo. Puede tardar.' },
        { sel: ['#resumenWrap', '#btnEjecutar'], despues: true, t: '3. El resumen', x: 'Productos revisados, cuántos tienen diferencia y cuántos cuadran.' },
        { sel: ['#tablaProductos', '#btnEjecutar'], despues: true, t: '4. Las diferencias', x: '<b>Auto</b> se puede corregir solo. <b>Manual</b> es un producto con serie o con datos ambiguos: se revisa a mano.' },
        { abre: '#tablaProductos tbody tr', sel: ['#modalDetalle .modal-content', '#btnEjecutar'], despues: true, sin: 'Todavía no hay resultados: elige la sala, ejecuta el test y vuelve a pedirme la guía.', t: '5. El historial', x: 'Haz clic en una fila para ver los últimos documentos del producto y el saldo acumulado.' },
        { sel: ['#btnCorregir', '#btnEjecutar'], despues: true, t: 'Corregir Inventario', x: '<b>Cuidado:</b> deja el saldo real igual al teórico en <b>todos</b> los productos Auto de la sala. Pide confirmación mostrando la lista: revísala antes. Yo no lo aprieto.' }
    ],

    // Mantenedor de Productos: recorre el menú. "abre" solo abre el formulario de alta, vacío
    mant_productos: [
        { sel: '.app-sidebar', t: 'Mantenedor de Productos', x: 'El maestro de artículos. Te muestro cada sección del menú que tengas habilitada.' },
        { soloSi: '.sidebar-nav-item[data-section="dashboard"]', vista: '.sidebar-nav-item[data-section="dashboard"]', sel: [, '.page-section.active', '.sidebar-nav-item[data-section="dashboard"]'], despues: true, t: 'Dashboard', x: 'Un resumen del catálogo.' },
        { soloSi: '.sidebar-nav-item[data-section="mantenedor"]', vista: '.sidebar-nav-item[data-section="mantenedor"]', sel: ['#filtro_texto', '.page-section.active', '.sidebar-nav-item[data-section="mantenedor"]'], despues: true, t: 'Mantenedor', x: 'Alta y edición de productos: busca por código o descripción y filtra por familia y vigencia.' },
        { soloSi: 'button[onclick="abrirModalNuevo()"]', vista: '.sidebar-nav-item[data-section="mantenedor"]', abre: 'button[onclick="abrirModalNuevo()"]', sel: ['#modalProd .modal-content', '.sidebar-nav-item[data-section="mantenedor"]'], despues: true, t: 'Producto nuevo', x: 'Para crear: tipo, subtipo y unidad de medida generan el código; además descripción, familia, marca y códigos de barra.' },
        { soloSi: '.sidebar-nav-item[data-section="min-max"]', vista: '.sidebar-nav-item[data-section="min-max"]', sel: ['#filtro_minmax_sala', '.page-section.active', '.sidebar-nav-item[data-section="min-max"]'], despues: true, t: 'Min y Max', x: 'Elige la <b>sala</b>, edita en la fila y presiona <b>Guardar cambios</b>; después puedes replicar a otras salas.' },
        { soloSi: '.sidebar-nav-item[data-section="precios"]', vista: '.sidebar-nav-item[data-section="precios"]', sel: ['#filtro_precios_texto', '.page-section.active', '.sidebar-nav-item[data-section="precios"]'], despues: true, t: 'Precios', x: 'Busca el producto y entra con <b>Editar</b>. Todos los valores llevan IVA, y cada precio indica en qué salas se graba.' },
        { soloSi: '.sidebar-nav-item[data-section="listas-precio"]', vista: '.sidebar-nav-item[data-section="listas-precio"]', sel: ['#filtro_lista_precio', '.page-section.active', '.sidebar-nav-item[data-section="listas-precio"]'], despues: true, t: 'Listas de precio', x: 'Las listas de los proveedores: buscar por lista o por producto.' },
        { soloSi: '.sidebar-nav-item[data-section="codigo-barra"]', vista: '.sidebar-nav-item[data-section="codigo-barra"]', sel: ['#filtro_codbar', '.page-section.active', '.sidebar-nav-item[data-section="codigo-barra"]'], despues: true, t: 'Código de barra', x: 'Escribe o escanea un código y te dice de qué producto es.' },
        { soloSi: '.sidebar-nav-item[data-section="comparativa-sala"]', vista: '.sidebar-nav-item[data-section="comparativa-sala"]', sel: ['#filtro_comparativa', '.page-section.active', '.sidebar-nav-item[data-section="comparativa-sala"]'], despues: true, t: 'Comparativa por sala', x: 'Compara un producto o una sala completa contra las demás, y replica lo que falte.' },
        { soloSi: '.sidebar-nav-item[data-section="imagenes"]', vista: '.sidebar-nav-item[data-section="imagenes"]', sel: ['#img_codigo_producto', '.page-section.active', '.sidebar-nav-item[data-section="imagenes"]'], despues: true, t: 'Imágenes', x: 'Las fotos de los productos: buscar, subir, copiar y recuperar de la papelera.' },
        { soloSi: '.sidebar-nav-item[data-section="bitacora"]', vista: '.sidebar-nav-item[data-section="bitacora"]', sel: ['#tabla_bitacora', '.page-section.active', '.sidebar-nav-item[data-section="bitacora"]'], despues: true, t: 'Bitácora', x: 'Quién cambió qué en el mantenedor.' },
    ],

    oc_sin_parte: [
        { sel: '#fecha_inicio', zona: '.input-group', t: 'El periodo', x: 'Elige desde y hasta, y presiona <b>Filtrar</b>.' },
        { sel: '.empresa-btn', zona: '.btn-group', t: 'La sala', x: 'El número de cada botón indica sus órdenes pendientes. Haz clic en una sala para verlas.' },
        { sel: '#tblPartes', despues: true, t: 'Órdenes sin parte', x: 'Son compras que todavía no tienen parte de entrada. El <b>ojo</b> muestra los productos de la orden.' },
        { sel: 'a[href*="ParteEntradaController/crear_parte_entrada"]', despues: true, t: 'Crear el parte', x: 'Con <b>Crear Parte de Entrada</b>, debajo de la lista, pasas a hacerlo.', sigue: ['parte_reporte'] }
    ],

    parte_reporte: [
        { sel: '#fecha_inicio', zona: '.form-group', t: '1. El periodo', x: 'Desde y hasta qué fecha buscar.' },
        { sel: '#empresa', zona: '.form-group', t: '2. La sala', x: 'Solo aparecen las salas que puedes ver.' },
        { sel: '#btnFiltrar', t: '3. Buscar', x: 'Presiona <b>Buscar</b> (o Enter).' },
        { sel: '#tblReporte', zona: '.card', t: 'Los partes', x: 'En cada uno puedes <b>ver el detalle</b>, descargar o previsualizar el PDF, bajar el Excel y, si te corresponde, eliminarlo.' },
        { t: 'En el detalle', x: 'Puedes <b>imprimir</b>, revisar el historial de modificaciones y, si tienes permiso, <b>editar</b> el parte.' },
        { t: 'Editar o eliminar', x: 'Si puedes crear en la sala, tienes <b>24 horas</b> desde que se creó. Después necesitas permiso de esa sala. Si ya está centralizado o tiene un documento posterior, no se puede tocar.' }
    ]
};

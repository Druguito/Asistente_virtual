<?php
namespace App\Controllers;

/**
 * Giorgito en todo el sistema.
 *
 * REGLA: Giorgito nunca entrega algo que el usuario no pueda ver por su cuenta.
 * El filtro de permisos se hace AQUÍ, en el servidor: al navegador solo llegan los
 * destinos permitidos (lo demás no viaja, ni oculto).
 *
 * Por ahora solo orienta y lleva a las pantallas: no consulta datos del negocio.
 * Si más adelante responde con datos, cada consulta debe validar aquí módulo Y sala.
 *
 * Para sumar un destino: una línea en destinos() con la MISMA regla de acceso que usa la pantalla.
 */
class AsistenteController extends BaseController
{
    private function logueado(): bool
    {
        return \Config\Services::session()->get('login') !== null;
    }

    /** GET: destinos que este usuario puede abrir. */
    public function mapa()
    {
        if (!$this->logueado()) {
            return $this->response->setStatusCode(401)->setJSON(['ok' => false]);
        }
        helper('permisos');
        $quien = substr(md5('vergarin' . \Config\Services::session()->get('login')), 0, 12);
        $nombre = $this->nombreDePila(); // antes de cerrar la sesión: se guarda ahí
        session_write_close();

        $out = [];
        foreach ($this->destinos() as $d) {
            if (!$d['puede']) continue;
            unset($d['puede']);
            $out[] = $d;
        }
        return $this->response->setJSON(['ok' => true, 'destinos' => $out, 'quien' => $quien, 'nombre' => $nombre]);
    }

    /**
     * Nombre de pila de quien está conectado, para saludarlo. Sale de RRHH (campos separados);
     * users.name viene "Apellido Apellido Nombre" y no sirve. Si no se encuentra, vacío.
     * Se consulta una vez por sesión.
     */
    private function nombreDePila(): string
    {
        $session = \Config\Services::session();
        $guardado = $session->get('vergarin_pila');
        if ($guardado !== null) return (string) $guardado;

        $completo = (new \App\Models\UserModel())->obtenerNombreTrabajador($session->get('idTrabajador'));
        $pila = $completo ? explode(' ', trim($completo))[0] : '';
        $session->set('vergarin_pila', $pila);
        return $pila;
    }

    /** POST: anota lo que no entendió o una respuesta marcada como "no era esto". */
    public function registrar()
    {
        if (!$this->logueado()) {
            return $this->response->setStatusCode(401)->setJSON(['ok' => false]);
        }
        $usuario = (string) \Config\Services::session()->get('login');
        session_write_close();

        $texto = mb_substr(trim((string) $this->request->getPost('texto')), 0, 300, 'UTF-8');
        $tipo  = $this->request->getPost('tipo') === 'no_util' ? 'no_util' : 'no_entendida';
        $resp  = substr((string) $this->request->getPost('respuesta'), 0, 30);
        if ($texto === '') return $this->response->setJSON(['ok' => false]);

        try {
            $db = \Config\Database::connect(ENVIRONMENT === 'development' ? 'sys_partes_qa' : 'sys_partes');
            $db->table('public.asistentevirtual_pregunta')->insert([
                'texto' => $texto, 'tipo' => $tipo, 'respuesta' => $resp !== '' ? $resp : null, 'usuario' => $usuario,
            ]);
        } catch (\Throwable $e) {
            log_message('error', 'asistente registrar: ' . $e->getMessage());
            return $this->response->setJSON(['ok' => false]);
        }
        return $this->response->setJSON(['ok' => true]);
    }

    private function esSuperAdmin(): bool
    {
        $p = \Config\Services::session()->get('permisos');
        return isset($p['superAdmin']) && $p['superAdmin'] === true;
    }

    /** ¿Tiene alguna de estas acciones con 'ver'? */
    private function algunaAccion(array $nombres): bool
    {
        foreach ($nombres as $n) {
            if (tieneAccion($n, 'ver')) return true;
        }
        return false;
    }

    private function destino(bool $puede, string $id, string $titulo, string $ruta, array $claves, string $ayuda): array
    {
        return ['puede' => $puede, 'id' => $id, 'titulo' => $titulo, 'ruta' => $ruta, 'claves' => $claves, 'ayuda' => $ayuda];
    }

    private function destinos(): array
    {
        $sa = $this->esSuperAdmin();

        $parteVer   = tienePermisoFlujo('PARTE', 'ver');
        $parteCrear = tienePermisoFlujo('PARTE', 'crear');
        $snc        = tieneAccion('FLUJO_SNC', 'ver');
        $nc         = tieneAccion('FLUJO_NC', 'ver');

        // Pulso de Sala: cualquier DASHBOARD_* distinto de BODEGA (igual que el selector)
        $pulsoSala = count(array_diff(getUbicacionesPorFlujo('DASHBOARD', 'ver'), ['BODEGA'])) > 0;
        // Abastecimiento: mismas acciones por sala que TrazabilidadController (TRAZABILIDAD_DOC es otro módulo)
        $abast = $this->algunaAccion(['TRAZABILIDAD_TODAS', 'TRAZABILIDAD_CAMILO', 'TRAZABILIDAD_CARRERA', 'TRAZABILIDAD_TEMUCO',
            'TRAZABILIDAD_TUCAPEL', 'TRAZABILIDAD_SP', 'TRAZABILIDAD_CORONEL', 'TRAZABILIDAD_CHILLAN']);

        return [
            $this->destino(true, 'selector', 'Selector de módulos', '',
                ['inicio', 'selector', 'modulos', 'cambiar modulo', 'menu principal'],
                'Es la pantalla principal, donde eliges el módulo.'),
            $this->destino($pulsoSala, 'pulso_sala', 'Pulso de Sala', 'dashboard',
                ['pulso sala', 'dashboard sala', 'pendientes sala', 'proveedores', 'montos'],
                'Dashboard por sala: pendientes, montos y proveedores.'),
            $this->destino(tieneAccion('DASHBOARD_BODEGA', 'ver'), 'pulso_bodega', 'Pulso de Bodega', 'bodega',
                ['pulso bodega', 'bodega', 'faltante', 'sobrante', 'facturar compra durban'],
                'Faltantes y sobrantes del abastecimiento Durban, y su facturación.'),
            $this->destino($abast, 'abastecimiento', 'Abastecimiento Durban', 'trazabilidad',
                ['abastecimiento', 'auditar', 'auditoria', 'orden de compra durban', 'factura durban'],
                'Facturas de Durban hacia las salas: auditar, generar OC y factura de abastecimiento.'),
            $this->destino(tieneAccion('TRAZABILIDAD_DOC', 'ver'), 'traza_docs', 'Trazabilidad de Documentos', 'trazabilidad-docs',
                ['trazabilidad documentos', 'cadena documento', 'rastrear documento', 'seguir documento'],
                'La cadena OC → Parte → Factura de un documento.'),

            $this->destino($parteVer, 'flujo_partes', 'Flujo de Partes', 'flujo-partes',
                ['flujo partes', 'menu partes', 'partes de entrada'],
                'El menú de partes, facturas, solicitudes y notas de crédito.'),
            $this->destino($parteCrear, 'parte_crear', 'Crear parte de entrada', 'ParteEntradaController/crear_parte_entrada',
                ['crear parte', 'nuevo parte', 'ingresar parte', 'hacer parte', 'recepcionar mercaderia'],
                'Para ingresar un parte de entrada, con o sin orden de compra.'),
            $this->destino($parteVer, 'oc_sin_parte', 'OC sin parte', 'ParteEntradaController/index',
                ['oc sin parte', 'orden de compra pendiente', 'ordenes sin parte'],
                'Órdenes de compra que todavía no tienen parte de entrada, por sala.'),
            $this->destino($parteVer, 'parte_reporte', 'Reporte de partes', 'ParteEntradaController/reporte',
                ['reporte partes', 'buscar parte', 'ver parte', 'imprimir parte'],
                'Busca partes de entrada y revisa su detalle.'),

            $this->destino($parteCrear, 'fc_crear', 'Crear factura de compra', 'FacturaCompraController/crear_factura_compra',
                ['crear factura', 'nueva factura', 'ingresar factura', 'factura de compra'],
                'Para ingresar una factura de compra.'),
            $this->destino($parteVer, 'partes_sin_fc', 'Partes sin factura', 'FacturaCompraController/index',
                ['partes sin factura', 'parte pendiente factura', 'falta factura'],
                'Partes de entrada que aún no tienen factura, por sala.'),
            $this->destino($parteVer, 'fc_reporte', 'Reporte de facturas', 'FacturaCompraController/reporte_factura',
                ['reporte factura', 'buscar factura', 'ver factura', 'imprimir factura'],
                'Busca facturas de compra y revisa su detalle.'),

            $this->destino($parteCrear && $snc, 'snc_crear', 'Crear solicitud de nota de crédito', 'Solicitud_NC_Controler/crear_solicitud_nota_credito',
                ['crear solicitud', 'crear snc', 'nueva snc', 'solicitud nota de credito', 'pedir nota de credito'],
                'Para pedir una nota de crédito sobre una factura.'),
            $this->destino($parteVer && $snc, 'fc_sin_snc', 'Facturas sin SNC', 'Solicitud_NC_Controler/index',
                ['facturas sin snc', 'factura sin solicitud'],
                'Facturas que no tienen solicitud de nota de crédito.'),
            $this->destino($parteVer && $snc, 'snc_reporte', 'Reporte de SNC', 'Solicitud_NC_Controler/reporte',
                ['reporte snc', 'buscar snc', 'ver snc', 'reporte solicitud'],
                'Busca solicitudes de nota de crédito.'),

            $this->destino($parteCrear && $nc, 'nc_crear', 'Crear nota de crédito', 'NotaCreditoController/crear_factura_compra',
                ['crear nota de credito', 'crear nc', 'nueva nc', 'ingresar nc'],
                'Para ingresar una nota de crédito.'),
            $this->destino($parteVer && $nc, 'snc_sin_nc', 'Solicitudes sin NC', 'NotaCreditoController/index',
                ['solicitudes sin nc', 'snc sin nc', 'snc pendiente'],
                'Solicitudes que todavía esperan su nota de crédito, por sala.'),
            $this->destino($parteVer && $nc, 'nc_reporte', 'Reporte de NC', 'NotaCreditoController/reporte_factura',
                ['reporte nc', 'reporte nota de credito', 'buscar nc', 'ver nota de credito'],
                'Busca notas de crédito.'),

            $this->destino($parteVer, 'sobres_envio', 'Sobres de envío', 'SobresController/vistaNotificaciones',
                ['sobres envio', 'sobre factura', 'enviar sobre', 'recibir sobre'],
                'Envío y recepción de facturas y notas por sala.'),
            $this->destino($parteVer || tieneAccion('SOBREDOC_RECEPCION', 'ver'), 'sobres_docs', 'Sobre de documentos', 'SobresDocumentosController',
                ['sobre documentos', 'documentos varios', 'enviar documento'],
                'Documentos varios agrupados en sobres por sala.'),
            $this->destino((bool) tieneAccion('SOBREDOC_RECEPCION', 'ver'), 'sobres_docs_recepcion', 'Recepción de sobre de documentos', 'SobresDocumentosController/recepcion',
                ['recibir documentos', 'recepcion documentos', 'recibir sobre documentos', 'documento suelto'],
                'Recepción central de los sobres de documentos.'),

            $this->destino(tieneAccion('MANT_PRODUCTOS', 'ver'), 'mant_productos', 'Mantenedor de productos', 'mantenedor-productos',
                ['mantenedor productos', 'producto', 'precio', 'codigo de barra', 'imagen producto', 'minimo maximo'],
                'El maestro de artículos.'),
            $this->destino($parteVer, 'consistencia', 'Test de consistencia', 'test-consistencia',
                ['test consistencia', 'saldo teorico', 'stock descuadrado', 'inventario no calza'],
                'Compara el saldo real con el teórico por sala.'),
            $this->destino($sa, 'ajuste', 'Ajustes de inventario', 'ajuste',
                ['ajuste inventario', 'ajustar stock', 'sumar stock', 'restar stock'],
                'Suma o resta stock por sala.'),
            $this->destino($sa, 'config_docs', 'Configuración de documentos', 'mantenedor-config-docs',
                ['configuracion documentos', 'tipos de documento'],
                'Tipos de documento por sala.'),
        ];
    }
}

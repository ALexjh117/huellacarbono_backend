import { CentrosFormacionController } from '#controllers/centros_formacion_controller'
import RegionalesController from '#controllers/centros_formacion_controller'
import { middleware } from '#start/kernel'
import router from '@adonisjs/core/services/router'
import { controllers } from '#generated/controllers'

const AccessTokensController = () => import('#controllers/access_tokens_controller')
const AsistenteLexicoController = () => import('#controllers/asistente_lexico_controller')
const AsistenteNoReconocidosController = () =>
  import('#controllers/asistente_no_reconocidos_controller')
const CalculosCarbonoController = () => import('#controllers/calculos_carbono_controller')
const DatosActividadCarbonoController = () =>
  import('#controllers/datos_actividad_carbono_controller')
const EstadisticasCarbonoController = () => import('#controllers/estadisticas_carbono_controller')
const ActividadesController = () => import('#controllers/actividades_controller')
const TiposAguaController = () => import('#controllers/tipos_agua_controller')
const ComponentesHidricosController = () => import('#controllers/componentes_hidricos_controller')
const AlcancesEmisionController = () => import('#controllers/alcances_emision_controller')
const CatalogoEmisionController = () => import('#controllers/catalogo_emision_controller')
const FactoresEmisionController = () => import('#controllers/factores_emision_controller')
const ImportacionesFactorController = () => import('#controllers/importaciones_factor_controller')
const MetodologiasController = () => import('#controllers/metodologias_controller')
const OrganizacionesController = () => import('#controllers/organizaciones_controller')
const PeriodosMedicionController = () => import('#controllers/periodos_medicion_controller')
const ParametrosHidricosController = () => import('#controllers/parametros_hidricos_controller')
const CriteriosCalidadHidricosController = () =>
  import('#controllers/criterios_calidad_hidricos_controller')
const DatosHidricosController = () => import('#controllers/datos_hidricos_controller')
const ProductosHidricosController = () => import('#controllers/productos_hidricos_controller')
const FactoresHidricosProductosController = () =>
  import('#controllers/factores_hidricos_productos_controller')
const CalculosHidricosController = () => import('#controllers/calculos_hidricos_controller')
const SeguimientoHidricoController = () => import('#controllers/seguimiento_hidrico_controller')
const DatosHidricosProductosController = () =>
  import('#controllers/datos_hidricos_productos_controller')
const ProcesosController = () => import('#controllers/procesos_controller')
const PermissionsController = () => import('#controllers/permissions_controller')
const ProfileController = () => import('#controllers/profile_controller')
const RolesController = () => import('#controllers/roles_controller')
const SedesController = () => import('#controllers/sedes_controller')
const TerritorioController = () => import('#controllers/territorio_controller')
const UsersController = () => import('#controllers/users_controller')
const RegistroActividadController = () => import('#controllers/registro_actividad_controller')

router.get('/', () => {
  return { hello: 'world' }
})

router
  .group(() => {
    router
      .group(() => {
        router.post('login', [AccessTokensController, 'store']).as('login')
      })
      .prefix('auth')
      .as('auth')

    router
      .group(() => {
        router.get('profile', [ProfileController, 'show']).as('show')
        router.post('logout', [AccessTokensController, 'destroy']).as('logout')
      })
      .prefix('account')
      .as('account')
      .use(middleware.auth())
      .use(middleware.account())

    router
      .group(() => {
        router
          .get('options', [UsersController, 'options'])
          .as('options')
          .use(middleware.permission('usuario.ver'))
        router
          .get('/', [UsersController, 'index'])
          .as('index')
          .use(middleware.permission('usuario.ver'))
        router
          .post('/', [UsersController, 'store'])
          .as('store')
          .use(middleware.permission('usuario.crear'))
        router
          .put(':id/roles', [UsersController, 'syncRoles'])
          .as('roles')
          .use(middleware.permission('usuario.editar'))
        router
          .get(':id', [UsersController, 'show'])
          .as('show')
          .use(middleware.permission('usuario.ver'))
        router
          .patch(':id', [UsersController, 'update'])
          .as('update')
          .use(middleware.permission('usuario.editar'))
      })
      .prefix('users')
      .as('users')
      .use(middleware.auth())
      .use(middleware.account())

    router
      .group(() => {
        router
          .get('/', [RolesController, 'index'])
          .as('index')
          .use(middleware.permission('rol.ver'))
        router
          .post('/', [RolesController, 'store'])
          .as('store')
          .use(middleware.permission('rol.crear'))
        router
          .put(':id/permissions', [RolesController, 'syncPermissions'])
          .as('permissions')
          .use(middleware.permission('rol.editar'))
        router
          .get(':id', [RolesController, 'show'])
          .as('show')
          .use(middleware.permission('rol.ver'))
        router
          .patch(':id', [RolesController, 'update'])
          .as('update')
          .use(middleware.permission('rol.editar'))
      })
      .prefix('roles')
      .as('roles')
      .use(middleware.auth())
      .use(middleware.account())

    router
      .group(() => {
        router
          .get('/', [controllers.UnidadesMedida, 'index'])
          .as('index')
          .use(middleware.permission('unidad_medida.ver'))
        router
          .post('/', [controllers.UnidadesMedida, 'store'])
          .as('store')
          .use(middleware.permission('unidad_medida.crear'))
        router
          .get(':id', [controllers.UnidadesMedida, 'show'])
          .as('show')
          .use(middleware.permission('unidad_medida.ver'))
        router
          .patch(':id', [controllers.UnidadesMedida, 'update'])
          .as('update')
          .use(middleware.permission('unidad_medida.editar'))
        router
          .delete(':id', [controllers.UnidadesMedida, 'destroy'])
          .as('destroy')
          .use(middleware.permission('unidad_medida.eliminar'))
      })
      .prefix('measurement-units')
      .as('measurement-units')
      .use(middleware.auth())
      .use(middleware.account())

    router
      .get('permissions', [PermissionsController, 'index'])
      .as('permissions.index')
      .use(middleware.auth())
      .use(middleware.account())
      .use(middleware.permission('rol.ver'))

    router
      .group(() => {
        router
          .get('/', [RegionalesController, 'index'])
          .as('index')
          .use(middleware.permission('regional.ver'))
        router
          .post('/', [RegionalesController, 'store'])
          .as('store')
          .use(middleware.permission('regional.crear'))
        router
          .patch(':id', [RegionalesController, 'update'])
          .as('update')
          .use(middleware.permission('regional.editar'))
      })
      .prefix('regionales')
      .as('regionales')
      .use(middleware.auth())
      .use(middleware.account())

    router
      .group(() => {
        router
          .get('/', [CentrosFormacionController, 'index'])
          .as('index')
          .use(middleware.permission('centro.ver'))
        router
          .post('/', [CentrosFormacionController, 'store'])
          .as('store')
          .use(middleware.permission('centro.crear'))
        router
          .patch(':id', [CentrosFormacionController, 'update'])
          .as('update')
          .use(middleware.permission('centro.editar'))
      })
      .prefix('centros')
      .as('centros')
      .use(middleware.auth())
      .use(middleware.account())

    router
      .group(() => {
        router
          .get('departamentos', [TerritorioController, 'departamentos'])
          .as('departamentos')
          .use(middleware.permission('organizacion.ver'))
        router
          .get('municipios', [TerritorioController, 'municipios'])
          .as('municipios')
          .use(middleware.permission('organizacion.ver'))
      })
      .prefix('territorio')
      .as('territorio')
      .use(middleware.auth())
      .use(middleware.account())

    router
      .group(() => {
        router
          .get('/', [OrganizacionesController, 'index'])
          .as('index')
          .use(middleware.permission('organizacion.ver'))
        router
          .post('/', [OrganizacionesController, 'store'])
          .as('store')
          .use(middleware.permission('organizacion.crear'))
        router
          .get(':id/sedes', [SedesController, 'index'])
          .as('sedes.index')
          .use(middleware.permission('sede.ver'))
        router
          .post(':id/sedes', [SedesController, 'store'])
          .as('sedes.store')
          .use(middleware.permission('sede.crear'))
        router
          .get(':id/periodos', [PeriodosMedicionController, 'index'])
          .as('periodos.index')
          .use(middleware.permission('periodo.ver'))
        router
          .post(':id/periodos', [PeriodosMedicionController, 'store'])
          .as('periodos.store')
          .use(middleware.permission('periodo.crear'))
        router
          .get(':id', [OrganizacionesController, 'show'])
          .as('show')
          .use(middleware.permission('organizacion.ver'))
        router
          .patch(':id', [OrganizacionesController, 'update'])
          .as('update')
          .use(middleware.permission('organizacion.editar'))
      })
      .prefix('organizaciones')
      .as('organizaciones')
      .use(middleware.auth())
      .use(middleware.account())

    router
      .group(() => {
        router
          .patch(':id', [PeriodosMedicionController, 'update'])
          .as('update')
          .use(middleware.permission('periodo.editar'))
      })
      .prefix('periodos')
      .as('periodos')
      .use(middleware.auth())
      .use(middleware.account())

    router
      .group(() => {
        router
          .get(':id/procesos', [ProcesosController, 'index'])
          .as('procesos.index')
          .use(middleware.permission('proceso.ver'))
        router
          .post(':id/procesos', [ProcesosController, 'store'])
          .as('procesos.store')
          .use(middleware.permission('proceso.crear'))
        router
          .get(':id', [SedesController, 'show'])
          .as('show')
          .use(middleware.permission('sede.ver'))
        router
          .patch(':id', [SedesController, 'update'])
          .as('update')
          .use(middleware.permission('sede.editar'))
        router
          .put(':id/usuarios', [SedesController, 'syncUsuarios'])
          .as('usuarios')
          .use(middleware.permission('sede.editar'))
      })
      .prefix('sedes')
      .as('sedes')
      .use(middleware.auth())
      .use(middleware.account())

    router
      .group(() => {
        router
          .get(':id/actividades', [ActividadesController, 'index'])
          .as('actividades.index')
          .use(middleware.permission('actividad.ver'))
        router
          .post(':id/actividades', [ActividadesController, 'store'])
          .as('actividades.store')
          .use(middleware.permission('actividad.crear'))
        router
          .get(':id', [ProcesosController, 'show'])
          .as('show')
          .use(middleware.permission('proceso.ver'))
        router
          .patch(':id', [ProcesosController, 'update'])
          .as('update')
          .use(middleware.permission('proceso.editar'))
      })
      .prefix('procesos')
      .as('procesos')
      .use(middleware.auth())
      .use(middleware.account())

    router
      .group(() => {
        router
          .patch(':id', [ActividadesController, 'update'])
          .as('update')
          .use(middleware.permission('actividad.editar'))
      })
      .prefix('actividades')
      .as('actividades')
      .use(middleware.auth())
      .use(middleware.account())

    router
      .group(() => {
        router
          .get('/', [TiposAguaController, 'index'])
          .as('index')
          .use(middleware.permission('tipo_agua.ver'))
        router
          .post('/', [TiposAguaController, 'store'])
          .as('store')
          .use(middleware.permission('tipo_agua.crear'))
        router
          .get(':id', [TiposAguaController, 'show'])
          .as('show')
          .use(middleware.permission('tipo_agua.ver'))
        router
          .patch(':id', [TiposAguaController, 'update'])
          .as('update')
          .use(middleware.permission('tipo_agua.editar'))
      })
      .prefix('tipos-agua')
      .as('tiposAgua')
      .use(middleware.auth())
      .use(middleware.account())

    router
      .group(() => {
        router
          .get('/', [ComponentesHidricosController, 'index'])
          .as('index')
          .use(middleware.permission('componente_hidrico.ver'))
        router
          .post('/', [ComponentesHidricosController, 'store'])
          .as('store')
          .use(middleware.permission('componente_hidrico.crear'))
        router
          .get(':id', [ComponentesHidricosController, 'show'])
          .as('show')
          .use(middleware.permission('componente_hidrico.ver'))
        router
          .patch(':id', [ComponentesHidricosController, 'update'])
          .as('update')
          .use(middleware.permission('componente_hidrico.editar'))
      })
      .prefix('componentes-hidricos')
      .as('componentesHidricos')
      .use(middleware.auth())
      .use(middleware.account())

    router
      .group(() => {
        router
          .get('/', [AlcancesEmisionController, 'index'])
          .as('index')
          .use(middleware.permission('alcance_emision.ver'))
        router
          .post('/', [AlcancesEmisionController, 'store'])
          .as('store')
          .use(middleware.permission('alcance_emision.crear'))
        router
          .get(':id', [AlcancesEmisionController, 'show'])
          .as('show')
          .use(middleware.permission('alcance_emision.ver'))
        router
          .patch(':id', [AlcancesEmisionController, 'update'])
          .as('update')
          .use(middleware.permission('alcance_emision.editar'))
      })
      .prefix('alcances-emision')
      .as('alcancesEmision')
      .use(middleware.auth())
      .use(middleware.account())

    router
      .group(() => {
        router
          .get('/', [CatalogoEmisionController, 'actividadesIndex'])
          .as('index')
          .use(middleware.permission('alcance_emision.ver'))
        router
          .post('/', [CatalogoEmisionController, 'actividadesStore'])
          .as('store')
          .use(middleware.permission('alcance_emision.crear'))
        router
          .get(':id', [CatalogoEmisionController, 'actividadesShow'])
          .as('show')
          .use(middleware.permission('alcance_emision.ver'))
        router
          .patch(':id', [CatalogoEmisionController, 'actividadesUpdate'])
          .as('update')
          .use(middleware.permission('alcance_emision.editar'))
      })
      .prefix('actividades-emision')
      .as('actividadesEmision')
      .use(middleware.auth())
      .use(middleware.account())

    router
      .group(() => {
        router
          .get('/', [CatalogoEmisionController, 'subcategoriasIndex'])
          .as('index')
          .use(middleware.permission('alcance_emision.ver'))
        router
          .post('/', [CatalogoEmisionController, 'subcategoriasStore'])
          .as('store')
          .use(middleware.permission('alcance_emision.crear'))
        router
          .get(':id', [CatalogoEmisionController, 'subcategoriasShow'])
          .as('show')
          .use(middleware.permission('alcance_emision.ver'))
        router
          .patch(':id', [CatalogoEmisionController, 'subcategoriasUpdate'])
          .as('update')
          .use(middleware.permission('alcance_emision.editar'))
      })
      .prefix('subcategorias-emision')
      .as('subcategoriasEmision')
      .use(middleware.auth())
      .use(middleware.account())

    router
      .group(() => {
        router
          .get('/', [CatalogoEmisionController, 'fuentesIndex'])
          .as('index')
          .use(middleware.permission('alcance_emision.ver'))
        router
          .post('/', [CatalogoEmisionController, 'fuentesStore'])
          .as('store')
          .use(middleware.permission('alcance_emision.crear'))
        router
          .get(':id', [CatalogoEmisionController, 'fuentesShow'])
          .as('show')
          .use(middleware.permission('alcance_emision.ver'))
        router
          .patch(':id', [CatalogoEmisionController, 'fuentesUpdate'])
          .as('update')
          .use(middleware.permission('alcance_emision.editar'))
      })
      .prefix('fuentes-emision')
      .as('fuentesEmision')
      .use(middleware.auth())
      .use(middleware.account())

    router
      .group(() => {
        router
          .get('/', [MetodologiasController, 'index'])
          .as('index')
          .use(middleware.permission('metodologia.ver'))
        router
          .post('/', [MetodologiasController, 'store'])
          .as('store')
          .use(middleware.permission('metodologia.crear'))
        router
          .get(':id/versiones', [MetodologiasController, 'versiones'])
          .as('versiones')
          .use(middleware.permission('metodologia.ver'))
        router
          .post(':id/versiones', [MetodologiasController, 'crearVersion'])
          .as('versiones.store')
          .use(middleware.permission('metodologia.crear'))
        router
          .patch(':id/versiones/:versionId', [MetodologiasController, 'actualizarVersion'])
          .as('versiones.update')
          .use(middleware.permission('metodologia.editar'))
        router
          .get(':id', [MetodologiasController, 'show'])
          .as('show')
          .use(middleware.permission('metodologia.ver'))
        router
          .patch(':id', [MetodologiasController, 'update'])
          .as('update')
          .use(middleware.permission('metodologia.editar'))
      })
      .prefix('metodologias')
      .as('metodologias')
      .use(middleware.auth())
      .use(middleware.account())

    router
      .group(() => {
        router
          .get('opciones', [FactoresEmisionController, 'opciones'])
          .as('opciones')
          .use(middleware.permission('factor_emision.ver'))
        // Carga trazable por lotes: previsualizar, aplicar o rechazar.
        router
          .get('cobertura', [ImportacionesFactorController, 'cobertura'])
          .as('cobertura')
          .use(middleware.permission('factor_emision.ver'))
        router
          .get('importaciones', [ImportacionesFactorController, 'index'])
          .as('importaciones.index')
          .use(middleware.permission('factor_emision.ver'))
        router
          .post('importaciones', [ImportacionesFactorController, 'previsualizar'])
          .as('importaciones.previsualizar')
          .use(middleware.permission('factor_emision.crear'))
        router
          .get('importaciones/:id', [ImportacionesFactorController, 'show'])
          .as('importaciones.show')
          .use(middleware.permission('factor_emision.ver'))
        router
          .post('importaciones/:id/aplicar', [ImportacionesFactorController, 'aplicar'])
          .as('importaciones.aplicar')
          .use(middleware.permission('factor_emision.crear'))
        router
          .post('importaciones/:id/rechazar', [ImportacionesFactorController, 'rechazar'])
          .as('importaciones.rechazar')
          .use(middleware.permission('factor_emision.crear'))
        router
          .get('/', [FactoresEmisionController, 'index'])
          .as('index')
          .use(middleware.permission('factor_emision.ver'))
        router
          .post('/', [FactoresEmisionController, 'store'])
          .as('store')
          .use(middleware.permission('factor_emision.crear'))
        router
          .get(':id', [FactoresEmisionController, 'show'])
          .as('show')
          .use(middleware.permission('factor_emision.ver'))
        router
          .patch(':id', [FactoresEmisionController, 'update'])
          .as('update')
          .use(middleware.permission('factor_emision.editar'))
      })
      .prefix('factores-emision')
      .as('factoresEmision')
      .use(middleware.auth())
      .use(middleware.account())

    router
      .group(() => {
        router
          .get('opciones', [ParametrosHidricosController, 'opciones'])
          .as('opciones')
          .use(middleware.permission('parametro_hidrico.ver'))
        router
          .get('/', [ParametrosHidricosController, 'index'])
          .as('index')
          .use(middleware.permission('parametro_hidrico.ver'))
        router
          .post('/', [ParametrosHidricosController, 'store'])
          .as('store')
          .use(middleware.permission('parametro_hidrico.crear'))
        router
          .get(':id', [ParametrosHidricosController, 'show'])
          .as('show')
          .use(middleware.permission('parametro_hidrico.ver'))
        router
          .patch(':id', [ParametrosHidricosController, 'update'])
          .as('update')
          .use(middleware.permission('parametro_hidrico.editar'))
      })
      .prefix('parametros-hidricos')
      .as('parametrosHidricos')
      .use(middleware.auth())
      .use(middleware.account())

    router
      .group(() => {
        router
          .get('opciones', [CriteriosCalidadHidricosController, 'opciones'])
          .as('opciones')
          .use(middleware.permission('parametro_hidrico.ver'))
        router
          .get('/', [CriteriosCalidadHidricosController, 'index'])
          .as('index')
          .use(middleware.permission('parametro_hidrico.ver'))
        router
          .post('/', [CriteriosCalidadHidricosController, 'store'])
          .as('store')
          .use(middleware.permission('parametro_hidrico.crear'))
        router
          .get(':id', [CriteriosCalidadHidricosController, 'show'])
          .as('show')
          .use(middleware.permission('parametro_hidrico.ver'))
        router
          .patch(':id', [CriteriosCalidadHidricosController, 'update'])
          .as('update')
          .use(middleware.permission('parametro_hidrico.editar'))
      })
      .prefix('criterios-calidad-hidricos')
      .as('criteriosCalidadHidricos')
      .use(middleware.auth())
      .use(middleware.account())

    router
      .group(() => {
        router
          .get('opciones', [DatosHidricosController, 'opciones'])
          .as('opciones')
          .use(middleware.permission('dato_hidrico.ver'))
        router
          .get('/', [DatosHidricosController, 'index'])
          .as('index')
          .use(middleware.permission('dato_hidrico.ver'))
        router
          .post('/', [DatosHidricosController, 'store'])
          .as('store')
          .use(middleware.permission('dato_hidrico.crear'))
        router
          .get(':id', [DatosHidricosController, 'show'])
          .as('show')
          .use(middleware.permission('dato_hidrico.ver'))
        router
          .patch(':id', [DatosHidricosController, 'update'])
          .as('update')
          .use(middleware.permission('dato_hidrico.editar'))
        router
          .post(':id/soporte', [DatosHidricosController, 'subirSoporte'])
          .as('soporte.store')
          .use(middleware.permission('dato_hidrico.editar'))
        router
          .get(':id/soporte', [DatosHidricosController, 'descargarSoporte'])
          .as('soporte.show')
          .use(middleware.permission('dato_hidrico.ver'))
        router
          .delete(':id/soporte', [DatosHidricosController, 'eliminarSoporte'])
          .as('soporte.destroy')
          .use(middleware.permission('dato_hidrico.editar'))
      })
      .prefix('datos-hidricos')
      .as('datosHidricos')
      .use(middleware.auth())
      .use(middleware.account())

    router
      .group(() => {
        router
          .get('/', [ProductosHidricosController, 'index'])
          .as('index')
          .use(middleware.permission('producto_hidrico.ver'))
        router
          .post('/', [ProductosHidricosController, 'store'])
          .as('store')
          .use(middleware.permission('producto_hidrico.crear'))
        router
          .get(':id', [ProductosHidricosController, 'show'])
          .as('show')
          .use(middleware.permission('producto_hidrico.ver'))
        router
          .patch(':id', [ProductosHidricosController, 'update'])
          .as('update')
          .use(middleware.permission('producto_hidrico.editar'))
      })
      .prefix('productos-hidricos')
      .as('productosHidricos')
      .use(middleware.auth())
      .use(middleware.account())

    router
      .group(() => {
        router
          .get('/', [DatosHidricosProductosController, 'index'])
          .as('index')
          .use(middleware.permission('dato_hidrico.ver'))
        router
          .post('/', [DatosHidricosProductosController, 'store'])
          .as('store')
          .use(middleware.permission('dato_hidrico.crear'))
      })
      .prefix('datos-hidricos-productos')
      .as('datosHidricosProductos')
      .use(middleware.auth())
      .use(middleware.account())

    router
      .group(() => {
        router
          .get('opciones', [FactoresHidricosProductosController, 'opciones'])
          .as('opciones')
          .use(middleware.permission('factor_hidrico_producto.ver'))
        router
          .get('/', [FactoresHidricosProductosController, 'index'])
          .as('index')
          .use(middleware.permission('factor_hidrico_producto.ver'))
        router
          .post('/', [FactoresHidricosProductosController, 'store'])
          .as('store')
          .use(middleware.permission('factor_hidrico_producto.crear'))
        router
          .get(':id', [FactoresHidricosProductosController, 'show'])
          .as('show')
          .use(middleware.permission('factor_hidrico_producto.ver'))
        router
          .patch(':id', [FactoresHidricosProductosController, 'update'])
          .as('update')
          .use(middleware.permission('factor_hidrico_producto.editar'))
      })
      .prefix('factores-hidricos-productos')
      .as('factoresHidricosProductos')
      .use(middleware.auth())
      .use(middleware.account())

    router
      .group(() => {
        router
          .get('opciones', [CalculosHidricosController, 'opciones'])
          .as('opciones')
          .use(middleware.permission('calculo_hidrico.ver'))
        router
          .get('/', [CalculosHidricosController, 'index'])
          .as('index')
          .use(middleware.permission('calculo_hidrico.ver'))
        router
          .post('/', [CalculosHidricosController, 'store'])
          .as('store')
          .use(middleware.permission('calculo_hidrico.crear'))
        router
          .get(':id', [CalculosHidricosController, 'show'])
          .as('show')
          .use(middleware.permission('calculo_hidrico.ver'))
      })
      .prefix('calculos-hidricos')
      .as('calculosHidricos')
      .use(middleware.auth())
      .use(middleware.account())

    router
      .group(() => {
        router
          .get('/', [SeguimientoHidricoController, 'seguimiento'])
          .as('index')
          .use(middleware.permission('meta_hidrica.ver'))
        router
          .get('metas', [SeguimientoHidricoController, 'metas'])
          .as('metas')
          .use(middleware.permission('meta_hidrica.ver'))
        router
          .post('metas', [SeguimientoHidricoController, 'crearMeta'])
          .as('crearMeta')
          .use(middleware.permission('meta_hidrica.crear'))
        router
          .patch('metas/:id', [SeguimientoHidricoController, 'actualizarMeta'])
          .as('actualizarMeta')
          .use(middleware.permission('meta_hidrica.editar'))
      })
      .prefix('seguimiento-hidrico')
      .as('seguimientoHidrico')
      .use(middleware.auth())
      .use(middleware.account())

    router
      .group(() => {
        router
          .get('opciones', [DatosActividadCarbonoController, 'opciones'])
          .as('opciones')
          .use(middleware.permission('dato_actividad_carbono.ver'))
        router
          .post('equivalencia', [DatosActividadCarbonoController, 'equivalencia'])
          .as('equivalencia')
          .use(middleware.permission('dato_actividad_carbono.ver'))
        router
          .get('/', [DatosActividadCarbonoController, 'index'])
          .as('index')
          .use(middleware.permission('dato_actividad_carbono.ver'))
        router
          .post('/', [DatosActividadCarbonoController, 'store'])
          .as('store')
          .use(middleware.permission('dato_actividad_carbono.crear'))
        router
          .get(':id', [DatosActividadCarbonoController, 'show'])
          .as('show')
          .use(middleware.permission('dato_actividad_carbono.ver'))
        router
          .patch(':id', [DatosActividadCarbonoController, 'update'])
          .as('update')
          .use(middleware.permission('dato_actividad_carbono.editar'))
        router
          .post(':id/soporte', [DatosActividadCarbonoController, 'subirSoporte'])
          .as('subirSoporte')
          // Misma capacidad que registrar el papel: el PDF se adjunta al crear.
          .use(middleware.permission('dato_actividad_carbono.crear'))
        router
          .get(':id/soporte', [DatosActividadCarbonoController, 'descargarSoporte'])
          .as('descargarSoporte')
          .use(middleware.permission('dato_actividad_carbono.ver'))
        router
          .delete(':id/soporte', [DatosActividadCarbonoController, 'eliminarSoporte'])
          .as('eliminarSoporte')
          .use(middleware.permission('dato_actividad_carbono.editar'))
      })
      .prefix('datos-actividad-carbono')
      .as('datosActividadCarbono')
      .use(middleware.auth())
      .use(middleware.account())

    router
      .group(() => {
        router
          .get('projects', [RegistroActividadController, 'projects'])
          .as('projects')
          .use(middleware.permission('dato_actividad.ver'))
        router
          .get('activities', [RegistroActividadController, 'activities'])
          .as('activities')
          .use(middleware.permission('dato_actividad.ver'))
        router
          .get('periods', [RegistroActividadController, 'periods'])
          .as('periods')
          .use(middleware.permission('dato_actividad.ver'))
        router
          .get('emission-sources', [RegistroActividadController, 'emissionSources'])
          .as('emissionSources')
          .use(middleware.permission('dato_actividad.ver'))
        router
          .get('emission-scopes', [RegistroActividadController, 'emissionScopes'])
          .as('emissionScopes')
          .use(middleware.permission('dato_actividad.ver'))
        router
          .get('activity-data', [RegistroActividadController, 'index'])
          .as('index')
          .use(middleware.permission('dato_actividad.ver'))
        router
          .post('activity-data', [RegistroActividadController, 'store'])
          .as('store')
          .use(middleware.permission('dato_actividad.crear'))
        router
          .get('activity-data/:id', [RegistroActividadController, 'show'])
          .as('show')
          .use(middleware.permission('dato_actividad.ver'))
        router
          .patch('activity-data/:id', [RegistroActividadController, 'update'])
          .as('update')
          .use(middleware.permission('dato_actividad.editar'))
        router
          .delete('activity-data/:id', [RegistroActividadController, 'destroy'])
          .as('destroy')
          .use(middleware.permission('dato_actividad.eliminar'))
        router
          .post('activity-data/:id/soporte', [RegistroActividadController, 'subirSoporte'])
          .as('subirSoporte')
          .use(middleware.permission('dato_actividad.crear'))
        router
          .get('activity-data/:id/soporte', [RegistroActividadController, 'descargarSoporte'])
          .as('descargarSoporte')
          .use(middleware.permission('dato_actividad.ver'))
        router
          .delete('activity-data/:id/soporte', [RegistroActividadController, 'eliminarSoporte'])
          .as('eliminarSoporte')
          .use(middleware.permission('dato_actividad.editar'))
      })
      .as('registroActividad')
      .use(middleware.auth())
      .use(middleware.account())

    router
      .group(() => {
        router
          .get('opciones', [CalculosCarbonoController, 'opciones'])
          .as('opciones')
          .use(middleware.permission('calculo_carbono.ver'))
        router
          .get('/', [CalculosCarbonoController, 'index'])
          .as('index')
          .use(middleware.permission('calculo_carbono.ver'))
        router
          .get('resumen', [CalculosCarbonoController, 'resumen'])
          .as('resumen')
          .use(middleware.permission('calculo_carbono.ver'))
        // Estadísticas: antes de ':id' para que no se interpreten como un id de cálculo.
        router
          .get('estadisticas/opciones', [EstadisticasCarbonoController, 'opciones'])
          .as('estadisticasOpciones')
          .use(middleware.permission('calculo_carbono.ver'))
        router
          .get('estadisticas', [EstadisticasCarbonoController, 'index'])
          .as('estadisticas')
          .use(middleware.permission('calculo_carbono.ver'))
        router
          .get('cobertura-factores', [CalculosCarbonoController, 'coberturaFactores'])
          .as('coberturaFactores')
          .use(middleware.permission('calculo_carbono.ver'))
        router
          .post('/', [CalculosCarbonoController, 'store'])
          .as('store')
          .use(middleware.permission('calculo_carbono.crear'))
        router
          .get(':id/informe', [CalculosCarbonoController, 'informe'])
          .as('informe')
          .use(middleware.permission('calculo_carbono.ver'))
        router
          .get(':id/reduccion', [CalculosCarbonoController, 'reduccion'])
          .as('reduccion')
          .use(middleware.permission('calculo_carbono.ver'))
        router
          .put(':id/reduccion', [CalculosCarbonoController, 'guardarReduccion'])
          .as('guardarReduccion')
          .use(middleware.permission('calculo_carbono.crear'))
        router
          .get(':id', [CalculosCarbonoController, 'show'])
          .as('show')
          .use(middleware.permission('calculo_carbono.ver'))
      })
      .prefix('calculos-carbono')
      .as('calculosCarbono')
      .use(middleware.auth())
      .use(middleware.account())

    // Léxico de la guía de caracterización: lo lee quien calcula y lo alimenta el administrador.
    router
      .group(() => {
        router
          .get('/', [AsistenteLexicoController, 'vigente'])
          .as('vigente')
          .use(middleware.permission('calculo_carbono.ver'))
        router
          .get('opciones', [AsistenteLexicoController, 'opciones'])
          .as('opciones')
          .use(middleware.permission('asistente_lexico.ver'))
        router
          .get('terminos', [AsistenteLexicoController, 'index'])
          .as('index')
          .use(middleware.permission('asistente_lexico.ver'))
        router
          .post('terminos', [AsistenteLexicoController, 'store'])
          .as('store')
          .use(middleware.permission('asistente_lexico.crear'))
        router
          .patch('terminos/:id', [AsistenteLexicoController, 'update'])
          .as('update')
          .use(middleware.permission('asistente_lexico.editar'))
        router
          .delete('terminos/:id', [AsistenteLexicoController, 'destroy'])
          .as('destroy')
          .use(middleware.permission('asistente_lexico.editar'))
        router
          .post('importaciones', [AsistenteLexicoController, 'importar'])
          .as('importar')
          .use(middleware.permission('asistente_lexico.crear'))
        // Textos que la guía no entendió: la guía los reporta y el administrador los resuelve.
        router
          .post('no-reconocidos', [AsistenteNoReconocidosController, 'store'])
          .as('noReconocidos.store')
          .use(middleware.permission('calculo_carbono.crear'))
        router
          .get('no-reconocidos', [AsistenteNoReconocidosController, 'index'])
          .as('noReconocidos.index')
          .use(middleware.permission('asistente_lexico.ver'))
        router
          .post('no-reconocidos/:id/resolver', [AsistenteNoReconocidosController, 'resolver'])
          .as('noReconocidos.resolver')
          .use(middleware.permission('asistente_lexico.crear'))
        router
          .post('no-reconocidos/:id/descartar', [AsistenteNoReconocidosController, 'descartar'])
          .as('noReconocidos.descartar')
          .use(middleware.permission('asistente_lexico.editar'))
      })
      .prefix('asistente/lexico')
      .as('asistenteLexico')
      .use(middleware.auth())
      .use(middleware.account())
  })
  .prefix('/api/v1')

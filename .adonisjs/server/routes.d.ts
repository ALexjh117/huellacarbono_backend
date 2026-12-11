import '@adonisjs/core/types/http'

type ParamValue = string | number | bigint | boolean

export type ScannedRoutes = {
  ALL: {
    'auth.login': { paramsTuple?: []; params?: {} }
    'account.show': { paramsTuple?: []; params?: {} }
    'account.logout': { paramsTuple?: []; params?: {} }
    'users.options': { paramsTuple?: []; params?: {} }
    'users.index': { paramsTuple?: []; params?: {} }
    'users.store': { paramsTuple?: []; params?: {} }
    'users.roles': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'users.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'users.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'roles.index': { paramsTuple?: []; params?: {} }
    'roles.store': { paramsTuple?: []; params?: {} }
    'roles.permissions': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'roles.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'roles.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'measurement-units.index': { paramsTuple?: []; params?: {} }
    'measurement-units.store': { paramsTuple?: []; params?: {} }
    'measurement-units.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'measurement-units.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'measurement-units.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'permissions.index': { paramsTuple?: []; params?: {} }
    'regionales.index': { paramsTuple?: []; params?: {} }
    'regionales.store': { paramsTuple?: []; params?: {} }
    'regionales.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'centros.index': { paramsTuple?: []; params?: {} }
    'centros.store': { paramsTuple?: []; params?: {} }
    'centros.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'territorio.departamentos': { paramsTuple?: []; params?: {} }
    'territorio.municipios': { paramsTuple?: []; params?: {} }
    'organizaciones.index': { paramsTuple?: []; params?: {} }
    'organizaciones.store': { paramsTuple?: []; params?: {} }
    'organizaciones.sedes.index': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'organizaciones.sedes.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'organizaciones.periodos.index': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'organizaciones.periodos.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'organizaciones.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'organizaciones.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'periodos.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'sedes.procesos.index': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'sedes.procesos.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'sedes.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'sedes.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'sedes.usuarios': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'procesos.actividades.index': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'procesos.actividades.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'procesos.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'procesos.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'actividades.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'tiposAgua.index': { paramsTuple?: []; params?: {} }
    'tiposAgua.store': { paramsTuple?: []; params?: {} }
    'tiposAgua.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'tiposAgua.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'componentesHidricos.index': { paramsTuple?: []; params?: {} }
    'componentesHidricos.store': { paramsTuple?: []; params?: {} }
    'componentesHidricos.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'componentesHidricos.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'alcancesEmision.index': { paramsTuple?: []; params?: {} }
    'alcancesEmision.store': { paramsTuple?: []; params?: {} }
    'alcancesEmision.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'alcancesEmision.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'actividadesEmision.index': { paramsTuple?: []; params?: {} }
    'actividadesEmision.store': { paramsTuple?: []; params?: {} }
    'actividadesEmision.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'actividadesEmision.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'subcategoriasEmision.index': { paramsTuple?: []; params?: {} }
    'subcategoriasEmision.store': { paramsTuple?: []; params?: {} }
    'subcategoriasEmision.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'subcategoriasEmision.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'fuentesEmision.index': { paramsTuple?: []; params?: {} }
    'fuentesEmision.store': { paramsTuple?: []; params?: {} }
    'fuentesEmision.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'fuentesEmision.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'metodologias.index': { paramsTuple?: []; params?: {} }
    'metodologias.store': { paramsTuple?: []; params?: {} }
    'metodologias.versiones': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'metodologias.versiones.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'metodologias.versiones.update': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'versionId': ParamValue} }
    'metodologias.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'metodologias.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'factoresEmision.opciones': { paramsTuple?: []; params?: {} }
    'factoresEmision.cobertura': { paramsTuple?: []; params?: {} }
    'factoresEmision.importaciones.index': { paramsTuple?: []; params?: {} }
    'factoresEmision.importaciones.previsualizar': { paramsTuple?: []; params?: {} }
    'factoresEmision.importaciones.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'factoresEmision.importaciones.aplicar': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'factoresEmision.importaciones.rechazar': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'factoresEmision.index': { paramsTuple?: []; params?: {} }
    'factoresEmision.store': { paramsTuple?: []; params?: {} }
    'factoresEmision.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'factoresEmision.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'parametrosHidricos.opciones': { paramsTuple?: []; params?: {} }
    'parametrosHidricos.index': { paramsTuple?: []; params?: {} }
    'parametrosHidricos.store': { paramsTuple?: []; params?: {} }
    'parametrosHidricos.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'parametrosHidricos.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'criteriosCalidadHidricos.opciones': { paramsTuple?: []; params?: {} }
    'criteriosCalidadHidricos.index': { paramsTuple?: []; params?: {} }
    'criteriosCalidadHidricos.store': { paramsTuple?: []; params?: {} }
    'criteriosCalidadHidricos.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'criteriosCalidadHidricos.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'datosHidricos.opciones': { paramsTuple?: []; params?: {} }
    'datosHidricos.index': { paramsTuple?: []; params?: {} }
    'datosHidricos.store': { paramsTuple?: []; params?: {} }
    'datosHidricos.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'datosHidricos.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'datosHidricos.soporte.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'datosHidricos.soporte.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'datosHidricos.soporte.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'productosHidricos.index': { paramsTuple?: []; params?: {} }
    'productosHidricos.store': { paramsTuple?: []; params?: {} }
    'productosHidricos.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'productosHidricos.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'datosHidricosProductos.index': { paramsTuple?: []; params?: {} }
    'datosHidricosProductos.store': { paramsTuple?: []; params?: {} }
    'factoresHidricosProductos.opciones': { paramsTuple?: []; params?: {} }
    'factoresHidricosProductos.index': { paramsTuple?: []; params?: {} }
    'factoresHidricosProductos.store': { paramsTuple?: []; params?: {} }
    'factoresHidricosProductos.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'factoresHidricosProductos.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'calculosHidricos.opciones': { paramsTuple?: []; params?: {} }
    'calculosHidricos.index': { paramsTuple?: []; params?: {} }
    'calculosHidricos.store': { paramsTuple?: []; params?: {} }
    'calculosHidricos.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'seguimientoHidrico.index': { paramsTuple?: []; params?: {} }
    'seguimientoHidrico.metas': { paramsTuple?: []; params?: {} }
    'seguimientoHidrico.crearMeta': { paramsTuple?: []; params?: {} }
    'seguimientoHidrico.actualizarMeta': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'datosActividadCarbono.opciones': { paramsTuple?: []; params?: {} }
    'datosActividadCarbono.equivalencia': { paramsTuple?: []; params?: {} }
    'datosActividadCarbono.index': { paramsTuple?: []; params?: {} }
    'datosActividadCarbono.store': { paramsTuple?: []; params?: {} }
    'datosActividadCarbono.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'datosActividadCarbono.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'datosActividadCarbono.subirSoporte': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'datosActividadCarbono.descargarSoporte': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'datosActividadCarbono.eliminarSoporte': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'registroActividad.projects': { paramsTuple?: []; params?: {} }
    'registroActividad.activities': { paramsTuple?: []; params?: {} }
    'registroActividad.periods': { paramsTuple?: []; params?: {} }
    'registroActividad.emissionSources': { paramsTuple?: []; params?: {} }
    'registroActividad.emissionScopes': { paramsTuple?: []; params?: {} }
    'registroActividad.index': { paramsTuple?: []; params?: {} }
    'registroActividad.store': { paramsTuple?: []; params?: {} }
    'registroActividad.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'registroActividad.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'registroActividad.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'registroActividad.subirSoporte': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'registroActividad.descargarSoporte': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'registroActividad.eliminarSoporte': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'calculosCarbono.opciones': { paramsTuple?: []; params?: {} }
    'calculosCarbono.index': { paramsTuple?: []; params?: {} }
    'calculosCarbono.resumen': { paramsTuple?: []; params?: {} }
    'calculosCarbono.estadisticasOpciones': { paramsTuple?: []; params?: {} }
    'calculosCarbono.estadisticas': { paramsTuple?: []; params?: {} }
    'calculosCarbono.coberturaFactores': { paramsTuple?: []; params?: {} }
    'calculosCarbono.store': { paramsTuple?: []; params?: {} }
    'calculosCarbono.informe': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'calculosCarbono.reduccion': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'calculosCarbono.guardarReduccion': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'calculosCarbono.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'asistenteLexico.vigente': { paramsTuple?: []; params?: {} }
    'asistenteLexico.opciones': { paramsTuple?: []; params?: {} }
    'asistenteLexico.index': { paramsTuple?: []; params?: {} }
    'asistenteLexico.store': { paramsTuple?: []; params?: {} }
    'asistenteLexico.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'asistenteLexico.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'asistenteLexico.importar': { paramsTuple?: []; params?: {} }
    'asistenteLexico.noReconocidos.store': { paramsTuple?: []; params?: {} }
    'asistenteLexico.noReconocidos.index': { paramsTuple?: []; params?: {} }
    'asistenteLexico.noReconocidos.resolver': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'asistenteLexico.noReconocidos.descartar': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  GET: {
    'account.show': { paramsTuple?: []; params?: {} }
    'users.options': { paramsTuple?: []; params?: {} }
    'users.index': { paramsTuple?: []; params?: {} }
    'users.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'roles.index': { paramsTuple?: []; params?: {} }
    'roles.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'measurement-units.index': { paramsTuple?: []; params?: {} }
    'measurement-units.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'permissions.index': { paramsTuple?: []; params?: {} }
    'regionales.index': { paramsTuple?: []; params?: {} }
    'centros.index': { paramsTuple?: []; params?: {} }
    'territorio.departamentos': { paramsTuple?: []; params?: {} }
    'territorio.municipios': { paramsTuple?: []; params?: {} }
    'organizaciones.index': { paramsTuple?: []; params?: {} }
    'organizaciones.sedes.index': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'organizaciones.periodos.index': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'organizaciones.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'sedes.procesos.index': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'sedes.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'procesos.actividades.index': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'procesos.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'tiposAgua.index': { paramsTuple?: []; params?: {} }
    'tiposAgua.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'componentesHidricos.index': { paramsTuple?: []; params?: {} }
    'componentesHidricos.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'alcancesEmision.index': { paramsTuple?: []; params?: {} }
    'alcancesEmision.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'actividadesEmision.index': { paramsTuple?: []; params?: {} }
    'actividadesEmision.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'subcategoriasEmision.index': { paramsTuple?: []; params?: {} }
    'subcategoriasEmision.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'fuentesEmision.index': { paramsTuple?: []; params?: {} }
    'fuentesEmision.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'metodologias.index': { paramsTuple?: []; params?: {} }
    'metodologias.versiones': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'metodologias.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'factoresEmision.opciones': { paramsTuple?: []; params?: {} }
    'factoresEmision.cobertura': { paramsTuple?: []; params?: {} }
    'factoresEmision.importaciones.index': { paramsTuple?: []; params?: {} }
    'factoresEmision.importaciones.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'factoresEmision.index': { paramsTuple?: []; params?: {} }
    'factoresEmision.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'parametrosHidricos.opciones': { paramsTuple?: []; params?: {} }
    'parametrosHidricos.index': { paramsTuple?: []; params?: {} }
    'parametrosHidricos.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'criteriosCalidadHidricos.opciones': { paramsTuple?: []; params?: {} }
    'criteriosCalidadHidricos.index': { paramsTuple?: []; params?: {} }
    'criteriosCalidadHidricos.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'datosHidricos.opciones': { paramsTuple?: []; params?: {} }
    'datosHidricos.index': { paramsTuple?: []; params?: {} }
    'datosHidricos.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'datosHidricos.soporte.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'productosHidricos.index': { paramsTuple?: []; params?: {} }
    'productosHidricos.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'datosHidricosProductos.index': { paramsTuple?: []; params?: {} }
    'factoresHidricosProductos.opciones': { paramsTuple?: []; params?: {} }
    'factoresHidricosProductos.index': { paramsTuple?: []; params?: {} }
    'factoresHidricosProductos.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'calculosHidricos.opciones': { paramsTuple?: []; params?: {} }
    'calculosHidricos.index': { paramsTuple?: []; params?: {} }
    'calculosHidricos.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'seguimientoHidrico.index': { paramsTuple?: []; params?: {} }
    'seguimientoHidrico.metas': { paramsTuple?: []; params?: {} }
    'datosActividadCarbono.opciones': { paramsTuple?: []; params?: {} }
    'datosActividadCarbono.index': { paramsTuple?: []; params?: {} }
    'datosActividadCarbono.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'datosActividadCarbono.descargarSoporte': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'registroActividad.projects': { paramsTuple?: []; params?: {} }
    'registroActividad.activities': { paramsTuple?: []; params?: {} }
    'registroActividad.periods': { paramsTuple?: []; params?: {} }
    'registroActividad.emissionSources': { paramsTuple?: []; params?: {} }
    'registroActividad.emissionScopes': { paramsTuple?: []; params?: {} }
    'registroActividad.index': { paramsTuple?: []; params?: {} }
    'registroActividad.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'registroActividad.descargarSoporte': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'calculosCarbono.opciones': { paramsTuple?: []; params?: {} }
    'calculosCarbono.index': { paramsTuple?: []; params?: {} }
    'calculosCarbono.resumen': { paramsTuple?: []; params?: {} }
    'calculosCarbono.estadisticasOpciones': { paramsTuple?: []; params?: {} }
    'calculosCarbono.estadisticas': { paramsTuple?: []; params?: {} }
    'calculosCarbono.coberturaFactores': { paramsTuple?: []; params?: {} }
    'calculosCarbono.informe': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'calculosCarbono.reduccion': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'calculosCarbono.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'asistenteLexico.vigente': { paramsTuple?: []; params?: {} }
    'asistenteLexico.opciones': { paramsTuple?: []; params?: {} }
    'asistenteLexico.index': { paramsTuple?: []; params?: {} }
    'asistenteLexico.noReconocidos.index': { paramsTuple?: []; params?: {} }
  }
  HEAD: {
    'account.show': { paramsTuple?: []; params?: {} }
    'users.options': { paramsTuple?: []; params?: {} }
    'users.index': { paramsTuple?: []; params?: {} }
    'users.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'roles.index': { paramsTuple?: []; params?: {} }
    'roles.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'measurement-units.index': { paramsTuple?: []; params?: {} }
    'measurement-units.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'permissions.index': { paramsTuple?: []; params?: {} }
    'regionales.index': { paramsTuple?: []; params?: {} }
    'centros.index': { paramsTuple?: []; params?: {} }
    'territorio.departamentos': { paramsTuple?: []; params?: {} }
    'territorio.municipios': { paramsTuple?: []; params?: {} }
    'organizaciones.index': { paramsTuple?: []; params?: {} }
    'organizaciones.sedes.index': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'organizaciones.periodos.index': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'organizaciones.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'sedes.procesos.index': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'sedes.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'procesos.actividades.index': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'procesos.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'tiposAgua.index': { paramsTuple?: []; params?: {} }
    'tiposAgua.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'componentesHidricos.index': { paramsTuple?: []; params?: {} }
    'componentesHidricos.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'alcancesEmision.index': { paramsTuple?: []; params?: {} }
    'alcancesEmision.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'actividadesEmision.index': { paramsTuple?: []; params?: {} }
    'actividadesEmision.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'subcategoriasEmision.index': { paramsTuple?: []; params?: {} }
    'subcategoriasEmision.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'fuentesEmision.index': { paramsTuple?: []; params?: {} }
    'fuentesEmision.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'metodologias.index': { paramsTuple?: []; params?: {} }
    'metodologias.versiones': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'metodologias.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'factoresEmision.opciones': { paramsTuple?: []; params?: {} }
    'factoresEmision.cobertura': { paramsTuple?: []; params?: {} }
    'factoresEmision.importaciones.index': { paramsTuple?: []; params?: {} }
    'factoresEmision.importaciones.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'factoresEmision.index': { paramsTuple?: []; params?: {} }
    'factoresEmision.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'parametrosHidricos.opciones': { paramsTuple?: []; params?: {} }
    'parametrosHidricos.index': { paramsTuple?: []; params?: {} }
    'parametrosHidricos.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'criteriosCalidadHidricos.opciones': { paramsTuple?: []; params?: {} }
    'criteriosCalidadHidricos.index': { paramsTuple?: []; params?: {} }
    'criteriosCalidadHidricos.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'datosHidricos.opciones': { paramsTuple?: []; params?: {} }
    'datosHidricos.index': { paramsTuple?: []; params?: {} }
    'datosHidricos.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'datosHidricos.soporte.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'productosHidricos.index': { paramsTuple?: []; params?: {} }
    'productosHidricos.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'datosHidricosProductos.index': { paramsTuple?: []; params?: {} }
    'factoresHidricosProductos.opciones': { paramsTuple?: []; params?: {} }
    'factoresHidricosProductos.index': { paramsTuple?: []; params?: {} }
    'factoresHidricosProductos.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'calculosHidricos.opciones': { paramsTuple?: []; params?: {} }
    'calculosHidricos.index': { paramsTuple?: []; params?: {} }
    'calculosHidricos.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'seguimientoHidrico.index': { paramsTuple?: []; params?: {} }
    'seguimientoHidrico.metas': { paramsTuple?: []; params?: {} }
    'datosActividadCarbono.opciones': { paramsTuple?: []; params?: {} }
    'datosActividadCarbono.index': { paramsTuple?: []; params?: {} }
    'datosActividadCarbono.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'datosActividadCarbono.descargarSoporte': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'registroActividad.projects': { paramsTuple?: []; params?: {} }
    'registroActividad.activities': { paramsTuple?: []; params?: {} }
    'registroActividad.periods': { paramsTuple?: []; params?: {} }
    'registroActividad.emissionSources': { paramsTuple?: []; params?: {} }
    'registroActividad.emissionScopes': { paramsTuple?: []; params?: {} }
    'registroActividad.index': { paramsTuple?: []; params?: {} }
    'registroActividad.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'registroActividad.descargarSoporte': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'calculosCarbono.opciones': { paramsTuple?: []; params?: {} }
    'calculosCarbono.index': { paramsTuple?: []; params?: {} }
    'calculosCarbono.resumen': { paramsTuple?: []; params?: {} }
    'calculosCarbono.estadisticasOpciones': { paramsTuple?: []; params?: {} }
    'calculosCarbono.estadisticas': { paramsTuple?: []; params?: {} }
    'calculosCarbono.coberturaFactores': { paramsTuple?: []; params?: {} }
    'calculosCarbono.informe': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'calculosCarbono.reduccion': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'calculosCarbono.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'asistenteLexico.vigente': { paramsTuple?: []; params?: {} }
    'asistenteLexico.opciones': { paramsTuple?: []; params?: {} }
    'asistenteLexico.index': { paramsTuple?: []; params?: {} }
    'asistenteLexico.noReconocidos.index': { paramsTuple?: []; params?: {} }
  }
  POST: {
    'auth.login': { paramsTuple?: []; params?: {} }
    'account.logout': { paramsTuple?: []; params?: {} }
    'users.store': { paramsTuple?: []; params?: {} }
    'roles.store': { paramsTuple?: []; params?: {} }
    'measurement-units.store': { paramsTuple?: []; params?: {} }
    'regionales.store': { paramsTuple?: []; params?: {} }
    'centros.store': { paramsTuple?: []; params?: {} }
    'organizaciones.store': { paramsTuple?: []; params?: {} }
    'organizaciones.sedes.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'organizaciones.periodos.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'sedes.procesos.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'procesos.actividades.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'tiposAgua.store': { paramsTuple?: []; params?: {} }
    'componentesHidricos.store': { paramsTuple?: []; params?: {} }
    'alcancesEmision.store': { paramsTuple?: []; params?: {} }
    'actividadesEmision.store': { paramsTuple?: []; params?: {} }
    'subcategoriasEmision.store': { paramsTuple?: []; params?: {} }
    'fuentesEmision.store': { paramsTuple?: []; params?: {} }
    'metodologias.store': { paramsTuple?: []; params?: {} }
    'metodologias.versiones.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'factoresEmision.importaciones.previsualizar': { paramsTuple?: []; params?: {} }
    'factoresEmision.importaciones.aplicar': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'factoresEmision.importaciones.rechazar': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'factoresEmision.store': { paramsTuple?: []; params?: {} }
    'parametrosHidricos.store': { paramsTuple?: []; params?: {} }
    'criteriosCalidadHidricos.store': { paramsTuple?: []; params?: {} }
    'datosHidricos.store': { paramsTuple?: []; params?: {} }
    'datosHidricos.soporte.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'productosHidricos.store': { paramsTuple?: []; params?: {} }
    'datosHidricosProductos.store': { paramsTuple?: []; params?: {} }
    'factoresHidricosProductos.store': { paramsTuple?: []; params?: {} }
    'calculosHidricos.store': { paramsTuple?: []; params?: {} }
    'seguimientoHidrico.crearMeta': { paramsTuple?: []; params?: {} }
    'datosActividadCarbono.equivalencia': { paramsTuple?: []; params?: {} }
    'datosActividadCarbono.store': { paramsTuple?: []; params?: {} }
    'datosActividadCarbono.subirSoporte': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'registroActividad.store': { paramsTuple?: []; params?: {} }
    'registroActividad.subirSoporte': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'calculosCarbono.store': { paramsTuple?: []; params?: {} }
    'asistenteLexico.store': { paramsTuple?: []; params?: {} }
    'asistenteLexico.importar': { paramsTuple?: []; params?: {} }
    'asistenteLexico.noReconocidos.store': { paramsTuple?: []; params?: {} }
    'asistenteLexico.noReconocidos.resolver': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'asistenteLexico.noReconocidos.descartar': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  PUT: {
    'users.roles': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'roles.permissions': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'sedes.usuarios': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'calculosCarbono.guardarReduccion': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  PATCH: {
    'users.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'roles.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'measurement-units.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'regionales.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'centros.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'organizaciones.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'periodos.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'sedes.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'procesos.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'actividades.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'tiposAgua.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'componentesHidricos.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'alcancesEmision.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'actividadesEmision.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'subcategoriasEmision.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'fuentesEmision.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'metodologias.versiones.update': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'versionId': ParamValue} }
    'metodologias.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'factoresEmision.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'parametrosHidricos.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'criteriosCalidadHidricos.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'datosHidricos.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'productosHidricos.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'factoresHidricosProductos.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'seguimientoHidrico.actualizarMeta': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'datosActividadCarbono.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'registroActividad.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'asistenteLexico.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  DELETE: {
    'measurement-units.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'datosHidricos.soporte.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'datosActividadCarbono.eliminarSoporte': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'registroActividad.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'registroActividad.eliminarSoporte': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'asistenteLexico.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
}
declare module '@adonisjs/core/types/http' {
  export interface RoutesList extends ScannedRoutes {}
}
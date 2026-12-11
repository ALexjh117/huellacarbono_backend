/* eslint-disable prettier/prettier */
import type { routes } from './index.ts'

export interface ApiDefinition {
  auth: {
    login: typeof routes['auth.login']
  }
  account: {
    show: typeof routes['account.show']
    logout: typeof routes['account.logout']
  }
  users: {
    options: typeof routes['users.options']
    index: typeof routes['users.index']
    store: typeof routes['users.store']
    roles: typeof routes['users.roles']
    show: typeof routes['users.show']
    update: typeof routes['users.update']
  }
  roles: {
    index: typeof routes['roles.index']
    store: typeof routes['roles.store']
    permissions: typeof routes['roles.permissions']
    show: typeof routes['roles.show']
    update: typeof routes['roles.update']
  }
  measurementUnits: {
    index: typeof routes['measurement-units.index']
    store: typeof routes['measurement-units.store']
    show: typeof routes['measurement-units.show']
    update: typeof routes['measurement-units.update']
    destroy: typeof routes['measurement-units.destroy']
  }
  permissions: {
    index: typeof routes['permissions.index']
  }
  regionales: {
    index: typeof routes['regionales.index']
    store: typeof routes['regionales.store']
    update: typeof routes['regionales.update']
  }
  centros: {
    index: typeof routes['centros.index']
    store: typeof routes['centros.store']
    update: typeof routes['centros.update']
  }
  territorio: {
    departamentos: typeof routes['territorio.departamentos']
    municipios: typeof routes['territorio.municipios']
  }
  organizaciones: {
    index: typeof routes['organizaciones.index']
    store: typeof routes['organizaciones.store']
    sedes: {
      index: typeof routes['organizaciones.sedes.index']
      store: typeof routes['organizaciones.sedes.store']
    }
    periodos: {
      index: typeof routes['organizaciones.periodos.index']
      store: typeof routes['organizaciones.periodos.store']
    }
    show: typeof routes['organizaciones.show']
    update: typeof routes['organizaciones.update']
  }
  periodos: {
    update: typeof routes['periodos.update']
  }
  sedes: {
    procesos: {
      index: typeof routes['sedes.procesos.index']
      store: typeof routes['sedes.procesos.store']
    }
    show: typeof routes['sedes.show']
    update: typeof routes['sedes.update']
    usuarios: typeof routes['sedes.usuarios']
  }
  procesos: {
    actividades: {
      index: typeof routes['procesos.actividades.index']
      store: typeof routes['procesos.actividades.store']
    }
    show: typeof routes['procesos.show']
    update: typeof routes['procesos.update']
  }
  actividades: {
    update: typeof routes['actividades.update']
  }
  tiposAgua: {
    index: typeof routes['tiposAgua.index']
    store: typeof routes['tiposAgua.store']
    show: typeof routes['tiposAgua.show']
    update: typeof routes['tiposAgua.update']
  }
  componentesHidricos: {
    index: typeof routes['componentesHidricos.index']
    store: typeof routes['componentesHidricos.store']
    show: typeof routes['componentesHidricos.show']
    update: typeof routes['componentesHidricos.update']
  }
  alcancesEmision: {
    index: typeof routes['alcancesEmision.index']
    store: typeof routes['alcancesEmision.store']
    show: typeof routes['alcancesEmision.show']
    update: typeof routes['alcancesEmision.update']
  }
  actividadesEmision: {
    index: typeof routes['actividadesEmision.index']
    store: typeof routes['actividadesEmision.store']
    show: typeof routes['actividadesEmision.show']
    update: typeof routes['actividadesEmision.update']
  }
  subcategoriasEmision: {
    index: typeof routes['subcategoriasEmision.index']
    store: typeof routes['subcategoriasEmision.store']
    show: typeof routes['subcategoriasEmision.show']
    update: typeof routes['subcategoriasEmision.update']
  }
  fuentesEmision: {
    index: typeof routes['fuentesEmision.index']
    store: typeof routes['fuentesEmision.store']
    show: typeof routes['fuentesEmision.show']
    update: typeof routes['fuentesEmision.update']
  }
  metodologias: {
    index: typeof routes['metodologias.index']
    store: typeof routes['metodologias.store']
    versiones: typeof routes['metodologias.versiones'] & {
      store: typeof routes['metodologias.versiones.store']
      update: typeof routes['metodologias.versiones.update']
    }
    show: typeof routes['metodologias.show']
    update: typeof routes['metodologias.update']
  }
  factoresEmision: {
    opciones: typeof routes['factoresEmision.opciones']
    cobertura: typeof routes['factoresEmision.cobertura']
    importaciones: {
      index: typeof routes['factoresEmision.importaciones.index']
      previsualizar: typeof routes['factoresEmision.importaciones.previsualizar']
      show: typeof routes['factoresEmision.importaciones.show']
      aplicar: typeof routes['factoresEmision.importaciones.aplicar']
      rechazar: typeof routes['factoresEmision.importaciones.rechazar']
    }
    index: typeof routes['factoresEmision.index']
    store: typeof routes['factoresEmision.store']
    show: typeof routes['factoresEmision.show']
    update: typeof routes['factoresEmision.update']
  }
  parametrosHidricos: {
    opciones: typeof routes['parametrosHidricos.opciones']
    index: typeof routes['parametrosHidricos.index']
    store: typeof routes['parametrosHidricos.store']
    show: typeof routes['parametrosHidricos.show']
    update: typeof routes['parametrosHidricos.update']
  }
  criteriosCalidadHidricos: {
    opciones: typeof routes['criteriosCalidadHidricos.opciones']
    index: typeof routes['criteriosCalidadHidricos.index']
    store: typeof routes['criteriosCalidadHidricos.store']
    show: typeof routes['criteriosCalidadHidricos.show']
    update: typeof routes['criteriosCalidadHidricos.update']
  }
  datosHidricos: {
    opciones: typeof routes['datosHidricos.opciones']
    index: typeof routes['datosHidricos.index']
    store: typeof routes['datosHidricos.store']
    show: typeof routes['datosHidricos.show']
    update: typeof routes['datosHidricos.update']
    soporte: {
      store: typeof routes['datosHidricos.soporte.store']
      show: typeof routes['datosHidricos.soporte.show']
      destroy: typeof routes['datosHidricos.soporte.destroy']
    }
  }
  productosHidricos: {
    index: typeof routes['productosHidricos.index']
    store: typeof routes['productosHidricos.store']
    show: typeof routes['productosHidricos.show']
    update: typeof routes['productosHidricos.update']
  }
  datosHidricosProductos: {
    index: typeof routes['datosHidricosProductos.index']
    store: typeof routes['datosHidricosProductos.store']
  }
  factoresHidricosProductos: {
    opciones: typeof routes['factoresHidricosProductos.opciones']
    index: typeof routes['factoresHidricosProductos.index']
    store: typeof routes['factoresHidricosProductos.store']
    show: typeof routes['factoresHidricosProductos.show']
    update: typeof routes['factoresHidricosProductos.update']
  }
  calculosHidricos: {
    opciones: typeof routes['calculosHidricos.opciones']
    index: typeof routes['calculosHidricos.index']
    store: typeof routes['calculosHidricos.store']
    show: typeof routes['calculosHidricos.show']
  }
  seguimientoHidrico: {
    index: typeof routes['seguimientoHidrico.index']
    metas: typeof routes['seguimientoHidrico.metas']
    crearMeta: typeof routes['seguimientoHidrico.crearMeta']
    actualizarMeta: typeof routes['seguimientoHidrico.actualizarMeta']
  }
  datosActividadCarbono: {
    opciones: typeof routes['datosActividadCarbono.opciones']
    equivalencia: typeof routes['datosActividadCarbono.equivalencia']
    index: typeof routes['datosActividadCarbono.index']
    store: typeof routes['datosActividadCarbono.store']
    show: typeof routes['datosActividadCarbono.show']
    update: typeof routes['datosActividadCarbono.update']
    subirSoporte: typeof routes['datosActividadCarbono.subirSoporte']
    descargarSoporte: typeof routes['datosActividadCarbono.descargarSoporte']
    eliminarSoporte: typeof routes['datosActividadCarbono.eliminarSoporte']
  }
  registroActividad: {
    projects: typeof routes['registroActividad.projects']
    activities: typeof routes['registroActividad.activities']
    periods: typeof routes['registroActividad.periods']
    emissionSources: typeof routes['registroActividad.emissionSources']
    emissionScopes: typeof routes['registroActividad.emissionScopes']
    index: typeof routes['registroActividad.index']
    store: typeof routes['registroActividad.store']
    show: typeof routes['registroActividad.show']
    update: typeof routes['registroActividad.update']
    destroy: typeof routes['registroActividad.destroy']
    subirSoporte: typeof routes['registroActividad.subirSoporte']
    descargarSoporte: typeof routes['registroActividad.descargarSoporte']
    eliminarSoporte: typeof routes['registroActividad.eliminarSoporte']
  }
  calculosCarbono: {
    opciones: typeof routes['calculosCarbono.opciones']
    index: typeof routes['calculosCarbono.index']
    resumen: typeof routes['calculosCarbono.resumen']
    estadisticasOpciones: typeof routes['calculosCarbono.estadisticasOpciones']
    estadisticas: typeof routes['calculosCarbono.estadisticas']
    coberturaFactores: typeof routes['calculosCarbono.coberturaFactores']
    store: typeof routes['calculosCarbono.store']
    informe: typeof routes['calculosCarbono.informe']
    reduccion: typeof routes['calculosCarbono.reduccion']
    guardarReduccion: typeof routes['calculosCarbono.guardarReduccion']
    show: typeof routes['calculosCarbono.show']
  }
  asistenteLexico: {
    vigente: typeof routes['asistenteLexico.vigente']
    opciones: typeof routes['asistenteLexico.opciones']
    index: typeof routes['asistenteLexico.index']
    store: typeof routes['asistenteLexico.store']
    update: typeof routes['asistenteLexico.update']
    destroy: typeof routes['asistenteLexico.destroy']
    importar: typeof routes['asistenteLexico.importar']
    noReconocidos: {
      store: typeof routes['asistenteLexico.noReconocidos.store']
      index: typeof routes['asistenteLexico.noReconocidos.index']
      resolver: typeof routes['asistenteLexico.noReconocidos.resolver']
      descartar: typeof routes['asistenteLexico.noReconocidos.descartar']
    }
  }
}

import type CriterioCalidadHidrico from '#models/criterio_calidad_hidrico'
import { decimalTexto, fechaTexto } from '#services/catalogo_reglas'
import { BaseTransformer } from '@adonisjs/core/transformers'

export default class CriterioCalidadHidricoTransformer extends BaseTransformer<CriterioCalidadHidrico> {
  toObject() {
    return {
      id: this.resource.id,
      contaminanteHidricoId: this.resource.contaminanteHidricoId,
      contaminanteNombre: this.resource.contaminante?.nombre ?? null,
      contaminanteCodigo: this.resource.contaminante?.codigo ?? null,
      unidadConcentracionId: this.resource.unidadConcentracionId,
      unidadConcentracionSimbolo: this.resource.unidadConcentracion?.simbolo ?? null,
      cuerpoReceptor: this.resource.cuerpoReceptor,
      concentracionMaxima: decimalTexto(this.resource.concentracionMaxima),
      concentracionNatural: decimalTexto(this.resource.concentracionNatural),
      fuente: this.resource.fuente,
      fechaCriterio: fechaTexto(this.resource.fechaCriterio),
      fechaInicioVigencia: fechaTexto(this.resource.fechaInicioVigencia),
      fechaFinVigencia: fechaTexto(this.resource.fechaFinVigencia),
      active: this.resource.estado,
    }
  }
}

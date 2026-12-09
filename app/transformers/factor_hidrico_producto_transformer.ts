import type FactorHidricoProducto from '#models/factor_hidrico_producto'
import { decimalTexto, fechaTexto } from '#services/catalogo_reglas'
import { BaseTransformer } from '@adonisjs/core/transformers'

function factorTexto(valor: string | null) {
  return valor === null || valor === undefined ? null : decimalTexto(valor)
}

export default class FactorHidricoProductoTransformer extends BaseTransformer<FactorHidricoProducto> {
  toObject() {
    return {
      id: this.resource.id,
      productoHidricoId: this.resource.productoHidricoId,
      productoNombre: this.resource.producto?.nombre ?? null,
      productoCodigo: this.resource.producto?.codigo ?? null,
      unidadFuncionalId: this.resource.unidadFuncionalId,
      unidadFuncionalSimbolo: this.resource.unidadFuncional?.simbolo ?? null,
      unidadFactorId: this.resource.unidadFactorId,
      unidadFactorSimbolo: this.resource.unidadFactor?.simbolo ?? null,
      factorVerde: factorTexto(this.resource.factorVerde),
      factorAzul: factorTexto(this.resource.factorAzul),
      factorGris: factorTexto(this.resource.factorGris),
      factorTotal: factorTexto(this.resource.factorTotal),
      paisProduccion: this.resource.paisProduccion,
      region: this.resource.region,
      sistemaProductivo: this.resource.sistemaProductivo,
      anioReferencia: this.resource.anioReferencia,
      fuenteBibliografica: this.resource.fuenteBibliografica,
      metodologia: this.resource.metodologia,
      fechaInicioVigencia: fechaTexto(this.resource.fechaInicioVigencia),
      fechaFinVigencia: fechaTexto(this.resource.fechaFinVigencia),
      estadoAprobacion: this.resource.estadoAprobacion,
      esReferenciaGlobal: this.resource.esReferenciaGlobal,
      active: this.resource.estado,
    }
  }
}

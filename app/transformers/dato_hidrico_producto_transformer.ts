import type DatoHidricoProducto from '#models/dato_hidrico_producto'
import { decimalTexto, fechaTexto } from '#services/catalogo_reglas'
import { BaseTransformer } from '@adonisjs/core/transformers'

export default class DatoHidricoProductoTransformer extends BaseTransformer<DatoHidricoProducto> {
  toObject() {
    return {
      id: this.resource.id,
      organizacionId: this.resource.organizacionId,
      sedeId: this.resource.sedeId,
      periodoId: this.resource.periodoId,
      productoHidricoId: this.resource.productoHidricoId,
      productoNombre: this.resource.producto?.nombre ?? null,
      factorHidricoProductoId: this.resource.factorHidricoProductoId,
      unidadId: this.resource.unidadId,
      unidadSimbolo: this.resource.unidad?.simbolo ?? null,
      cantidad: decimalTexto(this.resource.cantidad),
      paisOrigen: this.resource.paisOrigen,
      regionOrigen: this.resource.regionOrigen,
      fuenteDato: this.resource.fuenteDato,
      observacion: this.resource.observacion,
      estadoRegistro: this.resource.estadoRegistro,
      fechaDato: fechaTexto(this.resource.fechaDato),
    }
  }
}

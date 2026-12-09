import type ProductoHidrico from '#models/producto_hidrico'
import { BaseTransformer } from '@adonisjs/core/transformers'

export default class ProductoHidricoTransformer extends BaseTransformer<ProductoHidrico> {
  toObject() {
    return {
      id: this.resource.id,
      codigo: this.resource.codigo,
      nombre: this.resource.nombre,
      categoria: this.resource.categoria,
      descripcion: this.resource.descripcion,
      active: this.resource.estado,
    }
  }
}

import DatoHidricoProductoService from '#services/dato_hidrico_producto_service'
import DatoHidricoProductoTransformer from '#transformers/dato_hidrico_producto_transformer'
import {
  createDatoHidricoProductoValidator,
  listDatoHidricoProductoValidator,
} from '#validators/dato_hidrico_producto'
import type { HttpContext } from '@adonisjs/core/http'

export default class DatosHidricosProductosController {
  async index({ auth, request, serialize }: HttpContext) {
    const query = await request.validateUsing(listDatoHidricoProductoValidator, {
      data: {
        organizacionId: request.input('organizacionId'),
        periodoId: request.input('periodoId'),
        sedeId: request.input('sedeId'),
      },
    })
    const datos = await new DatoHidricoProductoService().list(
      auth.getUserOrFail().id,
      query.organizacionId,
      { periodoId: query.periodoId, sedeId: query.sedeId }
    )
    return serialize(DatoHidricoProductoTransformer.transform(datos))
  }

  async store({ auth, request, serialize }: HttpContext) {
    const payload = await request.validateUsing(createDatoHidricoProductoValidator)
    const dato = await new DatoHidricoProductoService().create(auth.getUserOrFail().id, payload)
    return serialize(DatoHidricoProductoTransformer.transform(dato))
  }
}

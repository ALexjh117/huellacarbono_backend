import ProductoHidricoService from '#services/producto_hidrico_service'
import ProductoHidricoTransformer from '#transformers/producto_hidrico_transformer'
import {
  createProductoHidricoValidator,
  listProductoHidricoValidator,
  updateProductoHidricoValidator,
} from '#validators/producto_hidrico'
import { Exception } from '@adonisjs/core/exceptions'
import type { HttpContext } from '@adonisjs/core/http'

function resourceId(value: string) {
  const id = Number(value)
  if (!Number.isInteger(id) || id < 1) {
    throw new Exception('El producto hídrico no existe', { status: 404, code: 'E_NOT_FOUND' })
  }
  return id
}

function bandera(valor: unknown) {
  if (valor === true || valor === 'true' || valor === '1' || valor === 1) return true
  if (valor === false || valor === 'false' || valor === '0' || valor === 0) return false
  return undefined
}

export default class ProductosHidricosController {
  async index({ request, serialize }: HttpContext) {
    const query = await request.validateUsing(listProductoHidricoValidator, {
      data: {
        includeInactive: bandera(request.input('includeInactive')),
        categoria: request.input('categoria'),
        q: request.input('q'),
      },
    })
    const productos = await new ProductoHidricoService().list(
      query.includeInactive ?? false,
      query.categoria,
      query.q
    )
    return serialize(ProductoHidricoTransformer.transform(productos))
  }

  async show({ params, serialize }: HttpContext) {
    const producto = await new ProductoHidricoService().show(resourceId(params.id))
    return serialize(ProductoHidricoTransformer.transform(producto))
  }

  async store({ request, serialize }: HttpContext) {
    const payload = await request.validateUsing(createProductoHidricoValidator)
    const producto = await new ProductoHidricoService().create(payload)
    return serialize(ProductoHidricoTransformer.transform(producto))
  }

  async update({ params, request, serialize }: HttpContext) {
    const payload = await request.validateUsing(updateProductoHidricoValidator)
    const producto = await new ProductoHidricoService().update(resourceId(params.id), payload)
    return serialize(ProductoHidricoTransformer.transform(producto))
  }
}

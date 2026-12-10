import FactorHidricoProductoService from '#services/factor_hidrico_producto_service'
import ReferenciaService from '#services/referencia_service'
import FactorHidricoProductoTransformer from '#transformers/factor_hidrico_producto_transformer'
import {
  createFactorHidricoProductoValidator,
  listFactorHidricoProductoValidator,
  updateFactorHidricoProductoValidator,
} from '#validators/factor_hidrico_producto'
import { Exception } from '@adonisjs/core/exceptions'
import type { HttpContext } from '@adonisjs/core/http'

function resourceId(value: string) {
  const id = Number(value)
  if (!Number.isInteger(id) || id < 1) {
    throw new Exception('El factor hídrico de producto no existe', {
      status: 404,
      code: 'E_NOT_FOUND',
    })
  }
  return id
}

function bandera(valor: unknown) {
  if (valor === true || valor === 'true' || valor === '1' || valor === 1) return true
  if (valor === false || valor === 'false' || valor === '0' || valor === 0) return false
  return undefined
}

export default class FactoresHidricosProductosController {
  async opciones({ serialize }: HttpContext) {
    const unidades = await new ReferenciaService().unidades()
    return serialize({ unidades })
  }

  async index({ request, serialize }: HttpContext) {
    const query = await request.validateUsing(listFactorHidricoProductoValidator, {
      data: {
        productoHidricoId: request.input('productoHidricoId'),
        includeInactive: bandera(request.input('includeInactive')),
        soloAprobados: bandera(request.input('soloAprobados')),
        vigentesEn: request.input('vigentesEn'),
      },
    })
    const factores = await new FactorHidricoProductoService().list(query)
    return serialize(FactorHidricoProductoTransformer.transform(factores))
  }

  async show({ params, serialize }: HttpContext) {
    const factor = await new FactorHidricoProductoService().show(resourceId(params.id))
    return serialize(FactorHidricoProductoTransformer.transform(factor))
  }

  async store({ request, serialize }: HttpContext) {
    const payload = await request.validateUsing(createFactorHidricoProductoValidator)
    const factor = await new FactorHidricoProductoService().create(payload)
    await factor.load('producto')
    await factor.load('unidadFuncional')
    await factor.load('unidadFactor')
    return serialize(FactorHidricoProductoTransformer.transform(factor))
  }

  async update({ params, request, serialize }: HttpContext) {
    const payload = await request.validateUsing(updateFactorHidricoProductoValidator)
    const factor = await new FactorHidricoProductoService().update(resourceId(params.id), payload)
    await factor.load('producto')
    await factor.load('unidadFuncional')
    await factor.load('unidadFactor')
    return serialize(FactorHidricoProductoTransformer.transform(factor))
  }
}

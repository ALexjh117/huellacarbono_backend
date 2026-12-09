import CalculoHidricoService from '#services/calculo_hidrico_service'
import CalculoHidricoTransformer from '#transformers/calculo_hidrico_transformer'
import {
  createCalculoHidricoValidator,
  listCalculoHidricoValidator,
} from '#validators/calculo_hidrico'
import { Exception } from '@adonisjs/core/exceptions'
import type { HttpContext } from '@adonisjs/core/http'

function resourceId(value: string) {
  const id = Number(value)
  if (!Number.isInteger(id) || id < 1) {
    throw new Exception('El cálculo hídrico no existe', { status: 404, code: 'E_NOT_FOUND' })
  }
  return id
}

/**
 * Orquesta el cálculo hídrico. Las fórmulas viven en app/services/hidrica/*
 * (contrato Alex ↔ Sofía). Este controlador solo valida, delega y serializa.
 */
export default class CalculosHidricosController {
  async index({ auth, request, serialize }: HttpContext) {
    const query = await request.validateUsing(listCalculoHidricoValidator, {
      data: {
        organizacionId: request.input('organizacionId'),
        periodoId: request.input('periodoId'),
        sedeId: request.input('sedeId'),
      },
    })
    const calculos = await new CalculoHidricoService().list(auth.getUserOrFail().id, query)
    return serialize(CalculoHidricoTransformer.transform(calculos))
  }

  async show({ auth, params, serialize }: HttpContext) {
    const calculo = await new CalculoHidricoService().show(
      resourceId(params.id),
      auth.getUserOrFail().id
    )
    return serialize(CalculoHidricoTransformer.transform(calculo))
  }

  async store({ auth, request, serialize }: HttpContext) {
    const payload = await request.validateUsing(createCalculoHidricoValidator)
    const calculo = await new CalculoHidricoService().create(auth.getUserOrFail().id, payload)
    return serialize(CalculoHidricoTransformer.transform(calculo))
  }
}

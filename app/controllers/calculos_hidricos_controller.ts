import CalculoHidricoService from '#services/calculo_hidrico_service'
import CalculoHidricoTransformer from '#transformers/calculo_hidrico_transformer'
import {
  createCalculoHidricoValidator,
  listCalculoHidricoValidator,
  opcionesCalculoHidricoValidator,
} from '#validators/calculo_hidrico'
import { Exception } from '@adonisjs/core/exceptions'
import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'

function resourceId(value: string) {
  const id = Number(value)
  if (!Number.isInteger(id) || id < 1) {
    throw new Exception('El cálculo hídrico no existe', { status: 404, code: 'E_NOT_FOUND' })
  }
  return id
}

function fechaIso(valor: DateTime | null | undefined) {
  return valor ? valor.toISODate() : null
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

  async opciones({ auth, request }: HttpContext) {
    const query = await request.validateUsing(opcionesCalculoHidricoValidator, {
      data: { organizacionId: request.input('organizacionId') },
    })
    const opciones = await new CalculoHidricoService().opciones(
      auth.getUserOrFail().id,
      query.organizacionId
    )
    return {
      data: {
        periodos: opciones.periodos.map((p) => ({
          id: p.id,
          nombre: p.nombre,
          fechaInicio: fechaIso(p.fechaInicio),
          fechaFin: fechaIso(p.fechaFin),
          estado: p.estado,
        })),
        sedes: opciones.sedes.map((s) => ({
          id: s.id,
          nombre: s.nombre,
          codigo: s.codigo,
        })),
        versiones: opciones.versiones.map((v) => ({
          id: v.id,
          numeroVersion: v.numeroVersion,
          metodologiaId: v.metodologiaId,
          metodologiaNombre: v.metodologia?.nombre ?? null,
          fechaInicioVigencia: fechaIso(v.fechaInicioVigencia),
          fechaFinVigencia: fechaIso(v.fechaFinVigencia),
        })),
      },
    }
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

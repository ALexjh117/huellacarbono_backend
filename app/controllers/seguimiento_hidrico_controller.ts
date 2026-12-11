import type MetaHuellaHidrica from '#models/meta_huella_hidrica'
import MetaHuellaHidricaService from '#services/meta_huella_hidrica_service'
import SeguimientoHidricoService from '#services/seguimiento_hidrico_service'
import {
  createMetaHidricaValidator,
  listMetaHidricaValidator,
  seguimientoHidricoValidator,
  updateMetaHidricaValidator,
} from '#validators/meta_huella_hidrica'
import { Exception } from '@adonisjs/core/exceptions'
import type { HttpContext } from '@adonisjs/core/http'

function metaId(value: string) {
  const id = Number(value)
  if (!Number.isInteger(id) || id < 1) {
    throw new Exception('La meta hídrica no existe', { status: 404, code: 'E_NOT_FOUND' })
  }
  return id
}

function metaJson(meta: MetaHuellaHidrica) {
  return {
    id: meta.id,
    sedeId: meta.sedeId,
    sedeNombre: meta.sede?.nombre ?? null,
    periodoId: meta.periodoId,
    periodoNombre: meta.periodo?.nombre ?? null,
    periodoFin: meta.periodo?.fechaFin?.toISODate() ?? null,
    porcentajeReduccion: Number(meta.porcentajeReduccion),
    observacion: meta.observacion,
    active: meta.estado,
  }
}

/** Histórico comparativo por periodos, metas de reducción y alertas de huella hídrica. */
export default class SeguimientoHidricoController {
  async seguimiento({ auth, request }: HttpContext) {
    const query = await request.validateUsing(seguimientoHidricoValidator, {
      data: {
        organizacionId: request.input('organizacionId'),
        sedeId: request.input('sedeId'),
      },
    })
    const data = await new SeguimientoHidricoService().seguimiento(
      auth.getUserOrFail().id,
      query.organizacionId,
      query.sedeId
    )
    return { data }
  }

  async metas({ auth, request }: HttpContext) {
    const query = await request.validateUsing(listMetaHidricaValidator, {
      data: {
        organizacionId: request.input('organizacionId'),
        sedeId: request.input('sedeId'),
      },
    })
    const metas = await new MetaHuellaHidricaService().list(auth.getUserOrFail().id, query)
    return { data: metas.map(metaJson) }
  }

  async crearMeta({ auth, request }: HttpContext) {
    const payload = await request.validateUsing(createMetaHidricaValidator)
    const meta = await new MetaHuellaHidricaService().create(auth.getUserOrFail().id, payload)
    return { data: metaJson(meta) }
  }

  async actualizarMeta({ auth, params, request }: HttpContext) {
    const payload = await request.validateUsing(updateMetaHidricaValidator)
    const meta = await new MetaHuellaHidricaService().update(
      auth.getUserOrFail().id,
      metaId(params.id),
      payload
    )
    return { data: metaJson(meta) }
  }
}

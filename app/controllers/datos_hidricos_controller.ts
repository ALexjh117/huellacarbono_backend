import DatoHidricoService from '#services/dato_hidrico_service'
import DatoHidricoTransformer from '#transformers/dato_hidrico_transformer'
import {
  createDatoHidricoValidator,
  listDatoHidricoValidator,
  opcionesDatoHidricoValidator,
  updateDatoHidricoValidator,
} from '#validators/dato_hidrico'
import { Exception } from '@adonisjs/core/exceptions'
import type { HttpContext } from '@adonisjs/core/http'

function resourceId(value: string) {
  const id = Number(value)
  if (!Number.isInteger(id) || id < 1) {
    throw new Exception('El dato hídrico no existe', { status: 404, code: 'E_NOT_FOUND' })
  }
  return id
}

export default class DatosHidricosController {
  async opciones({ auth, request, serialize }: HttpContext) {
    const query = await request.validateUsing(opcionesDatoHidricoValidator, {
      data: {
        organizacionId: request.input('organizacionId'),
        sedeId: request.input('sedeId'),
      },
    })
    const opciones = await new DatoHidricoService().opciones(
      auth.getUserOrFail().id,
      query.organizacionId,
      query.sedeId
    )
    return serialize({
      periodos: opciones.periodos.map((p) => ({
        id: p.id,
        nombre: p.nombre,
        fechaInicio: p.fechaInicio.toISODate(),
        fechaFin: p.fechaFin.toISODate(),
        estado: p.estado,
      })),
      actividades: opciones.actividades.map((a) => ({
        id: a.id,
        nombre: a.nombre,
        procesoId: a.procesoId,
        sedeId: a.proceso?.sedeId ?? null,
        sedeNombre: a.proceso?.sede?.nombre ?? null,
      })),
      tiposAgua: opciones.tiposAgua.map((t) => ({
        id: t.id,
        codigo: t.codigo,
        nombre: t.nombre,
      })),
      componentes: opciones.componentes.map((c) => ({
        id: c.id,
        codigo: c.codigo,
        nombre: c.nombre,
      })),
      unidades: opciones.unidades.map((u) => ({
        id: u.id,
        codigo: u.codigo,
        simbolo: u.simbolo,
        nombre: u.nombre,
        magnitud: u.magnitud,
      })),
      contaminantes: opciones.contaminantes.map((c) => ({
        id: c.id,
        codigo: c.codigo,
        nombre: c.nombre,
      })),
    })
  }

  async index({ auth, request, serialize }: HttpContext) {
    const query = await request.validateUsing(listDatoHidricoValidator, {
      data: {
        organizacionId: request.input('organizacionId'),
        periodoId: request.input('periodoId'),
        sedeId: request.input('sedeId'),
        tipoRegistro: request.input('tipoRegistro'),
      },
    })
    const datos = await new DatoHidricoService().list(auth.getUserOrFail().id, query.organizacionId, {
      periodoId: query.periodoId,
      sedeId: query.sedeId,
      tipoRegistro: query.tipoRegistro,
    })
    return serialize(DatoHidricoTransformer.transform(datos))
  }

  async show({ auth, params, serialize }: HttpContext) {
    const dato = await new DatoHidricoService().show(resourceId(params.id), auth.getUserOrFail().id)
    return serialize(DatoHidricoTransformer.transform(dato))
  }

  async store({ auth, request, serialize }: HttpContext) {
    const payload = await request.validateUsing(createDatoHidricoValidator)
    const dato = await new DatoHidricoService().create(auth.getUserOrFail().id, payload)
    return serialize(DatoHidricoTransformer.transform(dato))
  }

  async update({ auth, params, request, serialize }: HttpContext) {
    const payload = await request.validateUsing(updateDatoHidricoValidator)
    const dato = await new DatoHidricoService().update(
      resourceId(params.id),
      auth.getUserOrFail().id,
      payload
    )
    return serialize(DatoHidricoTransformer.transform(dato))
  }
}

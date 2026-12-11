import MetaHuellaHidrica from '#models/meta_huella_hidrica'
import PeriodoMedicion from '#models/periodo_medicion'
import Sede from '#models/sede'
import { limpiar } from '#services/catalogo_reglas'
import { rethrowDatabaseError } from '#services/database_error'
import {
  exigirAccesoOrganizacion,
  obtenerOrganizacionesAutorizadas,
} from '#services/access_control'
import { Exception } from '@adonisjs/core/exceptions'

type CrearPayload = {
  sedeId: number
  periodoId: number
  porcentajeReduccion: number
  observacion?: string | null
}

type ActualizarPayload = {
  porcentajeReduccion?: number
  observacion?: string | null
  active?: boolean
}

function noExiste(): never {
  throw new Exception('La meta hídrica no existe', { status: 404, code: 'E_NOT_FOUND' })
}

function conRelaciones() {
  return MetaHuellaHidrica.query().preload('sede').preload('periodo')
}

export default class MetaHuellaHidricaService {
  async list(usuarioId: number, filtros: { organizacionId: number; sedeId?: number }) {
    await exigirAccesoOrganizacion(usuarioId, filtros.organizacionId)
    const consulta = conRelaciones()
      .whereHas('sede', (sede) => sede.where('organizacionId', filtros.organizacionId))
      .orderBy('id', 'desc')
    if (filtros.sedeId) consulta.where('sedeId', filtros.sedeId)
    return consulta
  }

  async create(usuarioId: number, payload: CrearPayload) {
    const sede = await Sede.find(payload.sedeId)
    if (!sede) {
      throw new Exception('La sede no existe', { status: 422, code: 'E_VALIDATION' })
    }
    await exigirAccesoOrganizacion(usuarioId, sede.organizacionId)
    const periodo = await PeriodoMedicion.find(payload.periodoId)
    if (!periodo || periodo.organizacionId !== sede.organizacionId) {
      throw new Exception('El periodo no pertenece a la organización de la sede', {
        status: 422,
        code: 'E_VALIDATION',
      })
    }
    const existente = await MetaHuellaHidrica.query()
      .where('sedeId', sede.id)
      .where('periodoId', periodo.id)
      .where('estado', true)
      .first()
    if (existente) {
      throw new Exception('Ya hay una meta activa para esa sede y periodo; edítala', {
        status: 409,
        code: 'E_CONFLICT',
      })
    }

    try {
      const meta = await MetaHuellaHidrica.create({
        sedeId: sede.id,
        periodoId: periodo.id,
        porcentajeReduccion: String(payload.porcentajeReduccion),
        observacion: limpiar(payload.observacion) ?? null,
        usuarioId,
        estado: true,
      })
      return this.show(usuarioId, meta.id)
    } catch (error) {
      if (error instanceof Exception) throw error
      rethrowDatabaseError(error, 'No se pudo crear la meta hídrica')
    }
  }

  async update(usuarioId: number, id: number, payload: ActualizarPayload) {
    const meta = await this.show(usuarioId, id)
    if (payload.active === true && !meta.estado) {
      const otra = await MetaHuellaHidrica.query()
        .where('sedeId', meta.sedeId)
        .where('periodoId', meta.periodoId)
        .where('estado', true)
        .whereNot('id', meta.id)
        .first()
      if (otra) {
        throw new Exception('Ya hay otra meta activa para esa sede y periodo', {
          status: 409,
          code: 'E_CONFLICT',
        })
      }
    }
    if (payload.porcentajeReduccion !== undefined) {
      meta.porcentajeReduccion = String(payload.porcentajeReduccion)
    }
    if (payload.observacion !== undefined) meta.observacion = limpiar(payload.observacion) ?? null
    if (payload.active !== undefined) meta.estado = payload.active
    try {
      await meta.save()
    } catch (error) {
      rethrowDatabaseError(error, 'No se pudo actualizar la meta hídrica')
    }
    return this.show(usuarioId, id)
  }

  async show(usuarioId: number, id: number) {
    const meta = await conRelaciones().where('id', id).first()
    if (!meta) noExiste()
    const organizaciones = await obtenerOrganizacionesAutorizadas(usuarioId)
    if (organizaciones !== null && !organizaciones.includes(meta.sede.organizacionId)) noExiste()
    return meta
  }
}

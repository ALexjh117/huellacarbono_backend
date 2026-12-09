import DatoHidricoProducto from '#models/dato_hidrico_producto'
import FactorHidricoProducto from '#models/factor_hidrico_producto'
import PeriodoMedicion from '#models/periodo_medicion'
import Sede from '#models/sede'
import { aFecha, exigirActivo, limpiar } from '#services/catalogo_reglas'
import { rethrowDatabaseError } from '#services/database_error'
import { exigirAccesoOrganizacion } from '#services/access_control'
import { Exception } from '@adonisjs/core/exceptions'

type CrearPayload = {
  organizacionId: number
  periodoId: number
  sedeId?: number | null
  productoHidricoId: number
  factorHidricoProductoId?: number | null
  unidadId: number
  cantidad: string
  paisOrigen?: string | null
  regionOrigen?: string | null
  fuenteDato?: string | null
  observacion?: string | null
  fechaDato?: string | null
}

export default class DatoHidricoProductoService {
  async list(
    usuarioId: number,
    organizacionId: number,
    filtros: { periodoId?: number; sedeId?: number } = {}
  ) {
    await exigirAccesoOrganizacion(usuarioId, organizacionId)
    const query = DatoHidricoProducto.query()
      .where('organizacionId', organizacionId)
      .preload('producto')
      .preload('factor')
      .preload('unidad')
      .preload('sede')
      .preload('periodo')
      .orderBy('id', 'desc')
      .limit(200)
    if (filtros.periodoId) query.where('periodoId', filtros.periodoId)
    if (filtros.sedeId) query.where('sedeId', filtros.sedeId)
    return query
  }

  async create(usuarioId: number, payload: CrearPayload) {
    await exigirAccesoOrganizacion(usuarioId, payload.organizacionId)
    const periodo = await PeriodoMedicion.find(payload.periodoId)
    if (!periodo || periodo.organizacionId !== payload.organizacionId) {
      throw new Exception('El periodo no pertenece a la organización', {
        status: 422,
        code: 'E_VALIDATION',
      })
    }
    if (payload.sedeId) {
      const sede = await Sede.find(payload.sedeId)
      if (!sede || sede.organizacionId !== payload.organizacionId) {
        throw new Exception('La sede no pertenece a la organización', {
          status: 422,
          code: 'E_VALIDATION',
        })
      }
    }
    await exigirActivo(
      'producto_hidrico',
      'id_producto_hidrico',
      payload.productoHidricoId,
      'El producto no existe',
      'El producto está inactivo'
    )
    await exigirActivo(
      'unidad_medida',
      'id_unidad',
      payload.unidadId,
      'La unidad no existe',
      'La unidad está inactiva'
    )
    if (payload.factorHidricoProductoId) {
      const factor = await FactorHidricoProducto.find(payload.factorHidricoProductoId)
      if (!factor || factor.productoHidricoId !== payload.productoHidricoId) {
        throw new Exception('El factor no corresponde al producto indicado', {
          status: 422,
          code: 'E_VALIDATION',
        })
      }
    }

    const fechaDato = payload.fechaDato ? aFecha(payload.fechaDato) : null
    if (fechaDato) {
      const dia = fechaDato.toISODate()
      const inicio = periodo.fechaInicio.toISODate()
      const fin = periodo.fechaFin.toISODate()
      if (!dia || !inicio || !fin || dia < inicio || dia > fin) {
        throw new Exception('La fecha del dato tiene que caer dentro del periodo', {
          status: 422,
          code: 'E_VALIDATION',
        })
      }
    }

    try {
      const dato = await DatoHidricoProducto.create({
        organizacionId: payload.organizacionId,
        sedeId: payload.sedeId ?? null,
        periodoId: payload.periodoId,
        productoHidricoId: payload.productoHidricoId,
        factorHidricoProductoId: payload.factorHidricoProductoId ?? null,
        unidadId: payload.unidadId,
        usuarioRegistroId: usuarioId,
        cantidad: payload.cantidad,
        paisOrigen: limpiar(payload.paisOrigen) ?? null,
        regionOrigen: limpiar(payload.regionOrigen) ?? null,
        fuenteDato: limpiar(payload.fuenteDato) ?? null,
        observacion: limpiar(payload.observacion) ?? null,
        estadoRegistro: 'REGISTRADO',
        fechaDato,
      })
      await dato.load('producto')
      await dato.load('factor')
      await dato.load('unidad')
      return dato
    } catch (error) {
      rethrowDatabaseError(error, 'No se pudo registrar el uso del producto hídrico')
    }
  }
}

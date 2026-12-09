import FactorHidricoProducto from '#models/factor_hidrico_producto'
import { aFecha, exigirActivo, limpiar } from '#services/catalogo_reglas'
import { rethrowDatabaseError } from '#services/database_error'
import { Exception } from '@adonisjs/core/exceptions'
import { DateTime } from 'luxon'

type CrearPayload = {
  productoHidricoId: number
  unidadFuncionalId: number
  unidadFactorId: number
  factorVerde?: string | null
  factorAzul?: string | null
  factorGris?: string | null
  factorTotal?: string | null
  paisProduccion?: string | null
  region?: string | null
  sistemaProductivo?: string | null
  anioReferencia?: number | null
  fuenteBibliografica: string
  metodologia?: string | null
  fechaInicioVigencia: string
  fechaFinVigencia?: string | null
  estadoAprobacion?: 'BORRADOR' | 'PENDIENTE' | 'APROBADO' | 'RECHAZADO'
  esReferenciaGlobal?: boolean
}

type ActualizarPayload = Partial<Omit<CrearPayload, 'productoHidricoId'>> & {
  estado?: boolean
}

function exigirAlMenosUnFactor(payload: {
  factorVerde?: string | null
  factorAzul?: string | null
  factorGris?: string | null
  factorTotal?: string | null
}) {
  const valores = [
    payload.factorVerde,
    payload.factorAzul,
    payload.factorGris,
    payload.factorTotal,
  ]
  if (valores.every((v) => v === null || v === undefined)) {
    throw new Exception(
      'Debe registrar al menos un factor (verde, azul, gris o total). Null significa no disponible, no use cero inventado',
      { status: 422, code: 'E_VALIDATION' }
    )
  }
}

export default class FactorHidricoProductoService {
  async list(filtros: {
    productoHidricoId?: number
    includeInactive?: boolean
    soloAprobados?: boolean
    vigentesEn?: string
  }) {
    const query = FactorHidricoProducto.query()
      .preload('producto')
      .preload('unidadFuncional')
      .preload('unidadFactor')
      .orderBy('id_factor_hidrico_producto', 'desc')

    if (filtros.productoHidricoId) {
      query.where('id_producto_hidrico', filtros.productoHidricoId)
    }
    if (!filtros.includeInactive) query.where('estado', true)
    if (filtros.soloAprobados) query.where('estado_aprobacion', 'APROBADO')
    if (filtros.vigentesEn) {
      const fecha = aFecha(filtros.vigentesEn)
      const dia = fecha.toISODate()!
      query
        .where('fecha_inicio_vigencia', '<=', dia)
        .where((builder) => {
          builder.whereNull('fecha_fin_vigencia').orWhere('fecha_fin_vigencia', '>=', dia)
        })
    }
    return query
  }

  async show(id: number) {
    return FactorHidricoProducto.query()
      .where('id_factor_hidrico_producto', id)
      .preload('producto')
      .preload('unidadFuncional')
      .preload('unidadFactor')
      .firstOrFail()
  }

  async create(payload: CrearPayload) {
    exigirAlMenosUnFactor(payload)
    await exigirActivo(
      'producto_hidrico',
      'id_producto_hidrico',
      payload.productoHidricoId,
      'El producto hídrico no existe',
      'El producto hídrico está inactivo'
    )
    await exigirActivo(
      'unidad_medida',
      'id_unidad',
      payload.unidadFuncionalId,
      'La unidad funcional no existe',
      'La unidad funcional está inactiva'
    )
    await exigirActivo(
      'unidad_medida',
      'id_unidad',
      payload.unidadFactorId,
      'La unidad del factor no existe',
      'La unidad del factor está inactiva'
    )

    if (!payload.fuenteBibliografica.trim()) {
      throw new Exception('La fuente bibliográfica es obligatoria', {
        status: 422,
        code: 'E_VALIDATION',
      })
    }

    try {
      return await FactorHidricoProducto.create({
        productoHidricoId: payload.productoHidricoId,
        unidadFuncionalId: payload.unidadFuncionalId,
        unidadFactorId: payload.unidadFactorId,
        factorVerde: payload.factorVerde ?? null,
        factorAzul: payload.factorAzul ?? null,
        factorGris: payload.factorGris ?? null,
        factorTotal: payload.factorTotal ?? null,
        paisProduccion: limpiar(payload.paisProduccion) ?? null,
        region: limpiar(payload.region) ?? null,
        sistemaProductivo: limpiar(payload.sistemaProductivo) ?? null,
        anioReferencia: payload.anioReferencia ?? null,
        fuenteBibliografica: payload.fuenteBibliografica.trim(),
        metodologia: limpiar(payload.metodologia) ?? null,
        fechaInicioVigencia: aFecha(payload.fechaInicioVigencia),
        fechaFinVigencia: payload.fechaFinVigencia
          ? aFecha(payload.fechaFinVigencia)
          : null,
        estadoAprobacion: payload.estadoAprobacion ?? 'BORRADOR',
        esReferenciaGlobal: payload.esReferenciaGlobal ?? false,
        estado: true,
      })
    } catch (error) {
      rethrowDatabaseError(error, 'No se pudo crear el factor hídrico de producto')
    }
  }

  async update(id: number, payload: ActualizarPayload) {
    const factor = await this.show(id)
    const merge = {
      factorVerde: payload.factorVerde !== undefined ? payload.factorVerde : factor.factorVerde,
      factorAzul: payload.factorAzul !== undefined ? payload.factorAzul : factor.factorAzul,
      factorGris: payload.factorGris !== undefined ? payload.factorGris : factor.factorGris,
      factorTotal: payload.factorTotal !== undefined ? payload.factorTotal : factor.factorTotal,
    }
    exigirAlMenosUnFactor(merge)

    if (payload.unidadFuncionalId !== undefined) {
      await exigirActivo(
        'unidad_medida',
        'id_unidad',
        payload.unidadFuncionalId,
        'La unidad funcional no existe',
        'La unidad funcional está inactiva'
      )
      factor.unidadFuncionalId = payload.unidadFuncionalId
    }
    if (payload.unidadFactorId !== undefined) {
      await exigirActivo(
        'unidad_medida',
        'id_unidad',
        payload.unidadFactorId,
        'La unidad del factor no existe',
        'La unidad del factor está inactiva'
      )
      factor.unidadFactorId = payload.unidadFactorId
    }
    if (payload.factorVerde !== undefined) factor.factorVerde = payload.factorVerde
    if (payload.factorAzul !== undefined) factor.factorAzul = payload.factorAzul
    if (payload.factorGris !== undefined) factor.factorGris = payload.factorGris
    if (payload.factorTotal !== undefined) factor.factorTotal = payload.factorTotal
    if (payload.paisProduccion !== undefined)
      factor.paisProduccion = limpiar(payload.paisProduccion) ?? null
    if (payload.region !== undefined) factor.region = limpiar(payload.region) ?? null
    if (payload.sistemaProductivo !== undefined)
      factor.sistemaProductivo = limpiar(payload.sistemaProductivo) ?? null
    if (payload.anioReferencia !== undefined) factor.anioReferencia = payload.anioReferencia
    if (payload.fuenteBibliografica !== undefined)
      factor.fuenteBibliografica = payload.fuenteBibliografica.trim()
    if (payload.metodologia !== undefined)
      factor.metodologia = limpiar(payload.metodologia) ?? null
    if (payload.fechaInicioVigencia !== undefined)
      factor.fechaInicioVigencia = aFecha(payload.fechaInicioVigencia)
    if (payload.fechaFinVigencia !== undefined) {
      factor.fechaFinVigencia = payload.fechaFinVigencia
        ? aFecha(payload.fechaFinVigencia)
        : null
    }
    if (payload.estadoAprobacion !== undefined)
      factor.estadoAprobacion = payload.estadoAprobacion
    if (payload.esReferenciaGlobal !== undefined)
      factor.esReferenciaGlobal = payload.esReferenciaGlobal
    if (payload.estado !== undefined) factor.estado = payload.estado

    try {
      await factor.save()
      return factor
    } catch (error) {
      rethrowDatabaseError(error, 'No se pudo actualizar el factor hídrico de producto')
    }
  }

  async vigenteParaProducto(productoId: number, fecha: DateTime) {
    const dia = fecha.toISODate()!
    return FactorHidricoProducto.query()
      .where('id_producto_hidrico', productoId)
      .where('estado', true)
      .where('estado_aprobacion', 'APROBADO')
      .where('fecha_inicio_vigencia', '<=', dia)
      .where((builder) => {
        builder.whereNull('fecha_fin_vigencia').orWhere('fecha_fin_vigencia', '>=', dia)
      })
      .orderBy('es_referencia_global', 'asc')
      .orderBy('fecha_inicio_vigencia', 'desc')
  }
}

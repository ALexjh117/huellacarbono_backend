import CriterioCalidadHidrico from '#models/criterio_calidad_hidrico'
import UnidadMedida from '#models/unidad_medida'
import { aFecha, assertVigencia, exigirActivo, fechaTexto } from '#services/catalogo_reglas'
import { rethrowDatabaseError } from '#services/database_error'
import { aEnteroHidrico, restarHidrico } from '#services/hidrica/decimal_hidrico'
import { Exception } from '@adonisjs/core/exceptions'

type CrearPayload = {
  contaminanteHidricoId: number
  unidadConcentracionId: number
  cuerpoReceptor: string
  concentracionMaxima: string
  concentracionNatural?: string
  fuente: string
  fechaCriterio: string
  fechaInicioVigencia: string
  fechaFinVigencia?: string | null
}

type ActualizarPayload = Partial<Omit<CrearPayload, 'contaminanteHidricoId'>> & {
  active?: boolean
}

function conRelaciones() {
  return CriterioCalidadHidrico.query().preload('contaminante').preload('unidadConcentracion')
}

function validacion(mensaje: string): never {
  throw new Exception(mensaje, { status: 422, code: 'E_VALIDATION' })
}

function exigirMaximaMayor(maxima: string, natural: string) {
  if (aEnteroHidrico(restarHidrico(maxima, natural)) <= 0n) {
    validacion('La concentración máxima debe ser mayor que la concentración natural')
  }
}

async function exigirUnidadConcentracion(id: number) {
  await exigirActivo(
    'unidad_medida',
    'id_unidad',
    id,
    'La unidad de concentración no existe',
    'La unidad de concentración está inactiva'
  )
  const unidad = await UnidadMedida.findOrFail(id)
  if (unidad.magnitud !== 'Concentración') {
    validacion('La unidad debe ser de concentración (por ejemplo mg/L)')
  }
}

export default class CriterioCalidadHidricoService {
  async list(filtros: {
    contaminanteHidricoId?: number
    includeInactive?: boolean
    vigentesEn?: string
  }) {
    const query = conRelaciones().orderBy('cuerpo_receptor', 'asc')
    if (filtros.contaminanteHidricoId) {
      query.where('id_contaminante_hidrico', filtros.contaminanteHidricoId)
    }
    if (!filtros.includeInactive) query.where('estado', true)
    if (filtros.vigentesEn) {
      const dia = fechaTexto(aFecha(filtros.vigentesEn))!
      query
        .where('fecha_inicio_vigencia', '<=', dia)
        .where((builder) => {
          builder.whereNull('fecha_fin_vigencia').orWhere('fecha_fin_vigencia', '>=', dia)
        })
    }
    return query
  }

  async show(id: number) {
    const criterio = await conRelaciones().where('id_criterio_calidad_hidrico', id).first()
    if (!criterio) {
      throw new Exception('El criterio de calidad no existe', { status: 404, code: 'E_NOT_FOUND' })
    }
    return criterio
  }

  async create(payload: CrearPayload) {
    await exigirActivo(
      'contaminante_hidrico',
      'id_contaminante_hidrico',
      payload.contaminanteHidricoId,
      'El contaminante no existe',
      'El contaminante está inactivo'
    )
    await exigirUnidadConcentracion(payload.unidadConcentracionId)
    const natural = payload.concentracionNatural ?? '0'
    exigirMaximaMayor(payload.concentracionMaxima, natural)
    const inicio = aFecha(payload.fechaInicioVigencia)
    const fin = payload.fechaFinVigencia ? aFecha(payload.fechaFinVigencia) : null
    assertVigencia(inicio, fin)

    try {
      const criterio = await CriterioCalidadHidrico.create({
        contaminanteHidricoId: payload.contaminanteHidricoId,
        unidadConcentracionId: payload.unidadConcentracionId,
        cuerpoReceptor: payload.cuerpoReceptor.trim(),
        concentracionMaxima: payload.concentracionMaxima,
        concentracionNatural: natural,
        fuente: payload.fuente.trim(),
        fechaCriterio: aFecha(payload.fechaCriterio),
        fechaInicioVigencia: inicio,
        fechaFinVigencia: fin,
        estado: true,
      })
      return this.show(criterio.id)
    } catch (error) {
      rethrowDatabaseError(error, 'No se pudo crear el criterio de calidad')
    }
  }

  async update(id: number, payload: ActualizarPayload) {
    const criterio = await this.show(id)
    if (payload.active === false && !criterio.estado) {
      throw new Exception('El criterio de calidad ya está inactivo', {
        status: 409,
        code: 'E_CONFLICT',
      })
    }
    if (payload.unidadConcentracionId !== undefined) {
      await exigirUnidadConcentracion(payload.unidadConcentracionId)
      criterio.unidadConcentracionId = payload.unidadConcentracionId
    }
    const maxima = payload.concentracionMaxima ?? criterio.concentracionMaxima
    const natural = payload.concentracionNatural ?? criterio.concentracionNatural
    exigirMaximaMayor(maxima, natural)
    const inicio =
      payload.fechaInicioVigencia !== undefined
        ? aFecha(payload.fechaInicioVigencia)
        : criterio.fechaInicioVigencia
    const fin =
      payload.fechaFinVigencia !== undefined
        ? payload.fechaFinVigencia
          ? aFecha(payload.fechaFinVigencia)
          : null
        : criterio.fechaFinVigencia
    assertVigencia(inicio, fin)

    criterio.merge({
      cuerpoReceptor: payload.cuerpoReceptor?.trim() ?? criterio.cuerpoReceptor,
      concentracionMaxima: maxima,
      concentracionNatural: natural,
      fuente: payload.fuente?.trim() ?? criterio.fuente,
      fechaCriterio: payload.fechaCriterio ? aFecha(payload.fechaCriterio) : criterio.fechaCriterio,
      fechaInicioVigencia: inicio,
      fechaFinVigencia: fin,
      estado: payload.active ?? criterio.estado,
    })

    try {
      await criterio.save()
    } catch (error) {
      rethrowDatabaseError(error, 'No se pudo actualizar el criterio de calidad')
    }
    return this.show(criterio.id)
  }
}

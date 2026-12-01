import EstadisticasCarbonoService from '#services/estadisticas_carbono_service'
import {
  estadisticasCarbonoValidator,
  leerListaIds,
  opcionesEstadisticasCarbonoValidator,
} from '#validators/estadisticas_carbono'
import type { HttpContext } from '@adonisjs/core/http'

/**
 * Estadísticas de huella de carbono (solo lectura).
 * El permiso `calculo_carbono.ver` lo exige la ruta; el control por
 * organización y por sede vive en `EstadisticasCarbonoService`.
 */
export default class EstadisticasCarbonoController {
  async opciones({ auth, request, serialize }: HttpContext) {
    const query = await request.validateUsing(opcionesEstadisticasCarbonoValidator, {
      data: {
        organizacionId: request.input('organizacionId'),
        sedeId: request.input('sedeId'),
        periodoIds: request.input('periodoIds'),
      },
    })
    return serialize(
      await new EstadisticasCarbonoService().opciones(
        auth.getUserOrFail().id,
        query.organizacionId,
        { sedeId: query.sedeId, periodoIds: leerListaIds(query.periodoIds) }
      )
    )
  }

  async index({ auth, request, serialize }: HttpContext) {
    const query = await request.validateUsing(estadisticasCarbonoValidator, {
      data: {
        organizacionId: request.input('organizacionId'),
        sedeId: request.input('sedeId'),
        periodoIds: request.input('periodoIds'),
        alcanceIds: request.input('alcanceIds'),
        fuenteIds: request.input('fuenteIds'),
        actividadOperativaIds: request.input('actividadOperativaIds'),
        categoriaEmisionIds: request.input('categoriaEmisionIds'),
      },
    })
    return serialize(
      await new EstadisticasCarbonoService().estadisticas(auth.getUserOrFail().id, {
        organizacionId: query.organizacionId,
        sedeId: query.sedeId,
        periodoIds: leerListaIds(query.periodoIds),
        alcanceIds: leerListaIds(query.alcanceIds),
        fuenteIds: leerListaIds(query.fuenteIds),
        actividadOperativaIds: leerListaIds(query.actividadOperativaIds),
        categoriaEmisionIds: leerListaIds(query.categoriaEmisionIds),
      })
    )
  }
}

import { bandera, resourceId } from '#controllers/catalogos_controller'
import ContaminanteHidrico from '#models/contaminante_hidrico'
import UnidadMedida from '#models/unidad_medida'
import CriterioCalidadHidricoService from '#services/criterio_calidad_hidrico_service'
import CriterioCalidadHidricoTransformer from '#transformers/criterio_calidad_hidrico_transformer'
import {
  createCriterioCalidadValidator,
  listCriterioCalidadValidator,
  updateCriterioCalidadValidator,
} from '#validators/criterio_calidad_hidrico'
import type { HttpContext } from '@adonisjs/core/http'

export default class CriteriosCalidadHidricosController {
  async opciones({ serialize }: HttpContext) {
    const [contaminantes, unidades] = await Promise.all([
      ContaminanteHidrico.query().where('estado', true).orderBy('nombre', 'asc'),
      UnidadMedida.query()
        .where('estado', true)
        .where('magnitud', 'Concentración')
        .orderBy('nombre', 'asc'),
    ])
    return serialize({
      contaminantes: contaminantes.map((c) => ({ id: c.id, codigo: c.codigo, nombre: c.nombre })),
      unidades: unidades.map((u) => ({
        id: u.id,
        codigo: u.codigo,
        nombre: u.nombre,
        simbolo: u.simbolo,
        magnitud: u.magnitud,
      })),
    })
  }

  async index({ request, serialize }: HttpContext) {
    const query = await request.validateUsing(listCriterioCalidadValidator, {
      data: {
        contaminanteHidricoId: request.input('contaminanteHidricoId'),
        includeInactive: bandera(request.input('includeInactive')),
        vigentesEn: request.input('vigentesEn'),
      },
    })
    const criterios = await new CriterioCalidadHidricoService().list(query)
    return serialize(CriterioCalidadHidricoTransformer.transform(criterios))
  }

  async show({ params, serialize }: HttpContext) {
    const criterio = await new CriterioCalidadHidricoService().show(
      resourceId(params.id, 'El criterio de calidad no existe')
    )
    return serialize(CriterioCalidadHidricoTransformer.transform(criterio))
  }

  async store({ request, serialize }: HttpContext) {
    const payload = await request.validateUsing(createCriterioCalidadValidator)
    const criterio = await new CriterioCalidadHidricoService().create(payload)
    return serialize(CriterioCalidadHidricoTransformer.transform(criterio))
  }

  async update({ params, request, serialize }: HttpContext) {
    const payload = await request.validateUsing(updateCriterioCalidadValidator)
    const criterio = await new CriterioCalidadHidricoService().update(
      resourceId(params.id, 'El criterio de calidad no existe'),
      payload
    )
    return serialize(CriterioCalidadHidricoTransformer.transform(criterio))
  }
}

import AsistenteLexicoService from '#services/asistente_lexico_service'
import AsistenteLexicoTransformer from '#transformers/asistente_lexico_transformer'
import AsistenteLexicoVigenteTransformer from '#transformers/asistente_lexico_vigente_transformer'
import {
  createTerminoValidator,
  importarLexicoValidator,
  listLexicoValidator,
  updateTerminoValidator,
} from '#validators/asistente_lexico'
import { bandera, resourceId } from '#controllers/catalogos_controller'
import type { HttpContext } from '@adonisjs/core/http'

const NO_EXISTE = 'El término no existe'

function numero(valor: unknown) {
  if (valor === undefined || valor === '') return undefined
  return Number(valor)
}

export default class AsistenteLexicoController {
  /** Términos activos para el intérprete de la guía. */
  async vigente({ serialize }: HttpContext) {
    const terminos = await new AsistenteLexicoService().vigente()
    return serialize(AsistenteLexicoVigenteTransformer.transform(terminos))
  }

  async opciones({ serialize }: HttpContext) {
    return serialize(new AsistenteLexicoService().opciones())
  }

  async index({ request, serialize }: HttpContext) {
    const query = await request.validateUsing(listLexicoValidator, {
      data: {
        page: numero(request.input('page')),
        perPage: numero(request.input('perPage')),
        fuente: request.input('fuente') || undefined,
        q: request.input('q') || undefined,
        includeInactive: bandera(request.input('includeInactive')),
      },
    })
    const terminos = await new AsistenteLexicoService().list({
      page: query.page ?? 1,
      perPage: query.perPage ?? 50,
      fuente: query.fuente,
      q: query.q,
      includeInactive: query.includeInactive ?? false,
    })
    return serialize(AsistenteLexicoTransformer.paginate(terminos.all(), terminos.getMeta()))
  }

  async store({ auth, request, serialize }: HttpContext) {
    const payload = await request.validateUsing(createTerminoValidator)
    const termino = await new AsistenteLexicoService().create(auth.getUserOrFail().id, payload)
    return serialize(AsistenteLexicoTransformer.transform(termino))
  }

  async update({ params, request, serialize }: HttpContext) {
    const payload = await request.validateUsing(updateTerminoValidator)
    const termino = await new AsistenteLexicoService().update(
      resourceId(params.id, NO_EXISTE),
      payload
    )
    return serialize(AsistenteLexicoTransformer.transform(termino))
  }

  async destroy({ params, serialize }: HttpContext) {
    const termino = await new AsistenteLexicoService().delete(resourceId(params.id, NO_EXISTE))
    return serialize(AsistenteLexicoTransformer.transform(termino))
  }

  /** CSV `termino,fuente,entidades,confianza`; sin `aplicar` solo previsualiza. */
  async importar({ auth, request, serialize }: HttpContext) {
    const payload = await request.validateUsing(importarLexicoValidator)
    const reporte = await new AsistenteLexicoService().importar(auth.getUserOrFail().id, payload)
    return serialize(reporte)
  }
}

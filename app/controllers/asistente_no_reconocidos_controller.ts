import { resourceId } from '#controllers/catalogos_controller'
import AsistenteTextoNoReconocidoService from '#services/asistente_texto_no_reconocido_service'
import AsistenteLexicoTransformer from '#transformers/asistente_lexico_transformer'
import AsistenteTextoNoReconocidoTransformer from '#transformers/asistente_texto_no_reconocido_transformer'
import {
  listNoReconocidosValidator,
  registrarNoReconocidoValidator,
  resolverNoReconocidoValidator,
} from '#validators/asistente_lexico'
import type { HttpContext } from '@adonisjs/core/http'

const NO_EXISTE = 'El texto no existe'

function numero(valor: unknown) {
  if (valor === undefined || valor === '') return undefined
  return Number(valor)
}

export default class AsistenteNoReconocidosController {
  /** La guía avisa que no entendió un texto. Responde sin cuerpo útil. */
  async store({ request, response }: HttpContext) {
    const payload = await request.validateUsing(registrarNoReconocidoValidator)
    await new AsistenteTextoNoReconocidoService().registrar(payload.texto, payload.tipoEntidad)
    return response.noContent()
  }

  async index({ request, serialize }: HttpContext) {
    const query = await request.validateUsing(listNoReconocidosValidator, {
      data: {
        page: numero(request.input('page')),
        perPage: numero(request.input('perPage')),
        estado: request.input('estado') || undefined,
      },
    })
    const textos = await new AsistenteTextoNoReconocidoService().list({
      page: query.page ?? 1,
      perPage: query.perPage ?? 25,
      estado: query.estado ?? 'PENDIENTE',
    })
    return serialize(AsistenteTextoNoReconocidoTransformer.paginate(textos.all(), textos.getMeta()))
  }

  async resolver({ auth, params, request, serialize }: HttpContext) {
    const payload = await request.validateUsing(resolverNoReconocidoValidator)
    const { texto, termino } = await new AsistenteTextoNoReconocidoService().resolver(
      resourceId(params.id, NO_EXISTE),
      auth.getUserOrFail().id,
      payload
    )
    return serialize({
      texto: AsistenteTextoNoReconocidoTransformer.transform(texto),
      termino: AsistenteLexicoTransformer.transform(termino),
    })
  }

  async descartar({ params, serialize }: HttpContext) {
    const texto = await new AsistenteTextoNoReconocidoService().descartar(
      resourceId(params.id, NO_EXISTE)
    )
    return serialize(AsistenteTextoNoReconocidoTransformer.transform(texto))
  }
}

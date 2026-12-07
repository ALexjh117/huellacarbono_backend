import type { ConfianzaAsistente, EntidadAsistente, FuenteAsistente } from '#data/asistente_lexico'
import AsistenteTextoNoReconocido, {
  type EstadoTextoNoReconocido,
} from '#models/asistente_texto_no_reconocido'
import AsistenteLexicoService from '#services/asistente_lexico_service'
import { normalizarTermino } from '#services/asistente_lexico_csv'
import { rethrowDatabaseError } from '#services/database_error'
import { Exception } from '@adonisjs/core/exceptions'
import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'

export const MAX_TEXTO_NO_RECONOCIDO = 300

type ListQuery = {
  page: number
  perPage: number
  estado: EstadoTextoNoReconocido
}

type ResolverPayload = {
  /** Palabra o frase que se agrega al léxico; por defecto, el texto completo. */
  termino?: string
  fuente: FuenteAsistente
  entidades?: string[]
  confianza?: ConfianzaAsistente
}

/**
 * Textos que la guía no pudo interpretar. Sirven para que el administrador
 * los convierta en términos del léxico; no guardan quién los escribió.
 */
export default class AsistenteTextoNoReconocidoService {
  /** Suma una aparición del texto; el primero crea el registro. */
  async registrar(texto: string, tipoEntidad: EntidadAsistente) {
    const normalizado = normalizarTermino(texto).slice(0, MAX_TEXTO_NO_RECONOCIDO).trim()
    if (normalizado.length < 3) return
    try {
      await db.rawQuery(
        `INSERT INTO asistente_texto_no_reconocido (texto, tipo_entidad)
         VALUES (?, ?)
         ON CONFLICT (texto, tipo_entidad) DO UPDATE
           SET veces = asistente_texto_no_reconocido.veces + 1,
               fecha_ultima = CURRENT_TIMESTAMP`,
        [normalizado, tipoEntidad]
      )
    } catch (error) {
      rethrowDatabaseError(error, 'No se pudo registrar el texto')
    }
  }

  async list(query: ListQuery) {
    return AsistenteTextoNoReconocido.query()
      .where('estado', query.estado)
      .orderBy('veces', 'desc')
      .orderBy('fechaUltima', 'desc')
      .paginate(query.page, query.perPage)
  }

  async show(id: number) {
    const texto = await AsistenteTextoNoReconocido.query().where('id', id).first()
    if (!texto) {
      throw new Exception('El texto no existe', { status: 404, code: 'E_NOT_FOUND' })
    }
    return texto
  }

  /** Crea el término en el léxico y marca el texto como resuelto. */
  async resolver(id: number, usuarioId: number, payload: ResolverPayload) {
    const texto = await this.show(id)
    this.exigirPendiente(texto.estado)

    const termino = await new AsistenteLexicoService().create(usuarioId, {
      termino: payload.termino ?? texto.texto,
      fuente: payload.fuente,
      entidades: payload.entidades,
      confianza: payload.confianza,
    })

    texto.estado = 'RESUELTO'
    texto.terminoId = termino.id
    texto.fechaUltima = DateTime.utc()
    try {
      await texto.save()
    } catch (error) {
      rethrowDatabaseError(error, 'No se pudo marcar el texto como resuelto')
    }
    return { texto: await this.show(id), termino }
  }

  /** El texto no aporta vocabulario (ruido, otro idioma, sin sentido). */
  async descartar(id: number) {
    const texto = await this.show(id)
    this.exigirPendiente(texto.estado)
    texto.estado = 'DESCARTADO'
    try {
      await texto.save()
    } catch (error) {
      rethrowDatabaseError(error, 'No se pudo descartar el texto')
    }
    return texto
  }

  private exigirPendiente(estado: EstadoTextoNoReconocido) {
    if (estado !== 'PENDIENTE') {
      throw new Exception(`El texto ya está ${estado.toLowerCase()}`, {
        status: 409,
        code: 'E_CONFLICT',
      })
    }
  }
}

import {
  CONFIANZAS_ASISTENTE,
  FUENTES_ASISTENTE,
  ENTIDADES_ASISTENTE,
  type ConfianzaAsistente,
  type FuenteAsistente,
  type OrigenAsistente,
} from '#data/asistente_lexico'
import AsistenteLexico from '#models/asistente_lexico'
import {
  leerCsvLexico,
  normalizarEntidades,
  normalizarTermino,
  type FilaLexicoCruda,
} from '#services/asistente_lexico_csv'
import { rethrowDatabaseError } from '#services/database_error'
import { Exception } from '@adonisjs/core/exceptions'
import db from '@adonisjs/lucid/services/db'

const FORMATO_TERMINO = /^[a-z0-9][a-z0-9 /-]*$/

export type AccionLexico = 'INSERTAR' | 'DUPLICADO' | 'RECHAZADO'

export type FilaEvaluadaLexico = {
  linea: number
  termino: string
  fuente: string
  entidades: string
  confianza: string
  accion: AccionLexico
  mensaje: string | null
}

type ListQuery = {
  page: number
  perPage: number
  fuente?: FuenteAsistente
  q?: string
  includeInactive: boolean
}

type CreatePayload = {
  termino: string
  fuente: FuenteAsistente
  entidades?: string[]
  confianza?: ConfianzaAsistente
}

type UpdatePayload = {
  termino?: string
  fuente?: FuenteAsistente
  entidades?: string[] | null
  confianza?: ConfianzaAsistente
  active?: boolean
}

type ImportPayload = {
  csv: string
  archivo?: string | null
  aplicar?: boolean
}

const clave = (termino: string, fuente: string, entidades: string) =>
  `${termino}|${fuente}|${entidades}`

const sinComodines = (texto: string) => texto.replace(/[\\%_]/g, (letra) => `\\${letra}`)

/** Revisa una fila ya normalizada; devuelve el motivo del rechazo o `null`. */
function motivoDeRechazo(
  termino: string,
  fuente: string,
  entidades: string | null,
  confianza: string
) {
  if (termino.length < 2 || termino.length > 80 || !FORMATO_TERMINO.test(termino)) {
    return 'El término debe tener de 2 a 80 caracteres: letras, números, espacios, «/» o «-»'
  }
  if (!(FUENTES_ASISTENTE as readonly string[]).includes(fuente)) {
    return `La fuente «${fuente}» no existe`
  }
  if (entidades === null) {
    return `Las entidades deben ser «todas» o una lista separada por «|» de: ${ENTIDADES_ASISTENTE.join(', ')}`
  }
  if (!(CONFIANZAS_ASISTENTE as readonly string[]).includes(confianza)) {
    return 'La confianza debe ser «alta» o «media»'
  }
  return null
}

/**
 * Léxico del asistente. Las palabras solo ayudan a reconocer fuentes en lo que
 * escribe el usuario: nunca crean factores, unidades ni resultados.
 */
export default class AsistenteLexicoService {
  /** Términos activos tal como los necesita el intérprete de la guía. */
  async vigente() {
    return AsistenteLexico.query().where('estado', true).orderBy('fuente').orderBy('termino')
  }

  opciones() {
    return {
      fuentes: [...FUENTES_ASISTENTE],
      entidades: [...ENTIDADES_ASISTENTE],
      confianzas: [...CONFIANZAS_ASISTENTE],
    }
  }

  async list(query: ListQuery) {
    const consulta = AsistenteLexico.query().orderBy('fuente').orderBy('termino')
    if (!query.includeInactive) consulta.where('estado', true)
    if (query.fuente) consulta.where('fuente', query.fuente)
    if (query.q) {
      consulta.whereILike('termino', `%${sinComodines(normalizarTermino(query.q))}%`)
    }
    return consulta.paginate(query.page, query.perPage)
  }

  async show(id: number) {
    const termino = await AsistenteLexico.query().where('id', id).first()
    if (!termino) {
      throw new Exception('El término no existe', { status: 404, code: 'E_NOT_FOUND' })
    }
    return termino
  }

  async create(usuarioId: number, payload: CreatePayload) {
    const termino = normalizarTermino(payload.termino)
    const entidades = normalizarEntidades(payload.entidades)
    const confianza = payload.confianza ?? 'alta'
    const motivo = motivoDeRechazo(termino, payload.fuente, entidades, confianza)
    if (motivo) throw new Exception(motivo, { status: 422, code: 'E_VALIDATION' })
    await this.asegurarUnico(termino, payload.fuente, entidades!)

    try {
      const creado = await AsistenteLexico.create({
        termino,
        fuente: payload.fuente,
        entidades: entidades!,
        confianza,
        origen: 'MANUAL',
        usuarioId,
        estado: true,
      })
      return await this.show(creado.id)
    } catch (error) {
      rethrowDatabaseError(error, 'No se pudo crear el término')
    }
  }

  async update(id: number, payload: UpdatePayload) {
    const actual = await this.show(id)
    if (payload.active === false && !actual.estado) {
      throw new Exception('El término ya está inactivo', { status: 409, code: 'E_CONFLICT' })
    }

    const termino =
      payload.termino === undefined ? actual.termino : normalizarTermino(payload.termino)
    const fuente = payload.fuente ?? actual.fuente
    const entidades =
      payload.entidades === undefined ? actual.entidades : normalizarEntidades(payload.entidades)
    const confianza = payload.confianza ?? actual.confianza
    const motivo = motivoDeRechazo(termino, fuente, entidades, confianza)
    if (motivo) throw new Exception(motivo, { status: 422, code: 'E_VALIDATION' })

    if (
      clave(termino, fuente, entidades!) !== clave(actual.termino, actual.fuente, actual.entidades)
    ) {
      await this.asegurarUnico(termino, fuente, entidades!, id)
    }

    actual.merge({
      termino,
      fuente,
      entidades: entidades!,
      confianza,
      estado: payload.active ?? actual.estado,
    })
    try {
      await actual.save()
    } catch (error) {
      rethrowDatabaseError(error, 'No se pudo actualizar el término')
    }
    return this.show(id)
  }

  /** Eliminación lógica: el término deja de usarse pero queda registrado. */
  async delete(id: number) {
    const termino = await this.show(id)
    if (!termino.estado) {
      throw new Exception('El término ya está inactivo', { status: 409, code: 'E_CONFLICT' })
    }
    termino.estado = false
    try {
      await termino.save()
    } catch (error) {
      rethrowDatabaseError(error, 'No se pudo desactivar el término')
    }
    return termino
  }

  /**
   * Importa un CSV. Con `aplicar` en falso solo informa qué haría. Nunca
   * modifica ni reactiva términos existentes; solo agrega los que faltan, y las
   * filas inválidas o repetidas se informan sin detener el resto.
   */
  async importar(
    usuarioId: number | null,
    payload: ImportPayload,
    origen: OrigenAsistente = 'IMPORTACION'
  ) {
    const lectura = leerCsvLexico(payload.csv)
    if (
      lectura.filas.length === 0 &&
      lectura.errores.length > 0 &&
      lectura.errores[0]!.linea === 1
    ) {
      throw new Exception(lectura.errores[0]!.mensaje, { status: 422, code: 'E_VALIDATION' })
    }

    const existentes = await AsistenteLexico.query().select('termino', 'fuente', 'entidades')
    const vistas = new Set(
      existentes.map((fila) => clave(fila.termino, fila.fuente, fila.entidades))
    )

    const evaluadas: FilaEvaluadaLexico[] = lectura.errores.map((error) => ({
      linea: error.linea,
      termino: '',
      fuente: '',
      entidades: '',
      confianza: '',
      accion: 'RECHAZADO' as const,
      mensaje: error.mensaje,
    }))
    for (const cruda of lectura.filas) evaluadas.push(this.evaluarFila(cruda, vistas))
    evaluadas.sort((a, b) => a.linea - b.linea)

    const porInsertar = evaluadas.filter((fila) => fila.accion === 'INSERTAR')
    const aplicar = payload.aplicar === true
    if (aplicar && porInsertar.length > 0) {
      try {
        await db.transaction(async (trx) => {
          await AsistenteLexico.createMany(
            porInsertar.map((fila) => ({
              termino: fila.termino,
              fuente: fila.fuente as FuenteAsistente,
              entidades: fila.entidades,
              confianza: fila.confianza as ConfianzaAsistente,
              origen,
              usuarioId,
              estado: true,
            })),
            { client: trx }
          )
        })
      } catch (error) {
        rethrowDatabaseError(
          error,
          'No se pudo guardar la importación; no se agregó ningún término'
        )
      }
    }

    return {
      archivo: payload.archivo?.trim() || null,
      aplicada: aplicar,
      totalFilas: evaluadas.length,
      insertados: aplicar ? porInsertar.length : 0,
      porInsertar: porInsertar.length,
      duplicados: evaluadas.filter((fila) => fila.accion === 'DUPLICADO').length,
      rechazados: evaluadas.filter((fila) => fila.accion === 'RECHAZADO').length,
      filas: evaluadas,
    }
  }

  private evaluarFila(cruda: FilaLexicoCruda, vistas: Set<string>): FilaEvaluadaLexico {
    const termino = normalizarTermino(cruda.termino)
    const fuente = cruda.fuente.trim()
    const entidades = normalizarEntidades(cruda.entidades)
    const confianza = cruda.confianza.trim().toLowerCase()
    const base = {
      linea: cruda.linea,
      termino,
      fuente,
      entidades: entidades ?? cruda.entidades,
      confianza,
    }

    const motivo = motivoDeRechazo(termino, fuente, entidades, confianza)
    if (motivo) return { ...base, accion: 'RECHAZADO', mensaje: motivo }

    const llave = clave(termino, fuente, entidades!)
    if (vistas.has(llave)) {
      return {
        ...base,
        accion: 'DUPLICADO',
        mensaje: 'Ya existe (en la base o antes en este archivo)',
      }
    }
    vistas.add(llave)
    return { ...base, accion: 'INSERTAR', mensaje: null }
  }

  private async asegurarUnico(
    termino: string,
    fuente: string,
    entidades: string,
    excepto?: number
  ) {
    const consulta = AsistenteLexico.query()
      .where('termino', termino)
      .where('fuente', fuente)
      .where('entidades', entidades)
    if (excepto) consulta.whereNot('id', excepto)
    if (await consulta.first()) {
      throw new Exception('Ya existe ese término para la misma fuente y entidades', {
        status: 409,
        code: 'E_DUPLICATE',
      })
    }
  }
}

import {
  CONFIANZAS_ASISTENTE,
  ENTIDADES_ASISTENTE,
  FUENTES_ASISTENTE,
} from '#data/asistente_lexico'
import vine from '@vinejs/vine'

export const MAX_TAMANO_CSV_LEXICO = 500_000

const termino = () => vine.string().trim().minLength(2).maxLength(80)

export const listLexicoValidator = vine.create({
  page: vine.number().min(1).optional(),
  perPage: vine.number().min(1).max(200).optional(),
  fuente: vine.enum(FUENTES_ASISTENTE).optional(),
  q: vine.string().trim().maxLength(80).optional(),
  includeInactive: vine.boolean().optional(),
})

export const createTerminoValidator = vine.create({
  termino: termino(),
  fuente: vine.enum(FUENTES_ASISTENTE),
  /** Vacío o ausente: sirve para cualquier tipo de entidad. */
  entidades: vine.array(vine.enum(ENTIDADES_ASISTENTE)).minLength(1).optional(),
  confianza: vine.enum(CONFIANZAS_ASISTENTE).optional(),
})

export const updateTerminoValidator = vine.create({
  termino: termino().optional(),
  fuente: vine.enum(FUENTES_ASISTENTE).optional(),
  entidades: vine.array(vine.enum(ENTIDADES_ASISTENTE)).minLength(1).nullable().optional(),
  confianza: vine.enum(CONFIANZAS_ASISTENTE).optional(),
  active: vine.boolean().optional(),
})

/**
 * Importación por CSV (`termino,fuente,entidades,confianza`). Cada línea se
 * evalúa por separado: una fila mala se informa sin rechazar el archivo.
 */
export const importarLexicoValidator = vine.create({
  csv: vine.string().minLength(1).maxLength(MAX_TAMANO_CSV_LEXICO),
  archivo: vine.string().trim().maxLength(255).nullable().optional(),
  /** `false` (por defecto) solo previsualiza; `true` guarda las filas válidas. */
  aplicar: vine.boolean().optional(),
})

/** Texto que la guía no entendió; el servicio lo normaliza y lo recorta. */
export const registrarNoReconocidoValidator = vine.create({
  texto: vine.string().trim().minLength(3).maxLength(2000),
  tipoEntidad: vine.enum(ENTIDADES_ASISTENTE),
})

export const listNoReconocidosValidator = vine.create({
  page: vine.number().min(1).optional(),
  perPage: vine.number().min(1).max(100).optional(),
  estado: vine.enum(['PENDIENTE', 'RESUELTO', 'DESCARTADO'] as const).optional(),
})

export const resolverNoReconocidoValidator = vine.create({
  termino: termino().optional(),
  fuente: vine.enum(FUENTES_ASISTENTE),
  entidades: vine.array(vine.enum(ENTIDADES_ASISTENTE)).minLength(1).optional(),
  confianza: vine.enum(CONFIANZAS_ASISTENTE).optional(),
})

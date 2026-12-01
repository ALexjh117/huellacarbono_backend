import vine from '@vinejs/vine'

/** Máximo de identificadores aceptados por lista en la consulta. */
export const MAXIMO_IDS_POR_LISTA = 50

/**
 * Lista de ids enteros positivos separados por comas (`1,2,3`).
 * Vacía o ausente significa «sin filtro».
 */
const listaIds = () =>
  vine
    .string()
    .trim()
    .regex(/^(?:[1-9]\d{0,14}(?:,[1-9]\d{0,14}){0,49})?$/)
    .optional()

export const opcionesEstadisticasCarbonoValidator = vine.create({
  organizacionId: vine.number().positive().withoutDecimals().optional(),
  // Recortan alcances, fuentes, actividades y categorías; requieren organizacionId.
  sedeId: vine.number().positive().withoutDecimals().optional(),
  periodoIds: listaIds(),
})

export const estadisticasCarbonoValidator = vine.create({
  organizacionId: vine.number().positive().withoutDecimals(),
  sedeId: vine.number().positive().withoutDecimals().optional(),
  periodoIds: listaIds(),
  alcanceIds: listaIds(),
  fuenteIds: listaIds(),
  actividadOperativaIds: listaIds(),
  categoriaEmisionIds: listaIds(),
})

/** Convierte `"3,1,3"` en `[1, 3]`: sin duplicados, ordenada y solo enteros seguros. */
export function leerListaIds(valor: string | null | undefined): number[] {
  if (!valor) return []
  const ids = valor
    .split(',')
    .map((parte) => Number(parte.trim()))
    .filter((id) => Number.isSafeInteger(id) && id > 0)
  return [...new Set(ids)].sort((a, b) => a - b).slice(0, MAXIMO_IDS_POR_LISTA)
}

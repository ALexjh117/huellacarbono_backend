import {
  ENTIDADES_ASISTENTE,
  TODAS_LAS_ENTIDADES,
  type EntidadAsistente,
} from '#data/asistente_lexico'

export const COLUMNAS_LEXICO = ['termino', 'fuente', 'entidades', 'confianza'] as const

export type FilaLexicoCruda = {
  /** Número de línea en el archivo, contando el encabezado como línea 1. */
  linea: number
  termino: string
  fuente: string
  entidades: string
  confianza: string
}

export type LecturaCsv = {
  filas: FilaLexicoCruda[]
  /** Líneas que no tienen la forma `termino,fuente,entidades,confianza`. */
  errores: { linea: number; mensaje: string }[]
}

/** Minúsculas, sin tildes y con espacios simples: la misma forma que usa el intérprete. */
export function normalizarTermino(texto: string) {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Convierte `todas`, `hogar|empresa` o una lista en el valor que se guarda:
 * `todas` o los tipos únicos y ordenados, separados por `|`. Devuelve `null`
 * si algún tipo no existe.
 */
export function normalizarEntidades(valor: unknown): string | null {
  if (valor === undefined || valor === null) return TODAS_LAS_ENTIDADES
  const partes = (Array.isArray(valor) ? valor : String(valor).split('|'))
    .map((parte) => normalizarTermino(String(parte)))
    .filter((parte) => parte)
  if (partes.length === 0 || partes.includes(TODAS_LAS_ENTIDADES)) {
    return partes.length <= 1 ? TODAS_LAS_ENTIDADES : null
  }
  if (partes.some((parte) => !(ENTIDADES_ASISTENTE as readonly string[]).includes(parte))) {
    return null
  }
  return [...new Set(partes)].sort().join('|')
}

/** Valor guardado → lista para la API (`null` significa «todas»). */
export function entidadesComoLista(guardado: string): EntidadAsistente[] | null {
  return guardado === TODAS_LAS_ENTIDADES ? null : (guardado.split('|') as EntidadAsistente[])
}

/**
 * Lee el texto de un CSV `termino,fuente,entidades,confianza`. Ignora líneas
 * vacías y comentarios (`#`). No interpreta comillas: ningún campo del léxico
 * contiene comas.
 */
export function leerCsvLexico(texto: string): LecturaCsv {
  const filas: FilaLexicoCruda[] = []
  const errores: LecturaCsv['errores'] = []
  const lineas = texto.replace(/^\uFEFF/, '').split(/\r?\n/)

  const encabezado = (lineas[0] ?? '').split(',').map((campo) => campo.trim().toLowerCase())
  if (encabezado.join(',') !== COLUMNAS_LEXICO.join(',')) {
    errores.push({
      linea: 1,
      mensaje: `El encabezado debe ser «${COLUMNAS_LEXICO.join(',')}»`,
    })
    return { filas, errores }
  }

  lineas.slice(1).forEach((linea, indice) => {
    const numero = indice + 2
    if (!linea.trim() || linea.trim().startsWith('#')) return
    const campos = linea.split(',').map((campo) => campo.trim())
    if (campos.length !== COLUMNAS_LEXICO.length) {
      errores.push({
        linea: numero,
        mensaje: `Se esperaban ${COLUMNAS_LEXICO.length} columnas y hay ${campos.length}`,
      })
      return
    }
    const [termino, fuente, entidades, confianza] = campos as [string, string, string, string]
    filas.push({ linea: numero, termino, fuente, entidades, confianza })
  })

  return { filas, errores }
}

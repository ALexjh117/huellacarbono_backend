import { obtenerOrganizacionesAutorizadas } from '#services/access_control'
import { decimalTexto } from '#services/catalogo_reglas'
import { intensidadDesde } from '#services/calculo_carbono_service'
import { etiquetaUnidadCo2e } from '#services/emissions/unidad_resultado'
import { Exception } from '@adonisjs/core/exceptions'
import db from '@adonisjs/lucid/services/db'

/**
 * Estadísticas de huella de carbono.
 *
 * Reglas (aprobadas):
 * - Fuente de verdad: `resultado_carbono.valor_co2e` (kg CO2e) de cálculos guardados.
 *   Nunca se usan cantidades de actividad ni valores de factor como emisión.
 * - Cálculo vigente: por organización y periodo, el último cálculo con total
 *   (`fecha_calculo` descendente), la misma regla que `/calculos-carbono/resumen`.
 *   El `id_calculo_carbono` solo desempata cálculos con la misma fecha.
 * - Sumas en PostgreSQL (NUMERIC) y transporte como texto decimal.
 * - Acceso por sede: administradores y dueños de la organización (`id_usuario`)
 *   ven todas las sedes; el resto solo las asignadas en `usuario_sede`.
 * - Un periodo sin cálculo, o sin resultados para los filtros, se informa con
 *   `null`, nunca con cero.
 */

export type TipoAcceso = 'TOTAL' | 'PARCIAL'

export type EstadoPeriodo = 'SIN_CALCULO' | 'SIN_RESULTADOS_EN_FILTRO' | 'CON_RESULTADOS'

export type FiltrosEstadisticas = {
  organizacionId: number
  sedeId?: number
  periodoIds: number[]
  alcanceIds: number[]
  fuenteIds: number[]
  actividadOperativaIds: number[]
  categoriaEmisionIds: number[]
}

type Acceso = {
  organizacion: { id: number; nombre: string }
  tipo: TipoAcceso
  sedes: { id: number; nombre: string; activa: boolean }[]
  sedeIds: number[]
}

type Fila = Record<string, unknown>

type ConsultaBase = {
  sql: string
  bindings: (string | number)[]
}

function noEncontrado(): never {
  // No revela si el recurso existe para quien no puede verlo.
  throw new Exception('El recurso no existe', { status: 404, code: 'E_NOT_FOUND' })
}

function filas(resultado: unknown): Fila[] {
  return (resultado as { rows?: Fila[] }).rows ?? []
}

function entero(valor: unknown): number {
  return Number(valor)
}

function enteroONulo(valor: unknown): number | null {
  return valor === null || valor === undefined ? null : Number(valor)
}

function textoONulo(valor: unknown): string | null {
  return valor === null || valor === undefined ? null : String(valor)
}

/**
 * kg CO2e → t CO2e sin pérdida: corre la coma tres posiciones sobre el texto
 * decimal (sin flotantes ni redondeo). `"1234.5"` → `"1.2345"`, `"0.12345678"` → `"0.00012345678"`.
 */
export function toneladasExactas(kg: string): string {
  const texto = String(kg).trim()
  if (!/^-?\d+(?:\.\d+)?$/.test(texto)) {
    throw new Exception('Valor de emisión no válido', { status: 500, code: 'E_VALOR_INVALIDO' })
  }
  const negativo = texto.startsWith('-')
  const [enteroKg, fraccion = ''] = (negativo ? texto.slice(1) : texto).split('.')
  const digitos = enteroKg.padStart(4, '0')
  const parteEntera = digitos.slice(0, -3).replace(/^0+(?=\d)/, '')
  const resultado = decimalTexto(`${parteEntera}.${digitos.slice(-3)}${fraccion}`)
  return negativo && resultado !== '0' ? `-${resultado}` : resultado
}

function toneladasONulo(kg: unknown): string | null {
  return kg === null || kg === undefined ? null : toneladasExactas(String(kg))
}

/** Texto decimal sin ceros sobrantes; `null` se conserva. */
function decimalONulo(valor: unknown): string | null {
  return valor === null || valor === undefined ? null : decimalTexto(String(valor))
}

function porcentaje(valor: unknown): number {
  const numero = Number(valor)
  return Number.isFinite(numero) ? numero : 0
}

function marcadores(ids: readonly number[]) {
  return ids.map(() => '?').join(', ')
}

/** Columnas de monto comunes a todos los agrupamientos. */
const MONTOS = `
  SUM(r.valor_co2e)::text AS kg,
  ROUND(SUM(r.valor_co2e) * 100 / NULLIF(SUM(SUM(r.valor_co2e)) OVER (), 0), 1)::float8 AS porcentaje,
  COUNT(*)::int AS lineas
`

/**
 * Cálculo vigente por periodo. Misma regla que `CalculoCarbonoService.resumen()`:
 * organización, `total_co2e` no nulo y el más reciente por `fecha_calculo`.
 */
const CTE_VIGENTE = `
  WITH vigente AS (
    SELECT DISTINCT ON (c.id_periodo)
           c.id_calculo_carbono,
           c.id_periodo,
           c.id_version,
           c.id_unidad_resultado,
           c.fecha_calculo,
           c.version_motor,
           c.unidades_producidas,
           c.unidad_funcional
      FROM calculo_carbono c
     WHERE c.id_organizacion = ?
       AND c.total_co2e IS NOT NULL
     ORDER BY c.id_periodo, c.fecha_calculo DESC, c.id_calculo_carbono DESC
  )
`

/** Líneas de resultado del cálculo vigente con todas sus dimensiones. */
const DESDE_LINEAS = `
  FROM vigente v
  JOIN resultado_carbono r ON r.id_calculo_carbono = v.id_calculo_carbono
  JOIN periodo_medicion pm ON pm.id_periodo = v.id_periodo
  LEFT JOIN actividad a ON a.id_actividad = r.id_actividad
  LEFT JOIN proceso p ON p.id_proceso = a.id_proceso
  LEFT JOIN sede s ON s.id_sede = p.id_sede
  LEFT JOIN alcance_emision ae ON ae.id_alcance = r.id_alcance
  LEFT JOIN fuente_emision fe ON fe.id_fuente_emision = r.id_fuente_emision
  LEFT JOIN actividad_emision cat ON cat.id_actividad_emision = r.id_actividad_emision
`

export default class EstadisticasCarbonoService {
  /** Organizaciones activas que el usuario puede consultar. */
  async organizaciones(usuarioId: number) {
    const autorizadas = await obtenerOrganizacionesAutorizadas(usuarioId)
    const consulta = db
      .from('organizacion')
      .select('id_organizacion', 'nombre')
      .where('estado', true)
      .orderBy('nombre', 'asc')
    if (autorizadas !== null) {
      if (!autorizadas.length) return []
      consulta.whereIn('id_organizacion', autorizadas)
    }
    const resultado = (await consulta) as Fila[]
    return resultado.map((fila) => ({
      id: entero(fila.id_organizacion),
      nombre: String(fila.nombre),
    }))
  }

  /**
   * Organización accesible y sedes permitidas.
   * Administrador o dueño (`organizacion.id_usuario`): todas las sedes.
   * Otros roles: solo las de `usuario_sede`.
   * Una organización inactiva responde igual que una no autorizada (404),
   * coherente con `organizaciones()`, que solo lista las activas.
   */
  async acceso(usuarioId: number, organizacionId: number): Promise<Acceso> {
    const autorizadas = await obtenerOrganizacionesAutorizadas(usuarioId)
    if (autorizadas !== null && !autorizadas.includes(organizacionId)) noEncontrado()

    const organizacion = (await db
      .from('organizacion')
      .select('id_organizacion', 'nombre', 'id_usuario')
      .where('id_organizacion', organizacionId)
      .where('estado', true)
      .first()) as Fila | null
    if (!organizacion) noEncontrado()

    const sedes = (
      (await db
        .from('sede')
        .select('id_sede', 'nombre', 'estado')
        .where('id_organizacion', organizacionId)
        .orderBy('nombre', 'asc')) as Fila[]
    ).map((fila) => ({
      id: entero(fila.id_sede),
      nombre: String(fila.nombre),
      activa: Boolean(fila.estado),
    }))

    const esDueno = Number(organizacion.id_usuario) === usuarioId
    if (autorizadas === null || esDueno) {
      return {
        organizacion: { id: organizacionId, nombre: String(organizacion.nombre) },
        tipo: 'TOTAL',
        sedes,
        sedeIds: sedes.map((sede) => sede.id),
      }
    }

    const asignadas = new Set(
      (
        (await db.from('usuario_sede').select('id_sede').where('id_usuario', usuarioId)) as Fila[]
      ).map((fila) => entero(fila.id_sede))
    )
    const permitidas = sedes.filter((sede) => asignadas.has(sede.id))
    if (!permitidas.length) noEncontrado()

    return {
      organizacion: { id: organizacionId, nombre: String(organizacion.nombre) },
      tipo: permitidas.length === sedes.length ? 'TOTAL' : 'PARCIAL',
      sedes: permitidas,
      sedeIds: permitidas.map((sede) => sede.id),
    }
  }

  /** Periodos de la organización, con su cálculo vigente si lo tiene. */
  private async periodos(organizacionId: number) {
    const resultado = await db.rawQuery(
      `${CTE_VIGENTE}
       SELECT pm.id_periodo,
              pm.nombre,
              to_char(pm.fecha_inicio, 'YYYY-MM-DD') AS fecha_inicio,
              to_char(pm.fecha_fin, 'YYYY-MM-DD') AS fecha_fin,
              pm.estado,
              v.id_calculo_carbono,
              v.id_version,
              v.version_motor,
              v.unidades_producidas::text AS unidades_producidas,
              v.unidad_funcional,
              to_char(v.fecha_calculo AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS fecha_calculo,
              mv.numero_version,
              m.nombre AS metodologia
         FROM periodo_medicion pm
         LEFT JOIN vigente v ON v.id_periodo = pm.id_periodo
         LEFT JOIN metodologia_version mv ON mv.id_version = v.id_version
         LEFT JOIN metodologia m ON m.id_metodologia = mv.id_metodologia
        WHERE pm.id_organizacion = ?
        ORDER BY pm.fecha_inicio ASC, pm.id_periodo ASC`,
      [organizacionId, organizacionId]
    )
    return filas(resultado).map((fila) => ({
      id: entero(fila.id_periodo),
      nombre: String(fila.nombre),
      fechaInicio: String(fila.fecha_inicio),
      fechaFin: String(fila.fecha_fin),
      estado: String(fila.estado),
      calculoId: enteroONulo(fila.id_calculo_carbono),
      versionId: enteroONulo(fila.id_version),
      numeroVersion: textoONulo(fila.numero_version),
      metodologia: textoONulo(fila.metodologia),
      versionMotor: textoONulo(fila.version_motor),
      fechaCalculo: textoONulo(fila.fecha_calculo),
      unidadesProducidas: textoONulo(fila.unidades_producidas),
      unidadFuncional: textoONulo(fila.unidad_funcional),
    }))
  }

  /**
   * Comprueba que todas las líneas vigentes estén en la unidad de su cálculo
   * y que haya una sola unidad de resultado. Si no, no se suman magnitudes distintas.
   */
  private async unidadResultado(organizacionId: number) {
    const resultado = await db.rawQuery(
      `${CTE_VIGENTE}
       SELECT COUNT(*) FILTER (
                WHERE v.id_unidad_resultado IS NOT NULL AND r.id_unidad <> v.id_unidad_resultado
              )::int AS distintas,
              COUNT(DISTINCT v.id_unidad_resultado)::int AS unidades,
              COUNT(*) FILTER (WHERE u.id_unidad IS NOT NULL AND u.factor_base <> 1)::int AS no_kg,
              MIN(u.simbolo) AS simbolo
         FROM vigente v
         JOIN resultado_carbono r ON r.id_calculo_carbono = v.id_calculo_carbono
         LEFT JOIN unidad_medida u ON u.id_unidad = v.id_unidad_resultado`,
      [organizacionId]
    )
    const fila = filas(resultado)[0] ?? {}
    // La conversión a t CO2e divide entre 1000: solo es válida si la base es kg (factor 1).
    if (entero(fila.no_kg ?? 0) > 0) {
      throw new Exception('La unidad de resultado de los cálculos no es kilogramo', {
        status: 409,
        code: 'E_UNIDAD_NO_KG',
      })
    }
    if (entero(fila.distintas ?? 0) > 0 || entero(fila.unidades ?? 0) > 1) {
      throw new Exception(
        'Los resultados vigentes no comparten una misma unidad; no se pueden sumar',
        { status: 409, code: 'E_UNIDADES_MIXTAS' }
      )
    }
    return etiquetaUnidadCo2e(textoONulo(fila.simbolo)) ?? 'kg CO2e'
  }

  /**
   * Sede y periodos pedidos deben pertenecer a lo que el usuario puede ver.
   * Misma regla para `/opciones` y `/estadisticas`: si no, 404 sin más detalle.
   */
  private validarAmbito(
    acceso: Acceso,
    periodos: { id: number }[],
    sedeId: number | undefined,
    periodoIds: number[]
  ) {
    if (sedeId !== undefined && !acceso.sedeIds.includes(sedeId)) noEncontrado()
    const idsPeriodos = new Set(periodos.map((periodo) => periodo.id))
    if (periodoIds.some((id) => !idsPeriodos.has(id))) noEncontrado()
  }

  /** CTE + FROM + WHERE con los filtros y la restricción por sede. */
  private consultaBase(filtros: FiltrosEstadisticas, acceso: Acceso): ConsultaBase {
    const condiciones: string[] = []
    const bindings: (string | number)[] = []

    if (acceso.tipo === 'PARCIAL') {
      // Las líneas sin actividad o de otras sedes quedan fuera para acceso parcial.
      condiciones.push(`s.id_sede IN (${marcadores(acceso.sedeIds)})`)
      bindings.push(...acceso.sedeIds)
    }
    if (filtros.sedeId !== undefined) {
      condiciones.push('s.id_sede = ?')
      bindings.push(filtros.sedeId)
    }
    const listas: [string, number[]][] = [
      ['v.id_periodo', filtros.periodoIds],
      ['r.id_alcance', filtros.alcanceIds],
      ['r.id_fuente_emision', filtros.fuenteIds],
      ['r.id_actividad', filtros.actividadOperativaIds],
      ['r.id_actividad_emision', filtros.categoriaEmisionIds],
    ]
    for (const [columna, ids] of listas) {
      if (!ids.length) continue
      condiciones.push(`${columna} IN (${marcadores(ids)})`)
      bindings.push(...ids)
    }

    const donde = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : ''
    return {
      sql: `${DESDE_LINEAS} ${donde}`,
      bindings: [filtros.organizacionId, ...bindings],
    }
  }

  private async agrupar(base: ConsultaBase, columnas: string, agrupar: string, orden: string) {
    const resultado = await db.rawQuery(
      `${CTE_VIGENTE}
       SELECT ${columnas}${columnas ? ',' : ''} ${MONTOS}
       ${base.sql}
       ${agrupar ? `GROUP BY ${agrupar}` : ''}
       ${orden ? `ORDER BY ${orden}` : ''}`,
      base.bindings
    )
    return filas(resultado)
  }

  /**
   * Valores de filtro: organizaciones, o sedes/periodos/dimensiones de una organización.
   * Las listas de sedes y periodos son siempre completas (para poder cambiar de selección);
   * alcances, fuentes, actividades y categorías se recortan a la sede y los periodos
   * indicados, con la misma consulta base y la misma restricción por sede que las estadísticas.
   */
  async opciones(
    usuarioId: number,
    organizacionId?: number,
    ambito: { sedeId?: number; periodoIds: number[] } = { periodoIds: [] }
  ) {
    if (organizacionId === undefined) {
      return { organizaciones: await this.organizaciones(usuarioId) }
    }

    const acceso = await this.acceso(usuarioId, organizacionId)
    const periodos = await this.periodos(organizacionId)
    this.validarAmbito(acceso, periodos, ambito.sedeId, ambito.periodoIds)
    const base = this.consultaBase(
      {
        organizacionId,
        sedeId: ambito.sedeId,
        periodoIds: ambito.periodoIds,
        alcanceIds: [],
        fuenteIds: [],
        actividadOperativaIds: [],
        categoriaEmisionIds: [],
      },
      acceso
    )

    const distintos = async (columnas: string, orden: string) => {
      const resultado = await db.rawQuery(
        `${CTE_VIGENTE} SELECT DISTINCT ${columnas} ${base.sql} ORDER BY ${orden}`,
        base.bindings
      )
      return filas(resultado)
    }

    const alcances = await distintos(
      'r.id_alcance, ae.codigo AS alcance_codigo, ae.nombre AS alcance_nombre',
      'ae.codigo ASC NULLS LAST, r.id_alcance ASC'
    )
    const fuentes = await distintos(
      'r.id_fuente_emision, fe.codigo AS fuente_codigo, fe.nombre AS fuente_nombre, fe.categoria AS fuente_categoria',
      'fe.nombre ASC NULLS LAST, r.id_fuente_emision ASC'
    )
    const actividades = await distintos(
      'r.id_actividad, a.nombre AS actividad_nombre, p.nombre AS proceso_nombre, s.id_sede, s.nombre AS sede_nombre',
      'a.nombre ASC NULLS LAST, r.id_actividad ASC NULLS LAST'
    )
    const categorias = await distintos(
      'r.id_actividad_emision, cat.codigo AS categoria_codigo, cat.nombre AS categoria_nombre, cat.id_alcance AS categoria_alcance',
      'cat.codigo ASC NULLS LAST, r.id_actividad_emision ASC NULLS LAST'
    )

    return {
      organizacion: acceso.organizacion,
      acceso: { tipo: acceso.tipo, sedeIds: acceso.sedeIds },
      sedes: acceso.sedes,
      periodos: periodos.map((periodo) => ({
        id: periodo.id,
        nombre: periodo.nombre,
        fechaInicio: periodo.fechaInicio,
        fechaFin: periodo.fechaFin,
        estado: periodo.estado,
        tieneCalculo: periodo.calculoId !== null,
      })),
      alcances: alcances.map((fila) => ({
        id: entero(fila.id_alcance),
        codigo: textoONulo(fila.alcance_codigo),
        nombre: textoONulo(fila.alcance_nombre) ?? 'Alcance sin nombre',
      })),
      fuentes: fuentes.map((fila) => ({
        id: entero(fila.id_fuente_emision),
        codigo: textoONulo(fila.fuente_codigo),
        nombre: textoONulo(fila.fuente_nombre) ?? 'Fuente sin nombre',
        categoria: textoONulo(fila.fuente_categoria),
      })),
      // Solo actividades operativas identificables (las líneas históricas sin actividad no se filtran).
      actividadesOperativas: actividades
        .filter((fila) => fila.id_actividad !== null)
        .map((fila) => ({
          id: entero(fila.id_actividad),
          nombre: textoONulo(fila.actividad_nombre) ?? 'Actividad sin nombre',
          proceso: textoONulo(fila.proceso_nombre),
          sedeId: enteroONulo(fila.id_sede),
          sede: textoONulo(fila.sede_nombre),
        })),
      categoriasEmision: categorias
        .filter((fila) => fila.id_actividad_emision !== null)
        .map((fila) => ({
          id: entero(fila.id_actividad_emision),
          codigo: textoONulo(fila.categoria_codigo),
          nombre: textoONulo(fila.categoria_nombre) ?? 'Categoría sin nombre',
          alcanceId: enteroONulo(fila.categoria_alcance),
        })),
    }
  }

  async estadisticas(usuarioId: number, filtros: FiltrosEstadisticas) {
    const acceso = await this.acceso(usuarioId, filtros.organizacionId)
    const todosLosPeriodos = await this.periodos(filtros.organizacionId)
    this.validarAmbito(acceso, todosLosPeriodos, filtros.sedeId, filtros.periodoIds)
    const periodos = filtros.periodoIds.length
      ? todosLosPeriodos.filter((periodo) => filtros.periodoIds.includes(periodo.id))
      : todosLosPeriodos

    const unidadBase = await this.unidadResultado(filtros.organizacionId)
    const base = this.consultaBase(filtros, acceso)

    const [total] = await this.agrupar(base, '', '', '')
    const porPeriodo = await this.agrupar(base, 'v.id_periodo', 'v.id_periodo', '')
    const porPeriodoAlcance = await this.agrupar(
      base,
      'v.id_periodo, r.id_alcance',
      'v.id_periodo, r.id_alcance',
      ''
    )
    const porAlcance = await this.agrupar(
      base,
      'r.id_alcance, ae.codigo AS alcance_codigo, ae.nombre AS alcance_nombre',
      'r.id_alcance, ae.codigo, ae.nombre',
      'ae.codigo ASC NULLS LAST, r.id_alcance ASC'
    )
    const porFuente = await this.agrupar(
      base,
      'r.id_fuente_emision, fe.codigo AS fuente_codigo, fe.nombre AS fuente_nombre, fe.categoria AS fuente_categoria',
      'r.id_fuente_emision, fe.codigo, fe.nombre, fe.categoria',
      'SUM(r.valor_co2e) DESC, r.id_fuente_emision ASC'
    )
    const porActividad = await this.agrupar(
      base,
      'r.id_actividad, a.nombre AS actividad_nombre, p.nombre AS proceso_nombre, s.id_sede, s.nombre AS sede_nombre',
      'r.id_actividad, a.nombre, p.nombre, s.id_sede, s.nombre',
      'SUM(r.valor_co2e) DESC, r.id_actividad ASC NULLS LAST'
    )
    const porCategoria = await this.agrupar(
      base,
      'r.id_actividad_emision, cat.codigo AS categoria_codigo, cat.nombre AS categoria_nombre',
      'r.id_actividad_emision, cat.codigo, cat.nombre',
      'SUM(r.valor_co2e) DESC, r.id_actividad_emision ASC NULLS LAST'
    )
    const tabla = await this.agrupar(
      base,
      `v.id_periodo, v.id_calculo_carbono, pm.nombre AS periodo_nombre, pm.fecha_inicio,
       s.id_sede, s.nombre AS sede_nombre,
       r.id_alcance, ae.codigo AS alcance_codigo, ae.nombre AS alcance_nombre,
       r.id_fuente_emision, fe.nombre AS fuente_nombre,
       r.id_actividad, a.nombre AS actividad_nombre, p.nombre AS proceso_nombre,
       r.id_actividad_emision, cat.codigo AS categoria_codigo, cat.nombre AS categoria_nombre`,
      `v.id_periodo, v.id_calculo_carbono, pm.nombre, pm.fecha_inicio, s.id_sede, s.nombre,
       r.id_alcance, ae.codigo, ae.nombre, r.id_fuente_emision, fe.nombre,
       r.id_actividad, a.nombre, p.nombre, r.id_actividad_emision, cat.codigo, cat.nombre`,
      'pm.fecha_inicio ASC, v.id_periodo ASC, SUM(r.valor_co2e) DESC'
    )

    const lineas = entero(total?.lineas ?? 0)
    const totalKg = lineas > 0 ? decimalONulo(total?.kg) : null
    const totalT = lineas > 0 ? toneladasONulo(total?.kg) : null

    const tonsPorPeriodo = new Map(porPeriodo.map((fila) => [entero(fila.id_periodo), fila]))
    const alcancesOrdenados = porAlcance.map((fila) => ({
      alcanceId: entero(fila.id_alcance),
      codigo: textoONulo(fila.alcance_codigo),
      nombre: textoONulo(fila.alcance_nombre) ?? 'Alcance sin nombre',
    }))
    const tonsPorPeriodoAlcance = new Map(
      porPeriodoAlcance.map((fila) => [
        `${entero(fila.id_periodo)}:${entero(fila.id_alcance)}`,
        toneladasONulo(fila.kg),
      ])
    )

    const evolucion = periodos.map((periodo) => {
      const fila = tonsPorPeriodo.get(periodo.id)
      const estado: EstadoPeriodo =
        periodo.calculoId === null
          ? 'SIN_CALCULO'
          : fila
            ? 'CON_RESULTADOS'
            : 'SIN_RESULTADOS_EN_FILTRO'
      return {
        periodoId: periodo.id,
        periodo: periodo.nombre,
        fechaInicio: periodo.fechaInicio,
        fechaFin: periodo.fechaFin,
        estado,
        calculoId: periodo.calculoId,
        fechaCalculo: periodo.fechaCalculo,
        kgCo2e: fila ? decimalONulo(fila.kg) : null,
        tCo2e: fila ? toneladasONulo(fila.kg) : null,
        lineas: fila ? entero(fila.lineas) : 0,
        // Un alcance sin líneas en un periodo calculado es «sin resultado», no cero.
        alcances: alcancesOrdenados.map((alcance) => ({
          alcanceId: alcance.alcanceId,
          codigo: alcance.codigo,
          nombre: alcance.nombre,
          tCo2e: tonsPorPeriodoAlcance.get(`${periodo.id}:${alcance.alcanceId}`) ?? null,
        })),
      }
    })

    const conResultados = evolucion.filter((punto) => punto.estado === 'CON_RESULTADOS')
    const variacion = (() => {
      if (conResultados.length < 2) return null
      const ultimo = Number(conResultados[conResultados.length - 1].kgCo2e)
      const anterior = Number(conResultados[conResultados.length - 2].kgCo2e)
      if (!Number.isFinite(ultimo) || !Number.isFinite(anterior) || anterior === 0) return null
      return Math.round(((ultimo - anterior) / anterior) * 1000) / 10
    })()

    const filtrosParciales =
      filtros.sedeId !== undefined ||
      filtros.alcanceIds.length > 0 ||
      filtros.fuenteIds.length > 0 ||
      filtros.actividadOperativaIds.length > 0 ||
      filtros.categoriaEmisionIds.length > 0
    const intensidad = (() => {
      // La producción es de toda la organización: solo es válida sin recortes.
      if (acceso.tipo !== 'TOTAL' || filtrosParciales || conResultados.length !== 1) return null
      const periodo = periodos.find((item) => item.id === conResultados[0].periodoId)
      if (!periodo?.unidadesProducidas || !totalKg) return null
      return {
        valor: decimalTexto(intensidadDesde(totalKg, periodo.unidadesProducidas)),
        unidad: `${unidadBase} / ${periodo.unidadFuncional ?? 'unidad'}`,
      }
    })()

    const periodosUsados = new Set(conResultados.map((punto) => punto.periodoId))

    return {
      organizacion: acceso.organizacion,
      acceso: { tipo: acceso.tipo, sedeIds: acceso.sedeIds },
      unidad: { base: unidadBase, presentacion: 't CO2e' },
      filtros: {
        sedeId: filtros.sedeId ?? null,
        periodoIds: filtros.periodoIds,
        alcanceIds: filtros.alcanceIds,
        fuenteIds: filtros.fuenteIds,
        actividadOperativaIds: filtros.actividadOperativaIds,
        categoriaEmisionIds: filtros.categoriaEmisionIds,
      },
      indicadores: {
        totalKgCo2e: totalKg,
        totalTCo2e: totalT,
        periodosConsultados: periodos.length,
        periodosConResultados: conResultados.length,
        periodosSinCalculo: evolucion.filter((punto) => punto.estado === 'SIN_CALCULO').length,
        periodosSinResultados: evolucion.filter(
          (punto) => punto.estado === 'SIN_RESULTADOS_EN_FILTRO'
        ).length,
        lineasResultado: lineas,
        intensidad,
        variacionUltimoPeriodoPct: variacion,
      },
      evolucion,
      porAlcance: porAlcance.map((fila) => ({
        alcanceId: entero(fila.id_alcance),
        codigo: textoONulo(fila.alcance_codigo),
        nombre: textoONulo(fila.alcance_nombre) ?? 'Alcance sin nombre',
        kgCo2e: decimalTexto(String(fila.kg)),
        tCo2e: toneladasExactas(String(fila.kg)),
        porcentaje: porcentaje(fila.porcentaje),
        lineas: entero(fila.lineas),
      })),
      porFuente: porFuente.map((fila) => ({
        fuenteId: entero(fila.id_fuente_emision),
        codigo: textoONulo(fila.fuente_codigo),
        nombre: textoONulo(fila.fuente_nombre) ?? 'Fuente sin nombre',
        categoria: textoONulo(fila.fuente_categoria),
        kgCo2e: decimalTexto(String(fila.kg)),
        tCo2e: toneladasExactas(String(fila.kg)),
        porcentaje: porcentaje(fila.porcentaje),
        lineas: entero(fila.lineas),
      })),
      porActividadOperativa: porActividad.map((fila) => ({
        actividadId: enteroONulo(fila.id_actividad),
        nombre: textoONulo(fila.actividad_nombre) ?? 'Sin actividad operativa registrada',
        proceso: textoONulo(fila.proceso_nombre),
        sedeId: enteroONulo(fila.id_sede),
        sede: textoONulo(fila.sede_nombre),
        kgCo2e: decimalTexto(String(fila.kg)),
        tCo2e: toneladasExactas(String(fila.kg)),
        porcentaje: porcentaje(fila.porcentaje),
        lineas: entero(fila.lineas),
      })),
      porCategoriaEmision: porCategoria.map((fila) => ({
        categoriaEmisionId: enteroONulo(fila.id_actividad_emision),
        codigo: textoONulo(fila.categoria_codigo),
        nombre: textoONulo(fila.categoria_nombre) ?? 'Sin categoría de emisión',
        kgCo2e: decimalTexto(String(fila.kg)),
        tCo2e: toneladasExactas(String(fila.kg)),
        porcentaje: porcentaje(fila.porcentaje),
        lineas: entero(fila.lineas),
      })),
      tabla: tabla.map((fila) => ({
        periodoId: entero(fila.id_periodo),
        periodo: String(fila.periodo_nombre),
        calculoId: entero(fila.id_calculo_carbono),
        sedeId: enteroONulo(fila.id_sede),
        sede: textoONulo(fila.sede_nombre),
        alcanceId: entero(fila.id_alcance),
        alcance: textoONulo(fila.alcance_nombre) ?? 'Alcance sin nombre',
        alcanceCodigo: textoONulo(fila.alcance_codigo),
        fuenteId: entero(fila.id_fuente_emision),
        fuente: textoONulo(fila.fuente_nombre) ?? 'Fuente sin nombre',
        actividadOperativaId: enteroONulo(fila.id_actividad),
        actividadOperativa: textoONulo(fila.actividad_nombre),
        proceso: textoONulo(fila.proceso_nombre),
        categoriaEmisionId: enteroONulo(fila.id_actividad_emision),
        categoriaEmision:
          [textoONulo(fila.categoria_codigo), textoONulo(fila.categoria_nombre)]
            .filter(Boolean)
            .join(' ') || null,
        lineas: entero(fila.lineas),
        kgCo2e: decimalTexto(String(fila.kg)),
        tCo2e: toneladasExactas(String(fila.kg)),
      })),
      trazabilidad: periodos
        .filter((periodo) => periodo.calculoId !== null && periodosUsados.has(periodo.id))
        .map((periodo) => ({
          periodoId: periodo.id,
          periodo: periodo.nombre,
          calculoId: periodo.calculoId as number,
          fechaCalculo: periodo.fechaCalculo,
          versionId: periodo.versionId,
          numeroVersion: periodo.numeroVersion,
          metodologia: periodo.metodologia,
          versionMotor: periodo.versionMotor,
        })),
    }
  }
}

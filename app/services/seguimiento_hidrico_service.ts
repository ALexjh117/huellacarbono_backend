import CalculoHidrico from '#models/calculo_hidrico'
import MetaHuellaHidrica from '#models/meta_huella_hidrica'
import PeriodoMedicion from '#models/periodo_medicion'
import Sede from '#models/sede'
import { exigirAccesoOrganizacion } from '#services/access_control'
import { DateTime } from 'luxon'

export type Tendencia = 'SUBIO' | 'BAJO' | 'IGUAL'
export type EstadoMeta =
  | 'SIN_LINEA_BASE'
  | 'EN_CURSO'
  | 'EN_RIESGO'
  | 'CUMPLIDA'
  | 'NO_CUMPLIDA'
  | 'SIN_CALCULO'
export type NivelAlerta = 'exito' | 'info' | 'advertencia' | 'peligro'

export type PuntoHistorico = {
  periodoId: number
  periodoNombre: string
  fechaInicio: string
  fechaFin: string
  cerrado: boolean
  calculoId: number | null
  fechaCalculo: string | null
  totalHuella: number | null
  totalVerde: number | null
  totalAzul: number | null
  totalGris: number | null
  totalIndirecto: number | null
  variacion: {
    periodoAnteriorNombre: string
    totalAnterior: number
    diferencia: number
    porcentaje: number | null
    tendencia: Tendencia
  } | null
  meta: {
    id: number
    porcentajeReduccion: number
    lineaBase: number | null
    objetivo: number | null
    estado: EstadoMeta
    observacion: string | null
  } | null
}

export type SerieSede = { sedeId: number; sedeNombre: string; puntos: PuntoHistorico[] }

export type Alerta = {
  nivel: NivelAlerta
  tipo: 'VARIACION' | 'META'
  sedeId: number
  sedeNombre: string
  periodoId: number
  periodoNombre: string
  mensaje: string
}

/** Tolerancia para considerar que la huella no cambió entre periodos. */
const UMBRAL_IGUAL_PORCENTAJE = 0.5

function numero(valor: string | null | undefined): number | null {
  if (valor === null || valor === undefined) return null
  const n = Number(valor)
  return Number.isFinite(n) ? n : null
}

function redondear(valor: number, decimales = 2) {
  const factor = 10 ** decimales
  return Math.round(valor * factor) / factor
}

function formatoM3(valor: number) {
  return `${valor.toLocaleString('es-CO', { maximumFractionDigits: 2 })} m³`
}

export function periodoCerrado(periodo: PeriodoMedicion, hoy = DateTime.now().startOf('day')) {
  return periodo.estado === 'CERRADO' || periodo.fechaFin < hoy
}

export function evaluarMeta(params: {
  lineaBase: number | null
  porcentaje: number
  total: number | null
  cerrado: boolean
}): { objetivo: number | null; estado: EstadoMeta } {
  if (params.lineaBase === null) return { objetivo: null, estado: 'SIN_LINEA_BASE' }
  const objetivo = redondear(params.lineaBase * (1 - params.porcentaje / 100), 6)
  if (params.cerrado) {
    if (params.total === null) return { objetivo, estado: 'SIN_CALCULO' }
    return { objetivo, estado: params.total <= objetivo ? 'CUMPLIDA' : 'NO_CUMPLIDA' }
  }
  if (params.total !== null && params.total > objetivo) return { objetivo, estado: 'EN_RIESGO' }
  return { objetivo, estado: 'EN_CURSO' }
}

export default class SeguimientoHidricoService {
  async seguimiento(usuarioId: number, organizacionId: number, sedeId?: number) {
    await exigirAccesoOrganizacion(usuarioId, organizacionId)

    const sedesQuery = Sede.query().where('organizacionId', organizacionId).orderBy('nombre', 'asc')
    if (sedeId) sedesQuery.where('id', sedeId)
    const sedes = await sedesQuery
    const sedeIds = sedes.map((s) => s.id)

    const [periodos, calculos, metas] = await Promise.all([
      PeriodoMedicion.query()
        .where('organizacionId', organizacionId)
        .orderBy('fechaInicio', 'asc'),
      sedeIds.length
        ? CalculoHidrico.query()
            .where('organizacionId', organizacionId)
            .whereIn('sedeId', sedeIds)
            .orderBy('id', 'desc')
        : Promise.resolve([] as CalculoHidrico[]),
      sedeIds.length
        ? MetaHuellaHidrica.query().whereIn('sedeId', sedeIds).where('estado', true)
        : Promise.resolve([] as MetaHuellaHidrica[]),
    ])

    const ultimo = new Map<string, CalculoHidrico>()
    for (const calculo of calculos) {
      const clave = `${calculo.sedeId}:${calculo.periodoId}`
      if (!ultimo.has(clave)) ultimo.set(clave, calculo)
    }
    const metaPor = new Map(metas.map((m) => [`${m.sedeId}:${m.periodoId}`, m]))
    const hoy = DateTime.now().startOf('day')

    const series: SerieSede[] = sedes.map((sede) => {
      const puntos: PuntoHistorico[] = []
      let previo: { nombre: string; total: number } | null = null

      for (const periodo of periodos) {
        const calculo = ultimo.get(`${sede.id}:${periodo.id}`)
        const meta = metaPor.get(`${sede.id}:${periodo.id}`)
        const total = numero(calculo?.totalHuella)
        if (!calculo && !meta) continue

        const cerrado = periodoCerrado(periodo, hoy)
        let variacion: PuntoHistorico['variacion'] = null
        if (previo && total !== null) {
          const diferencia = redondear(total - previo.total, 6)
          const porcentaje = previo.total === 0 ? null : redondear((diferencia / previo.total) * 100)
          const tendencia: Tendencia =
            porcentaje === null
              ? diferencia > 0
                ? 'SUBIO'
                : diferencia < 0
                  ? 'BAJO'
                  : 'IGUAL'
              : Math.abs(porcentaje) < UMBRAL_IGUAL_PORCENTAJE
                ? 'IGUAL'
                : porcentaje > 0
                  ? 'SUBIO'
                  : 'BAJO'
          variacion = {
            periodoAnteriorNombre: previo.nombre,
            totalAnterior: previo.total,
            diferencia,
            porcentaje,
            tendencia,
          }
        }

        let metaPunto: PuntoHistorico['meta'] = null
        if (meta) {
          const porcentaje = Number(meta.porcentajeReduccion)
          const lineaBase = previo?.total ?? null
          const evaluacion = evaluarMeta({ lineaBase, porcentaje, total, cerrado })
          metaPunto = {
            id: meta.id,
            porcentajeReduccion: porcentaje,
            lineaBase,
            objetivo: evaluacion.objetivo,
            estado: evaluacion.estado,
            observacion: meta.observacion,
          }
        }

        puntos.push({
          periodoId: periodo.id,
          periodoNombre: periodo.nombre,
          fechaInicio: periodo.fechaInicio.toISODate() ?? '',
          fechaFin: periodo.fechaFin.toISODate() ?? '',
          cerrado,
          calculoId: calculo?.id ?? null,
          fechaCalculo: calculo?.fechaCalculo?.toISO() ?? null,
          totalHuella: total,
          totalVerde: numero(calculo?.totalVerde),
          totalAzul: numero(calculo?.totalAzul),
          totalGris: numero(calculo?.totalGris),
          totalIndirecto: numero(calculo?.totalIndirecto),
          variacion,
          meta: metaPunto,
        })

        if (total !== null) previo = { nombre: periodo.nombre, total }
      }
      return { sedeId: sede.id, sedeNombre: sede.nombre, puntos }
    })

    return { series, alertas: this.alertas(series) }
  }

  private alertas(series: SerieSede[]): Alerta[] {
    const alertas: Alerta[] = []
    for (const serie of series) {
      const base = { sedeId: serie.sedeId, sedeNombre: serie.sedeNombre }
      const conVariacion = [...serie.puntos].reverse().find((p) => p.variacion)
      if (conVariacion?.variacion) {
        const v = conVariacion.variacion
        const cuanto = v.porcentaje === null ? formatoM3(Math.abs(v.diferencia)) : `${Math.abs(v.porcentaje)}%`
        alertas.push({
          ...base,
          tipo: 'VARIACION',
          periodoId: conVariacion.periodoId,
          periodoNombre: conVariacion.periodoNombre,
          nivel: v.tendencia === 'SUBIO' ? 'advertencia' : v.tendencia === 'BAJO' ? 'exito' : 'info',
          mensaje:
            v.tendencia === 'IGUAL'
              ? `La huella se mantuvo estable frente a ${v.periodoAnteriorNombre}.`
              : `La huella ${v.tendencia === 'SUBIO' ? 'subió' : 'bajó'} ${cuanto} frente a ${v.periodoAnteriorNombre}.`,
        })
      }

      for (const punto of [...serie.puntos].reverse()) {
        const meta = punto.meta
        if (!meta) continue
        const objetivo = meta.objetivo === null ? '' : ` (objetivo ${formatoM3(meta.objetivo)})`
        const mensajes: Partial<Record<EstadoMeta, { nivel: NivelAlerta; texto: string }>> = {
          CUMPLIDA: { nivel: 'exito', texto: `Meta cumplida: se redujo al menos ${meta.porcentajeReduccion}%${objetivo}.` },
          NO_CUMPLIDA: {
            nivel: 'peligro',
            texto: `Meta no cumplida: la reducción esperada era ${meta.porcentajeReduccion}%${objetivo}.`,
          },
          EN_RIESGO: {
            nivel: 'advertencia',
            texto: `Meta en riesgo: el último cálculo supera el objetivo de reducir ${meta.porcentajeReduccion}%${objetivo}.`,
          },
          SIN_CALCULO: {
            nivel: 'peligro',
            texto: 'El periodo terminó sin cálculo de huella hídrica; la meta no se puede evaluar.',
          },
          SIN_LINEA_BASE: {
            nivel: 'info',
            texto: 'La meta no tiene línea base: falta un cálculo en un periodo anterior.',
          },
        }
        const mensaje = mensajes[meta.estado]
        if (!mensaje) continue
        alertas.push({
          ...base,
          tipo: 'META',
          periodoId: punto.periodoId,
          periodoNombre: punto.periodoNombre,
          nivel: mensaje.nivel,
          mensaje: mensaje.texto,
        })
      }
    }
    const peso: Record<NivelAlerta, number> = { peligro: 0, advertencia: 1, info: 2, exito: 3 }
    return alertas.sort((a, b) => peso[a.nivel] - peso[b.nivel])
  }
}

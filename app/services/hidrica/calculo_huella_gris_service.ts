import type DetalleVertimientoHidrico from '#models/detalle_vertimiento_hidrico'
import ConversionHidricaService from '#services/hidrica/conversion_hidrica_service'
import {
  aEnteroHidrico,
  dividirHidrico,
  multiplicarHidrico,
  restarHidrico,
} from '#services/hidrica/decimal_hidrico'
import { Exception } from '@adonisjs/core/exceptions'

export type ResultadoGris = {
  valorM3: string
  formula: string
  variables: Record<string, string | null>
  pendiente: boolean
  motivoPendiente?: string
}

/**
 * Contrato Sofía / Alex — Huella gris:
 * HH_gris = L / (Cmax − Cnat).
 * Concentraciones se normalizan a kg/m³. Cmax debe ser mayor que Cnat.
 * No se usan límites de vertimiento como criterio del cuerpo receptor.
 * Si la carga llega directa, se interpreta en kg (sin conversión adicional).
 * El contaminante crítico (máximo entre contaminantes de la misma actividad)
 * lo consolida el coordinador `CalculoHidricoService`.
 */
export default class CalculoHuellaGrisService {
  private readonly conversion = new ConversionHidricaService()

  async calcular(
    detalle: DetalleVertimientoHidrico,
    unidadVolumenM3Id: number,
    unidadKgM3Id: number
  ): Promise<ResultadoGris> {
    const cmax = detalle.concentracionMaxima
    const cnat = detalle.concentracionNatural

    if (cmax === null || cmax === undefined || cnat === null || cnat === undefined) {
      return {
        valorM3: '0',
        formula: 'Pendiente: se requieren Cmax y Cnat del cuerpo receptor',
        variables: {
          cmax: cmax ?? null,
          cnat: cnat ?? null,
          volumen: detalle.volumenDescarga,
        },
        pendiente: true,
        motivoPendiente:
          'Falta el criterio ambiental (Cmax) o la concentración natural (Cnat) del cuerpo receptor',
      }
    }

    const cmaxKgM3 = await this.conversion.convertirConcentracion(
      cmax,
      detalle.unidadConcentracionId,
      unidadKgM3Id
    )
    const cnatKgM3 = await this.conversion.convertirConcentracion(
      cnat,
      detalle.unidadConcentracionId,
      unidadKgM3Id
    )
    const delta = restarHidrico(cmaxKgM3, cnatKgM3)
    if (aEnteroHidrico(delta) <= 0n) {
      throw new Exception(
        'La concentración máxima debe ser mayor que la concentración natural',
        { status: 422, code: 'E_VALIDATION' }
      )
    }

    let carga = detalle.cargaContaminante
    let origenCarga: 'directa_kg' | 'volumen_x_concentracion' = 'directa_kg'
    if (!carga) {
      const volumenM3 = await this.conversion.convertirVolumen(
        detalle.volumenDescarga,
        detalle.unidadVolumenId,
        unidadVolumenM3Id
      )
      const cefluenteKgM3 = await this.conversion.convertirConcentracion(
        detalle.concentracionEfluente,
        detalle.unidadConcentracionId,
        unidadKgM3Id
      )
      // L (kg) = volumen(m³) × concentración efluente(kg/m³)
      carga = multiplicarHidrico(volumenM3, cefluenteKgM3)
      origenCarga = 'volumen_x_concentracion'
    }

    const huella = dividirHidrico(carga, delta)

    return {
      valorM3: huella,
      formula: 'HH_gris = L / (Cmax − Cnat)',
      variables: {
        cargaKg: carga,
        origenCarga,
        contaminanteHidricoId: String(detalle.contaminanteHidricoId),
        cmaxKgM3,
        cnatKgM3,
        deltaKgM3: delta,
        volumenDescarga: detalle.volumenDescarga,
        concentracionEfluente: detalle.concentracionEfluente,
        criterioCalidadHidricoId: detalle.criterioCalidadHidricoId
          ? String(detalle.criterioCalidadHidricoId)
          : null,
        fuenteCriterio: detalle.fuenteCriterio,
      },
      pendiente: false,
    }
  }
}

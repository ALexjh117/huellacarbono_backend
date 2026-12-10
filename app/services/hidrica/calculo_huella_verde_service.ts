import type DetalleCultivoHidrico from '#models/detalle_cultivo_hidrico'
import ConversionHidricaService from '#services/hidrica/conversion_hidrica_service'
import { dividirHidrico, multiplicarHidrico } from '#services/hidrica/decimal_hidrico'
import { Exception } from '@adonisjs/core/exceptions'

export type ResultadoVerde = {
  valorM3: string
  formula: string
  variables: Record<string, string | null>
  pendiente: boolean
  motivoPendiente?: string
}

/**
 * Contrato Sofía / Alex — Huella verde:
 * Si hay ET_verde: V = 10 × Σ ET_verde × área(ha).
 * Si hay Kc y ET0 sin ET_verde: ETc = Kc × ET0 queda solo como informativo;
 * el volumen requiere ET_verde documentada (no se inventa a partir de Kc×ET0).
 * Intensidad (m³/unidad) = V / rendimiento cuando el rendimiento está presente.
 */
export default class CalculoHuellaVerdeService {
  private readonly conversion = new ConversionHidricaService()

  async calcular(detalle: DetalleCultivoHidrico): Promise<ResultadoVerde> {
    const etcInformativa =
      detalle.et0 && detalle.coeficienteCultivo
        ? multiplicarHidrico(detalle.et0, detalle.coeficienteCultivo)
        : null

    if (!detalle.etVerde) {
      return {
        valorM3: '0',
        formula: 'Pendiente: se requiere ET_verde documentada',
        variables: {
          et0: detalle.et0,
          kc: detalle.coeficienteCultivo,
          etcInformativa,
          etVerde: null,
          area: detalle.areaCultivada,
          rendimiento: detalle.rendimiento,
        },
        pendiente: true,
        motivoPendiente: etcInformativa
          ? 'Hay Kc × ET0 (informativo), pero falta ET_verde documentada para calcular el volumen verde'
          : 'Falta evapotranspiración verde (ET_verde) para el cultivo',
      }
    }

    const { volumenM3, cwuM3Ha, areaHa, formula } = await this.conversion.volumenVerdeDesdeEt(
      detalle.etVerde,
      detalle.areaCultivada,
      detalle.unidadAreaId
    )

    if (volumenM3.startsWith('-')) {
      throw new Exception('El volumen verde calculado no puede ser negativo', {
        status: 422,
        code: 'E_VALIDATION',
      })
    }

    let intensidad: string | null = null
    if (detalle.rendimiento) {
      const rendimiento = detalle.rendimiento.trim()
      if (rendimiento !== '0' && !rendimiento.startsWith('-')) {
        intensidad = dividirHidrico(volumenM3, rendimiento)
      }
    }

    return {
      valorM3: volumenM3,
      formula,
      variables: {
        etVerde: detalle.etVerde,
        etcInformativa,
        cwuM3Ha,
        areaHa,
        areaOriginal: detalle.areaCultivada,
        cultivo: detalle.cultivo,
        rendimiento: detalle.rendimiento,
        intensidadM3PorUnidad: intensidad,
      },
      pendiente: false,
    }
  }
}

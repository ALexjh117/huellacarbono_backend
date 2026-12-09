import type DetalleCultivoHidrico from '#models/detalle_cultivo_hidrico'
import ConversionHidricaService from '#services/hidrica/conversion_hidrica_service'
import { multiplicarHidrico } from '#services/hidrica/decimal_hidrico'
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
 * Si hay Kc y ET0 sin ET_verde: ETc = Kc × ET0 (informativo); el volumen
 * requiere ET_verde documentada, no se inventa a partir de precipitación.
 */
export default class CalculoHuellaVerdeService {
  private readonly conversion = new ConversionHidricaService()

  async calcular(detalle: DetalleCultivoHidrico): Promise<ResultadoVerde> {
    let etVerde = detalle.etVerde
    if (!etVerde && detalle.et0 && detalle.coeficienteCultivo) {
      etVerde = multiplicarHidrico(detalle.et0, detalle.coeficienteCultivo)
    }

    if (!etVerde) {
      return {
        valorM3: '0',
        formula: 'Pendiente: se requiere ET_verde o (Kc × ET0)',
        variables: {
          et0: detalle.et0,
          kc: detalle.coeficienteCultivo,
          etVerde: null,
          area: detalle.areaCultivada,
        },
        pendiente: true,
        motivoPendiente:
          'Falta evapotranspiración verde o el par Kc × ET0 para estimar el consumo verde',
      }
    }

    const { volumenM3, cwuM3Ha, areaHa, formula } = await this.conversion.volumenVerdeDesdeEt(
      etVerde,
      detalle.areaCultivada,
      detalle.unidadAreaId
    )

    if (volumenM3.startsWith('-')) {
      throw new Exception('El volumen verde calculado no puede ser negativo', {
        status: 422,
        code: 'E_VALIDATION',
      })
    }

    return {
      valorM3: volumenM3,
      formula,
      variables: {
        etVerde,
        cwuM3Ha,
        areaHa,
        areaOriginal: detalle.areaCultivada,
        cultivo: detalle.cultivo,
      },
      pendiente: false,
    }
  }
}

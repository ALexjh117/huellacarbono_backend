import UnitConversionService, {
  normalizarMagnitud,
} from '#services/emissions/unit_conversion_service'
import UnidadMedida from '#models/unidad_medida'
import { Exception } from '@adonisjs/core/exceptions'
import { multiplicarHidrico } from '#services/hidrica/decimal_hidrico'

/**
 * Conversiones hídricas. Reutiliza UnitConversionService para magnitudes
 * homogéneas. La relación mm × ha → m³ se resuelve aquí (no es conversión
 * simple entre dos unidades).
 */
export default class ConversionHidricaService {
  private readonly unitConversion = new UnitConversionService()

  async convertirVolumen(cantidad: string, unidadOrigenId: number, unidadDestinoId: number) {
    return this.unitConversion.convert(cantidad, unidadOrigenId, unidadDestinoId)
  }

  async convertirConcentracion(
    cantidad: string,
    unidadOrigenId: number,
    unidadDestinoId: number
  ) {
    if (unidadOrigenId === unidadDestinoId) return cantidad

    const [origen, destino] = await Promise.all([
      UnidadMedida.find(unidadOrigenId),
      UnidadMedida.find(unidadDestinoId),
    ])
    if (!origen?.estado || !destino?.estado) {
      throw new Exception('La unidad de concentración no existe o está inactiva', {
        status: 422,
        code: 'E_VALIDATION',
      })
    }

    // Equivalencias metrológicas documentadas:
    // 1 mg/L = 0.001 kg/m³; 1 µg/L = 0.000001 kg/m³; 1 µg/L = 0.001 mg/L.
    const o = origen.simbolo
    const d = destino.simbolo
    const destinoKgM3 = d === 'kg/m³' || destino.codigo === 'UM-KG-M3' || destino.codigo?.startsWith('UM-KG-M3')
    const origenKgM3 = o === 'kg/m³' || origen.codigo === 'UM-KG-M3' || origen.codigo?.startsWith('UM-KG-M3')

    if (o === 'mg/L' && destinoKgM3) return multiplicarHidrico(cantidad, '0.001')
    if (origenKgM3 && d === 'mg/L') return multiplicarHidrico(cantidad, '1000')
    if ((o === 'µg/L' || o === 'ug/L') && destinoKgM3) {
      return multiplicarHidrico(cantidad, '0.000001')
    }
    if (origenKgM3 && (d === 'µg/L' || d === 'ug/L')) {
      return multiplicarHidrico(cantidad, '1000000')
    }
    if ((o === 'µg/L' || o === 'ug/L') && d === 'mg/L') {
      return multiplicarHidrico(cantidad, '0.001')
    }
    if (o === 'mg/L' && (d === 'µg/L' || d === 'ug/L')) {
      return multiplicarHidrico(cantidad, '1000')
    }

    return this.unitConversion.convert(cantidad, unidadOrigenId, unidadDestinoId)
  }

  async convertirMasa(cantidad: string, unidadOrigenId: number, unidadDestinoId: number) {
    return this.unitConversion.convert(cantidad, unidadOrigenId, unidadDestinoId)
  }

  /**
   * CWU (m³/ha) = 10 × ET_verde (mm).
   * V verde (m³) = CWU × área (ha).
   * Si el área viene en m² se convierte a ha primero.
   */
  async volumenVerdeDesdeEt(etVerdeMm: string, area: string, unidadAreaId: number) {
    const unidadArea = await UnidadMedida.find(unidadAreaId)
    if (!unidadArea?.estado) {
      throw new Exception('La unidad de área no existe o está inactiva', {
        status: 422,
        code: 'E_VALIDATION',
      })
    }
    const magnitud = normalizarMagnitud(unidadArea.magnitud)
    if (magnitud !== 'area') {
      throw new Exception('La unidad de área debe corresponder a la magnitud Área', {
        status: 422,
        code: 'E_VALIDATION',
      })
    }

    let areaHa = area
    if (unidadArea.simbolo === 'm²' || unidadArea.codigo === 'UM-M2') {
      areaHa = multiplicarHidrico(area, '0.0001')
    } else if (unidadArea.simbolo !== 'ha' && unidadArea.codigo !== 'UM-HA') {
      throw new Exception('Solo se admiten m² o ha para el área cultivada', {
        status: 422,
        code: 'E_VALIDATION',
      })
    }

    const cwu = multiplicarHidrico('10', etVerdeMm)
    const volumen = multiplicarHidrico(cwu, areaHa)
    return {
      cwuM3Ha: cwu,
      areaHa,
      volumenM3: volumen,
      formula: 'V_verde = 10 × ET_verde(mm) × área(ha)',
    }
  }

  async unidadPorSimbolo(simbolo: string) {
    const unidad = await UnidadMedida.query()
      .where('simbolo', simbolo)
      .where('estado', true)
      .first()
    if (!unidad) {
      throw new Exception(`No hay unidad activa con símbolo ${simbolo}`, {
        status: 422,
        code: 'E_VALIDATION',
      })
    }
    return unidad
  }
}

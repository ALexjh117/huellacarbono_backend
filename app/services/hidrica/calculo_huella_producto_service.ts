import type DatoHidricoProducto from '#models/dato_hidrico_producto'
import type FactorHidricoProducto from '#models/factor_hidrico_producto'
import ConversionHidricaService from '#services/hidrica/conversion_hidrica_service'
import { multiplicarHidrico } from '#services/hidrica/decimal_hidrico'
import { Exception } from '@adonisjs/core/exceptions'
import { DateTime } from 'luxon'

export type ComponenteProducto = {
  componente: 'VERDE' | 'AZUL' | 'GRIS' | 'TOTAL'
  valorM3: string | null
  disponible: boolean
  formula: string
}

export type ResultadoProducto = {
  componentes: ComponenteProducto[]
  advertencia: string | null
  factorId: number
  fuente: string
  anioReferencia: number | null
  esReferenciaGlobal: boolean
}

/**
 * Contrato Sofía / Alex — Huella indirecta de producto:
 * HH = cantidad × factor (por componente).
 * Si solo hay factor_total, se informa el total sin inventar el desglose.
 * NULL en un componente = no disponible, nunca cero inventado.
 */
export default class CalculoHuellaProductoService {
  private readonly conversion = new ConversionHidricaService()

  validarVigencia(factor: FactorHidricoProducto, fecha: DateTime) {
    const dia = fecha.toISODate()
    const inicio = factor.fechaInicioVigencia.toISODate()
    const fin = factor.fechaFinVigencia?.toISODate() ?? null
    if (!dia || !inicio || dia < inicio || (fin && dia > fin)) {
      throw new Exception('El factor hídrico no está vigente para la fecha del cálculo', {
        status: 422,
        code: 'E_VALIDATION',
      })
    }
    if (!factor.estado || factor.estadoAprobacion !== 'APROBADO') {
      throw new Exception('El factor hídrico debe estar aprobado y activo', {
        status: 422,
        code: 'E_VALIDATION',
      })
    }
    if (!factor.fuenteBibliografica?.trim()) {
      throw new Exception('El factor hídrico debe tener fuente bibliográfica documentada', {
        status: 422,
        code: 'E_VALIDATION',
      })
    }
  }

  async calcular(
    dato: DatoHidricoProducto,
    factor: FactorHidricoProducto,
    unidadResultadoId: number,
    fechaReferencia: DateTime
  ): Promise<ResultadoProducto> {
    this.validarVigencia(factor, fechaReferencia)

    const cantidad =
      dato.cantidadNormalizada && dato.unidadNormalizadaId
        ? await this.conversion.convertirMasa(
            dato.cantidadNormalizada,
            dato.unidadNormalizadaId,
            factor.unidadFuncionalId
          ).catch(async () =>
            this.conversion.convertirVolumen(
              dato.cantidadNormalizada!,
              dato.unidadNormalizadaId!,
              factor.unidadFuncionalId
            )
          )
        : await this.conversion
            .convertirMasa(dato.cantidad, dato.unidadId, factor.unidadFuncionalId)
            .catch(async () =>
              this.conversion.convertirVolumen(dato.cantidad, dato.unidadId, factor.unidadFuncionalId)
            )

    const aplicar = async (valorFactor: string | null, componente: ComponenteProducto['componente']) => {
      if (valorFactor === null || valorFactor === undefined) {
        return {
          componente,
          valorM3: null,
          disponible: false,
          formula: `Componente ${componente} no disponible en el factor`,
        } satisfies ComponenteProducto
      }
      const bruto = multiplicarHidrico(cantidad, valorFactor)
      const enM3 = await this.conversion.convertirVolumen(
        bruto,
        factor.unidadFactorId,
        unidadResultadoId
      )
      return {
        componente,
        valorM3: enM3,
        disponible: true,
        formula: `HH_${componente.toLowerCase()} = cantidad × factor_${componente.toLowerCase()}`,
      } satisfies ComponenteProducto
    }

    const verde = await aplicar(factor.factorVerde, 'VERDE')
    const azul = await aplicar(factor.factorAzul, 'AZUL')
    const gris = await aplicar(factor.factorGris, 'GRIS')
    const total = await aplicar(factor.factorTotal, 'TOTAL')

    const tieneDesglose = verde.disponible || azul.disponible || gris.disponible
    let advertencia: string | null = null
    if (!tieneDesglose && total.disponible) {
      advertencia =
        'El factor solo dispone de valor total; no se inventa la distribución verde/azul/gris'
    }
    if (factor.esReferenciaGlobal) {
      advertencia = [
        advertencia,
        'Factor de referencia global/histórico: no representa necesariamente la producción colombiana actual',
      ]
        .filter(Boolean)
        .join('. ')
    }

    if (!tieneDesglose && !total.disponible) {
      throw new Exception('El factor no tiene valores verdes, azules, grises ni totales', {
        status: 422,
        code: 'E_VALIDATION',
      })
    }

    return {
      componentes: [verde, azul, gris, total],
      advertencia,
      factorId: factor.id,
      fuente: factor.fuenteBibliografica,
      anioReferencia: factor.anioReferencia,
      esReferenciaGlobal: factor.esReferenciaGlobal,
    }
  }
}

import type DetalleBalanceHidrico from '#models/detalle_balance_hidrico'
import ConversionHidricaService from '#services/hidrica/conversion_hidrica_service'
import {
  restarHidrico,
  sumarHidrico,
  aEnteroHidrico,
} from '#services/hidrica/decimal_hidrico'
import { Exception } from '@adonisjs/core/exceptions'

export type ResultadoAzul = {
  valorM3: string
  formula: string
  variables: Record<string, string | boolean | null>
  balance: {
    extraida: string
    consumida: string
    retornada: string
    retornosValidos: string
    reutilizada: string
  }
  pendiente: boolean
  motivoPendiente?: string
}

/**
 * Contrato Sofía / Alex — Huella azul:
 * Preferente: HH = evaporación + incorporación + retorno perdido.
 * Alternativa con balance: Consumo = extracción − retornos válidos.
 * La reutilización no se cuenta como extracción natural.
 */
export default class CalculoHuellaAzulService {
  private readonly conversion = new ConversionHidricaService()

  async calcular(
    detalle: DetalleBalanceHidrico,
    unidadResultadoId: number
  ): Promise<ResultadoAzul> {
    const aM3 = async (valor: string | null) => {
      if (valor === null || valor === undefined) return null
      return this.conversion.convertirVolumen(valor, detalle.unidadVolumenId, unidadResultadoId)
    }

    const captada = await aM3(detalle.cantidadCaptada)
    const evaporada = await aM3(detalle.cantidadEvaporada)
    const incorporada = await aM3(detalle.cantidadIncorporada)
    const retornada = await aM3(detalle.cantidadRetornada)

    const retornoValido =
      detalle.retornoValido && retornada
        ? retornada
        : '0'
    const reutilizada = detalle.esReutilizacion && captada ? captada : '0'
    const extraida =
      detalle.esReutilizacion || !captada ? '0' : captada

    // Preferente solo si hay desglose real (>0). Ceros del formulario no deben
    // tapar el balance extracción − retorno (p. ej. captada 4000, retorno 700).
    const evaporadaPositiva = evaporada !== null && aEnteroHidrico(evaporada) > 0n
    const incorporadaPositiva = incorporada !== null && aEnteroHidrico(incorporada) > 0n
    const usarDesglose =
      evaporadaPositiva ||
      incorporadaPositiva ||
      (captada === null && (evaporada !== null || incorporada !== null))

    if (usarDesglose) {
      let consumo = '0'
      if (evaporada) consumo = sumarHidrico(consumo, evaporada)
      if (incorporada) consumo = sumarHidrico(consumo, incorporada)
      if (retornada && !detalle.retornoValido) {
        consumo = sumarHidrico(consumo, retornada)
      }

      return {
        valorM3: consumo,
        formula: 'HH_azul = evaporación + incorporación + flujo de retorno perdido',
        variables: {
          evaporada,
          incorporada,
          retornada,
          retornoValido: detalle.retornoValido,
          esReutilizacion: detalle.esReutilizacion,
        },
        balance: {
          extraida: extraida ?? '0',
          consumida: consumo,
          retornada: retornada ?? '0',
          retornosValidos: retornoValido,
          reutilizada,
        },
        pendiente: false,
      }
    }

    if (captada === null) {
      return {
        valorM3: '0',
        formula: 'Pendiente: se requiere captación o evaporación/incorporación',
        variables: {
          captada: null,
          evaporada,
          incorporada,
          retornada,
        },
        balance: {
          extraida: '0',
          consumida: '0',
          retornada: retornada ?? '0',
          retornosValidos: retornoValido,
          reutilizada,
        },
        pendiente: true,
        motivoPendiente:
          'Falta cantidad captada o el desglose de evaporación/incorporación para el balance azul',
      }
    }

    if (detalle.esReutilizacion) {
      return {
        valorM3: '0',
        formula: 'Reutilización: no se contabiliza como extracción natural',
        variables: { captada, esReutilizacion: true },
        balance: {
          extraida: '0',
          consumida: '0',
          retornada: retornada ?? '0',
          retornosValidos: retornoValido,
          reutilizada: captada,
        },
        pendiente: false,
      }
    }

    const consumo = restarHidrico(captada, retornoValido)
    if (aEnteroHidrico(consumo) < 0n) {
      throw new Exception(
        'El retorno válido no puede superar la cantidad captada en el balance azul',
        { status: 422, code: 'E_VALIDATION' }
      )
    }

    return {
      valorM3: consumo,
      formula: 'Consumo_azul = extracción − retornos válidos',
      variables: {
        captada,
        retornoValido,
        retornada,
        cuencaOrigen: detalle.cuencaOrigen,
        cuencaDestino: detalle.cuencaDestino,
      },
      balance: {
        extraida: captada,
        consumida: consumo,
        retornada: retornada ?? '0',
        retornosValidos: retornoValido,
        reutilizada,
      },
      pendiente: false,
    }
  }
}

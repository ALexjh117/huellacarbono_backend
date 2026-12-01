import { Exception } from '@adonisjs/core/exceptions'
import { normalizarMagnitud } from '#services/emissions/unit_conversion_service'

/** Fuentes de la guía que calculan metano desde la carga orgánica del vertimiento. */
export const FUENTES_AGUA_RESIDUAL = ['A4-17', 'A4-18', 'A4-19', 'A4-20'] as const

const DECIMAL = /^(?:0|[1-9]\d*)(?:\.\d+)?$/
const FRACCION = /^(?:0(?:\.\d{1,12})?|1(?:\.0{1,12})?)$/

export function esFuenteAguaResidual(codigo: string | null | undefined) {
  return (FUENTES_AGUA_RESIDUAL as readonly string[]).includes(codigo ?? '')
}

export type ParametrosAguaResidual = {
  cargaOrganica?: string
  concentracion?: string
  b0?: string
  mcf?: string
}

/**
 * kg CH₄ = (concentración mg/L × caudal m³ / 1000) × B₀ × MCF.
 * La división por 1000 pasa mg/L·m³ a kilogramos de DQO o DBO.
 */
export function kilogramosMetano(entrada: {
  caudalM3: string
  concentracionMgL: string
  b0: string
  mcf: string
}) {
  const concentracion = escalar(entrada.concentracionMgL, 12, 'concentración')
  const caudal = escalar(entrada.caudalM3, 8, 'caudal')
  const b0 = escalar(entrada.b0, 12, 'B₀')
  const mcf = escalar(entrada.mcf, 12, 'MCF')
  if (concentracion <= 0n || caudal <= 0n || b0 <= 0n) {
    throw new Exception('La concentración, el caudal y B₀ deben ser mayores que cero', {
      status: 422,
      code: 'E_VALIDATION',
    })
  }
  if (mcf <= 0n) {
    throw new Exception('El MCF en cero no produce metano; no hay emisión que calcular', {
      status: 422,
      code: 'E_VALIDATION',
    })
  }
  // Escalas: concentración 12 + caudal 8 + B₀ 12 + MCF 12 = 44, y / 1000 por los mg→kg.
  const numerador = concentracion * caudal * b0 * mcf
  const denominador = 10n ** 44n * 1000n
  const enOchoDecimales = (numerador * 10n ** 8n + denominador / 2n) / denominador
  if (enOchoDecimales <= 0n) {
    throw new Exception('El metano calculado es menor que la precisión admitida', {
      status: 422,
      code: 'E_VALIDATION',
    })
  }
  return formatear(enOchoDecimales, 8)
}

export function exigirParametrosAguaResidual(
  parametros: ParametrosAguaResidual | null | undefined,
  magnitudUnidad: string
) {
  if (normalizarMagnitud(magnitudUnidad) !== 'volumen') {
    throw new Exception('El caudal de aguas residuales se registra en una unidad de volumen (m³ o L)', {
      status: 422,
      code: 'E_VALIDATION',
    })
  }
  const carga = parametros?.cargaOrganica
  if (carga !== 'DQO' && carga !== 'DBO') {
    throw new Exception('Indica si la carga orgánica es DQO o DBO', {
      status: 422,
      code: 'E_VALIDATION',
    })
  }
  const concentracion = parametros?.concentracion?.trim() ?? ''
  const b0 = parametros?.b0?.trim() ?? ''
  const mcf = parametros?.mcf?.trim() ?? ''
  if (!DECIMAL.test(concentracion) || !/[1-9]/.test(concentracion)) {
    throw new Exception('La concentración de DQO o DBO debe ser un decimal mayor que cero, en mg/L', {
      status: 422,
      code: 'E_VALIDATION',
    })
  }
  if (!DECIMAL.test(b0) || !/[1-9]/.test(b0)) {
    throw new Exception('B₀ debe ser un decimal mayor que cero (kg de CH₄ por kg de carga)', {
      status: 422,
      code: 'E_VALIDATION',
    })
  }
  if (!FRACCION.test(mcf) || !/[1-9]/.test(mcf)) {
    throw new Exception('El MCF debe ser una fracción mayor que 0 y hasta 1', {
      status: 422,
      code: 'E_VALIDATION',
    })
  }
}

function escalar(valor: string, escala: number, nombre: string) {
  const texto = valor.trim()
  if (!DECIMAL.test(texto)) {
    throw new Exception(`${nombre} debe ser un decimal positivo válido`, {
      status: 422,
      code: 'E_VALIDATION',
    })
  }
  const [entero, fraccion = ''] = texto.split('.')
  if (fraccion.length > escala || entero.length > 16) {
    throw new Exception(`${nombre} excede la precisión admitida`, {
      status: 422,
      code: 'E_VALIDATION',
    })
  }
  return BigInt(`${entero}${fraccion.padEnd(escala, '0')}`)
}

function formatear(valor: bigint, escala: number) {
  const digitos = valor.toString().padStart(escala + 1, '0')
  const entero = digitos.slice(0, -escala).replace(/^0+(?=\d)/, '')
  const fraccion = digitos.slice(-escala).replace(/0+$/, '')
  return fraccion ? `${entero}.${fraccion}` : entero
}

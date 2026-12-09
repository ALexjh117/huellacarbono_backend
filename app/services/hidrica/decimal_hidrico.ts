import { Exception } from '@adonisjs/core/exceptions'

const ESCALA = 8

export function aEnteroHidrico(valor: string, escala = ESCALA): bigint {
  const normalizado = valor.trim()
  const coincidencia = /^(-?)(0|[1-9]\d*)(?:\.(\d+))?$/.exec(normalizado)
  if (!coincidencia) {
    throw new Exception('El valor debe ser un decimal válido', {
      status: 422,
      code: 'E_VALIDATION',
    })
  }
  const [, signo, entero, fraccionCruda = ''] = coincidencia
  // Postgres DECIMAL puede devolver más decimales de los que usamos en cálculo.
  let fraccion = fraccionCruda.replace(/0+$/, '')
  if (fraccion.length > escala) {
    const recorte = fraccion.slice(0, escala)
    const siguiente = Number(fraccion[escala] ?? '0')
    fraccion = recorte
    let n = BigInt(`${entero}${fraccion.padEnd(escala, '0')}`)
    if (siguiente >= 5) n += 1n
    return signo === '-' ? -n : n
  }
  const padded = `${entero}${fraccion.padEnd(escala, '0')}`
  const n = BigInt(padded)
  return signo === '-' ? -n : n
}

export function deEnteroHidrico(valor: bigint, escala = ESCALA): string {
  const negativo = valor < 0n
  const absoluto = negativo ? -valor : valor
  const texto = absoluto.toString().padStart(escala + 1, '0')
  const entero = texto.slice(0, -escala) || '0'
  const fraccion = texto.slice(-escala).replace(/0+$/, '')
  const resultado = fraccion.length ? `${entero}.${fraccion}` : entero
  return negativo ? `-${resultado}` : resultado
}

export function sumarHidrico(a: string, b: string, escala = ESCALA) {
  return deEnteroHidrico(aEnteroHidrico(a, escala) + aEnteroHidrico(b, escala), escala)
}

export function restarHidrico(a: string, b: string, escala = ESCALA) {
  return deEnteroHidrico(aEnteroHidrico(a, escala) - aEnteroHidrico(b, escala), escala)
}

export function multiplicarHidrico(a: string, b: string, escala = ESCALA) {
  const producto = aEnteroHidrico(a, escala) * aEnteroHidrico(b, escala)
  const divisor = 10n ** BigInt(escala)
  const redondeado = (producto + divisor / 2n) / divisor
  return deEnteroHidrico(redondeado, escala)
}

export function dividirHidrico(a: string, b: string, escala = ESCALA) {
  const denominador = aEnteroHidrico(b, escala)
  if (denominador === 0n) {
    throw new Exception('No se puede dividir entre cero', {
      status: 422,
      code: 'E_VALIDATION',
    })
  }
  const numerador = aEnteroHidrico(a, escala) * 10n ** BigInt(escala)
  const redondeado = (numerador + denominador / 2n) / denominador
  return deEnteroHidrico(redondeado, escala)
}

export function maxHidrico(a: string, b: string, escala = ESCALA) {
  return aEnteroHidrico(a, escala) >= aEnteroHidrico(b, escala) ? a : b
}

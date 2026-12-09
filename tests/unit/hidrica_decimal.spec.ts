import { test } from '@japa/runner'
import {
  dividirHidrico,
  multiplicarHidrico,
  restarHidrico,
  sumarHidrico,
} from '#services/hidrica/decimal_hidrico'

test.group('Decimal hídrico', () => {
  test('suma y resta con precisión', ({ assert }) => {
    assert.equal(sumarHidrico('7200', '3300'), '10500')
    assert.equal(restarHidrico('4000', '700'), '3300')
  })

  test('volumen verde 10 × ET × área', ({ assert }) => {
    // 10 × 180 × 4 = 7200
    const cwu = multiplicarHidrico('10', '180')
    assert.equal(multiplicarHidrico(cwu, '4'), '7200')
  })

  test('huella gris L / (Cmax - Cnat)', ({ assert }) => {
    // 15 mg/L - 1 mg/L = 14 mg/L = 0.014 kg/m³; 10 / 0.014 ≈ 714.28571429
    const delta = restarHidrico('0.015', '0.001')
    assert.equal(delta, '0.014')
    const huella = dividirHidrico('10', delta)
    assert.equal(huella.slice(0, 6), '714.28')
  })

  test('producto cantidad × factor a litros', ({ assert }) => {
    assert.equal(multiplicarHidrico('10', '2497'), '24970')
  })
})

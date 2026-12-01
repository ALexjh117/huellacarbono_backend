import { test } from '@japa/runner'
import { kilogramosMetano } from '#services/emissions/aguas_residuales'

test.group('metano de aguas residuales (ejemplo de la guía)', () => {
  test('la PTAR papelera da 3000 kg de CH₄', ({ assert }) => {
    assert.equal(
      kilogramosMetano({
        caudalM3: '10000',
        concentracionMgL: '1500',
        b0: '0.25',
        mcf: '0.8',
      }),
      '3000'
    )
  })

  test('un caudal en litros ya pasado a m³ usa la misma fórmula', ({ assert }) => {
    assert.equal(
      kilogramosMetano({
        caudalM3: '10',
        concentracionMgL: '1500',
        b0: '0.25',
        mcf: '0.5',
      }),
      '1.875'
    )
  })

  test('rechaza un MCF en cero', async ({ assert }) => {
    await assert.rejects(
      () =>
        kilogramosMetano({
          caudalM3: '10000',
          concentracionMgL: '1500',
          b0: '0.25',
          mcf: '0',
        }),
      /MCF en cero/
    )
  })
})

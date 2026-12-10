import { test } from '@japa/runner'
import {
  dividirHidrico,
  maxHidrico,
  multiplicarHidrico,
  restarHidrico,
  sumarHidrico,
} from '#services/hidrica/decimal_hidrico'
import CalculoHuellaVerdeService from '#services/hidrica/calculo_huella_verde_service'
import ConversionHidricaService from '#services/hidrica/conversion_hidrica_service'
import UnidadMedida from '#models/unidad_medida'
import testUtils from '@adonisjs/core/services/test_utils'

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

  test('contaminante crítico usa el máximo', ({ assert }) => {
    assert.equal(maxHidrico('100', '250'), '250')
    assert.equal(maxHidrico('714.28', '500'), '714.28')
  })
})

test.group('Conversiones y contrato verde', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  test('conversión mg/L ↔ kg/m³', async ({ assert }) => {
    const conversion = new ConversionHidricaService()
    const stamp = String(Date.now()).slice(-6)
    const mgL = await UnidadMedida.create({
      codigo: `UM-MGL-U-${stamp}`,
      nombre: 'mg/L unit',
      simbolo: 'mg/L',
      magnitud: 'Concentración',
      factorBase: '0.001',
      estado: true,
    })
    const kgM3 = await UnidadMedida.create({
      codigo: `UM-KGM3-U-${stamp}`,
      nombre: 'kg/m3 unit',
      simbolo: 'kg/m³',
      magnitud: 'Concentración',
      factorBase: '1',
      estado: true,
    })
    assert.equal(await conversion.convertirConcentracion('15', mgL.id, kgM3.id), '0.015')
    assert.equal(await conversion.convertirConcentracion('0.015', kgM3.id, mgL.id), '15')
  })


  test('Kc × ET0 no inventa volumen; queda pendiente', async ({ assert }) => {
    const stamp = String(Date.now()).slice(-6)
    const ha = await UnidadMedida.create({
      codigo: `UM-HA-V-${stamp}`,
      nombre: 'ha verde',
      simbolo: 'ha',
      magnitud: 'Área',
      factorBase: '10000',
      estado: true,
    })

    const resultado = await new CalculoHuellaVerdeService().calcular({
      etVerde: null,
      et0: '5',
      coeficienteCultivo: '1.2',
      areaCultivada: '4',
      unidadAreaId: ha.id,
      cultivo: 'Cafe',
      rendimiento: '2',
      unidadRendimientoId: null,
      precipitacionEfectiva: null,
      fechaInicioCiclo: null,
      fechaFinCiclo: null,
      observacion: null,
      datoHidricoId: 1,
    } as any)

    assert.isTrue(resultado.pendiente)
    assert.equal(resultado.variables.etcInformativa, '6')
    assert.isNull(resultado.variables.etVerde)
  })

  test('con ET_verde y rendimiento calcula intensidad', async ({ assert }) => {
    const stamp = String(Date.now()).slice(-6)
    const ha = await UnidadMedida.create({
      codigo: `UM-HA-I-${stamp}`,
      nombre: 'ha intensidad',
      simbolo: 'ha',
      magnitud: 'Área',
      factorBase: '10000',
      estado: true,
    })

    const resultado = await new CalculoHuellaVerdeService().calcular({
      etVerde: '180',
      et0: null,
      coeficienteCultivo: null,
      areaCultivada: '4',
      unidadAreaId: ha.id,
      cultivo: 'Cafe',
      rendimiento: '2',
      unidadRendimientoId: null,
      precipitacionEfectiva: null,
      fechaInicioCiclo: null,
      fechaFinCiclo: null,
      observacion: null,
      datoHidricoId: 1,
    } as any)

    assert.isFalse(resultado.pendiente)
    assert.equal(resultado.valorM3, '7200')
    assert.equal(resultado.variables.intensidadM3PorUnidad, '3600')
  })
})

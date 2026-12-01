import { test } from '@japa/runner'
import { leerListaIds, MAXIMO_IDS_POR_LISTA } from '#validators/estadisticas_carbono'
import { toneladasExactas } from '#services/estadisticas_carbono_service'

test.group('Estadísticas de carbono — lectura de filtros', () => {
  test('una lista vacía o ausente no filtra', ({ assert }) => {
    assert.deepEqual(leerListaIds(undefined), [])
    assert.deepEqual(leerListaIds(null), [])
    assert.deepEqual(leerListaIds(''), [])
  })

  test('elimina duplicados y ordena', ({ assert }) => {
    assert.deepEqual(leerListaIds('7,3,7,1'), [1, 3, 7])
  })

  test('descarta valores que no son enteros positivos', ({ assert }) => {
    assert.deepEqual(leerListaIds('0,-2,4,abc,5.5'), [4])
  })

  test('limita el tamaño de la lista', ({ assert }) => {
    const larga = Array.from({ length: 80 }, (_, indice) => indice + 1).join(',')
    assert.lengthOf(leerListaIds(larga), MAXIMO_IDS_POR_LISTA)
  })
})

test.group('Estadísticas de carbono — conversión kg a t CO2e', () => {
  test('divide entre 1000 sin redondear', ({ assert }) => {
    assert.equal(toneladasExactas('2600.00000000'), '2.6')
    assert.equal(toneladasExactas('1500'), '1.5')
    assert.equal(toneladasExactas('45.1'), '0.0451')
    assert.equal(toneladasExactas('7'), '0.007')
  })

  test('conserva los 8 decimales de kg (11 decimales en t)', ({ assert }) => {
    assert.equal(toneladasExactas('0.12345678'), '0.00012345678')
    assert.equal(toneladasExactas('999999999999999.99999999'), '999999999999.99999999999')
  })

  test('el cero se mantiene como cero', ({ assert }) => {
    assert.equal(toneladasExactas('0'), '0')
    assert.equal(toneladasExactas('0.00000000'), '0')
  })
})

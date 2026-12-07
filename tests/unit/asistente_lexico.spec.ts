import { readdirSync, readFileSync } from 'node:fs'
import { FUENTES_ASISTENTE } from '#data/asistente_lexico'
import {
  entidadesComoLista,
  leerCsvLexico,
  normalizarEntidades,
  normalizarTermino,
} from '#services/asistente_lexico_csv'
import { test } from '@japa/runner'

test.group('léxico del asistente: normalización', () => {
  test('quita tildes, mayúsculas y espacios repetidos como el intérprete', ({ assert }) => {
    assert.equal(normalizarTermino('  Televisión   LED '), 'television led')
    assert.equal(normalizarTermino('Año'), 'ano')
  })

  test('las entidades se ordenan, no se repiten y rechazan tipos desconocidos', ({ assert }) => {
    assert.equal(normalizarEntidades(undefined), 'todas')
    assert.equal(normalizarEntidades('todas'), 'todas')
    assert.equal(normalizarEntidades('organizacion|empresa|empresa'), 'empresa|organizacion')
    assert.equal(normalizarEntidades(['proyecto', 'Hogar']), 'hogar|proyecto')
    assert.isNull(normalizarEntidades('hogar|fabrica'))
    assert.isNull(normalizarEntidades('todas|hogar'))
  })

  test('el valor guardado vuelve a lista para la API', ({ assert }) => {
    assert.isNull(entidadesComoLista('todas'))
    assert.deepEqual(entidadesComoLista('empresa|hogar'), ['empresa', 'hogar'])
  })
})

test.group('léxico del asistente: lectura de CSV', () => {
  test('lee filas, ignora comentarios y líneas vacías, y acepta BOM y CRLF', ({ assert }) => {
    const lectura = leerCsvLexico(
      '\uFEFFtermino,fuente,entidades,confianza\r\n# nota\r\n\r\ntele,electricidad,todas,alta\r\n'
    )
    assert.deepEqual(lectura.errores, [])
    assert.deepEqual(lectura.filas, [
      { linea: 4, termino: 'tele', fuente: 'electricidad', entidades: 'todas', confianza: 'alta' },
    ])
  })

  test('un encabezado distinto invalida el archivo', ({ assert }) => {
    const lectura = leerCsvLexico('palabra,fuente\ntele,electricidad')
    assert.lengthOf(lectura.filas, 0)
    assert.equal(lectura.errores[0]?.linea, 1)
  })

  test('informa la línea con columnas de más o de menos sin perder las demás', ({ assert }) => {
    const lectura = leerCsvLexico(
      'termino,fuente,entidades,confianza\ntele,electricidad,todas\nnevera,electricidad,todas,alta'
    )
    assert.lengthOf(lectura.filas, 1)
    assert.equal(lectura.errores[0]?.linea, 2)
  })
})

test.group('léxico del asistente: archivos semilla', () => {
  const carpeta = new URL('../../database/data/asistente_lexico/', import.meta.url)
  const archivos = readdirSync(carpeta).filter((nombre) => nombre.endsWith('.csv'))

  test('hay archivos semilla', ({ assert }) => {
    assert.isAbove(archivos.length, 0)
  })

  test('todas las filas semilla son válidas y apuntan a fuentes conocidas', ({ assert }) => {
    for (const archivo of archivos) {
      const lectura = leerCsvLexico(readFileSync(new URL(archivo, carpeta), 'utf8'))
      assert.deepEqual(lectura.errores, [], archivo)
      assert.isAbove(lectura.filas.length, 0, archivo)
      for (const fila of lectura.filas) {
        const donde = `${archivo} línea ${fila.linea}`
        const termino = normalizarTermino(fila.termino)
        assert.match(termino, /^[a-z0-9][a-z0-9 /-]*$/, donde)
        assert.isTrue(termino.length >= 2 && termino.length <= 80, donde)
        assert.include(FUENTES_ASISTENTE as readonly string[], fila.fuente, donde)
        assert.isNotNull(normalizarEntidades(fila.entidades), donde)
        assert.include(['alta', 'media'], fila.confianza, donde)
      }
    }
  })
})

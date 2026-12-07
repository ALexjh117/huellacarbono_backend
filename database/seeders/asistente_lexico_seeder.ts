import { readdirSync, readFileSync } from 'node:fs'
import AsistenteLexicoService from '#services/asistente_lexico_service'
import { BaseSeeder } from '@adonisjs/lucid/seeders'

/**
 * Léxico inicial del asistente de caracterización (database/data/asistente_lexico/*.csv).
 *
 * Solo agrega los términos que faltan: no modifica, reactiva ni borra los que
 * ya existen, así que puede ejecutarse varias veces. Las filas inválidas se
 * informan y no detienen el resto.
 *
 *   node ace db:seed --files database/seeders/asistente_lexico_seeder.ts
 */
export default class AsistenteLexicoSeeder extends BaseSeeder {
  async run() {
    const carpeta = new URL('../data/asistente_lexico/', import.meta.url)
    const archivos = readdirSync(carpeta)
      .filter((nombre) => nombre.endsWith('.csv'))
      .sort()
    const servicio = new AsistenteLexicoService()

    for (const archivo of archivos) {
      const csv = readFileSync(new URL(archivo, carpeta), 'utf8')
      const reporte = await servicio.importar(null, { csv, archivo, aplicar: true }, 'SEMILLA')
      console.log(
        `${archivo}: ${reporte.insertados} nuevos, ${reporte.duplicados} ya existían, ${reporte.rechazados} rechazados`
      )
      for (const fila of reporte.filas.filter((item) => item.accion === 'RECHAZADO')) {
        console.log(`  línea ${fila.linea} (${fila.termino || '—'}): ${fila.mensaje}`)
      }
    }
  }
}

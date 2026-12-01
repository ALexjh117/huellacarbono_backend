import { readFileSync } from 'node:fs'
import CentroFormacion from '#models/centro_formacion'
import Regional from '#models/regional'
import { BaseSeeder } from '@adonisjs/lucid/seeders'

type CentroSeed = { codigo: string; nombre: string }
type RegionalSeed = { codigo: string; nombre: string; centros: CentroSeed[] }

/**
 * Regionales y centros de formación del SENA.
 * El código del centro es el del directorio oficial y queda ligado a su regional.
 *
 *   node ace db:seed --files database/seeders/centros_sena_seeder.ts
 */
export default class CentrosSenaSeeder extends BaseSeeder {
  async run() {
    const ruta = new URL('../data/centros_sena.json', import.meta.url)
    const regionales = JSON.parse(readFileSync(ruta, 'utf8')) as RegionalSeed[]
    let regionalesNuevas = 0
    let centrosNuevos = 0

    for (const fila of regionales) {
      const regionalExistente = await Regional.findBy('codigo', fila.codigo)
      const regional = await Regional.updateOrCreate(
        { codigo: fila.codigo },
        { nombre: fila.nombre, estado: true }
      )
      if (!regionalExistente) regionalesNuevas += 1

      for (const centro of fila.centros) {
        const centroExistente = await CentroFormacion.findBy('codigo', centro.codigo)
        await CentroFormacion.updateOrCreate(
          { codigo: centro.codigo },
          { nombre: centro.nombre, regionalId: regional.id, estado: true }
        )
        if (!centroExistente) centrosNuevos += 1
      }
    }

    const totalCentros = regionales.reduce((suma, regional) => suma + regional.centros.length, 0)
    console.log(`Regionales: ${regionales.length} (${regionalesNuevas} nuevas)`)
    console.log(`Centros de formación: ${totalCentros} (${centrosNuevos} nuevos)`)
  }
}

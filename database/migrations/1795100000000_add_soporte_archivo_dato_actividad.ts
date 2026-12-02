import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Archivo de soporte (factura PDF, bitácora, etc.) asociado al papel de carbono.
 * `fuente_dato` sigue siendo el nombre textual; estas columnas guardan el binario.
 */
export default class extends BaseSchema {
  async up() {
    await this.schema.raw(`
      ALTER TABLE dato_actividad_carbono
        ADD COLUMN IF NOT EXISTS soporte_nombre VARCHAR(255),
        ADD COLUMN IF NOT EXISTS soporte_ruta VARCHAR(500),
        ADD COLUMN IF NOT EXISTS soporte_mime VARCHAR(120),
        ADD COLUMN IF NOT EXISTS soporte_tamano INTEGER
    `)
  }

  async down() {
    await this.schema.raw(`
      ALTER TABLE dato_actividad_carbono
        DROP COLUMN IF EXISTS soporte_nombre,
        DROP COLUMN IF EXISTS soporte_ruta,
        DROP COLUMN IF EXISTS soporte_mime,
        DROP COLUMN IF EXISTS soporte_tamano
    `)
  }
}

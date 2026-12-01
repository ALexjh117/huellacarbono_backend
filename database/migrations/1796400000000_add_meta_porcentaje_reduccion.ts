import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    await this.schema.raw(`
      ALTER TABLE accion_reduccion
        ADD COLUMN IF NOT EXISTS meta_porcentaje DECIMAL(5, 2)
    `)
    await this.schema.raw(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'accion_reduccion_meta_porcentaje_check'
        ) THEN
          ALTER TABLE accion_reduccion
            ADD CONSTRAINT accion_reduccion_meta_porcentaje_check
            CHECK (meta_porcentaje IS NULL OR (meta_porcentaje > 0 AND meta_porcentaje <= 100));
        END IF;
      END $$
    `)
  }

  async down() {
    await this.schema.raw(`
      ALTER TABLE accion_reduccion
        DROP CONSTRAINT IF EXISTS accion_reduccion_meta_porcentaje_check
    `)
    await this.schema.raw(`
      ALTER TABLE accion_reduccion
        DROP COLUMN IF EXISTS meta_porcentaje
    `)
  }
}

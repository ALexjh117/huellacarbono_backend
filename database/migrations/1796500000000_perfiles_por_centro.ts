import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Cada centro tiene sus propios perfiles. El administrador del centro
 * puede crearlos y asignarles los permisos de trabajo, no los de la plataforma.
 */
const PERMISOS_CENTRO = [
  'usuario.ver',
  'usuario.crear',
  'usuario.editar',
  'rol.ver',
  'rol.crear',
  'rol.editar',
]

export default class extends BaseSchema {
  async up() {
    this.schema.raw('ALTER TABLE rol DROP CONSTRAINT IF EXISTS rol_nombre_key')

    this.schema.raw(`
      ALTER TABLE rol
        ADD COLUMN IF NOT EXISTS id_centro BIGINT,
        DROP CONSTRAINT IF EXISTS rol_id_centro_foreign
    `)

    this.schema.raw(`
      ALTER TABLE rol
        ADD CONSTRAINT rol_id_centro_foreign
          FOREIGN KEY (id_centro) REFERENCES centro_formacion (id_centro)
          ON UPDATE CASCADE ON DELETE RESTRICT
    `)

    this.schema.raw(
      'CREATE UNIQUE INDEX IF NOT EXISTS rol_nombre_global_unico ON rol (nombre) WHERE id_centro IS NULL'
    )
    this.schema.raw(
      'CREATE UNIQUE INDEX IF NOT EXISTS rol_nombre_centro_unico ON rol (id_centro, nombre)'
    )
    this.schema.raw('CREATE INDEX IF NOT EXISTS idx_rol_centro ON rol (id_centro)')

    this.schema.raw(`
      INSERT INTO rol (nombre, descripcion, estado)
      SELECT 'ADMIN_CENTRO', 'Administra los usuarios y perfiles de un centro de formación', TRUE
      WHERE NOT EXISTS (SELECT 1 FROM rol WHERE nombre = 'ADMIN_CENTRO')
    `)

    const codigos = PERMISOS_CENTRO.map((codigo) => `'${codigo}'`).join(', ')
    this.schema.raw(`
      INSERT INTO rol_permiso (id_rol, id_permiso)
      SELECT r.id_rol, p.id_permiso
      FROM rol r
      JOIN permiso p ON p.codigo IN (${codigos})
      WHERE r.nombre = 'ADMIN_CENTRO'
      ON CONFLICT (id_rol, id_permiso) DO NOTHING
    `)
  }

  async down() {
    const codigos = ['rol.ver', 'rol.crear', 'rol.editar'].map((codigo) => `'${codigo}'`).join(', ')

    this.schema.raw(`
      DELETE FROM rol_permiso
      USING permiso p, rol r
      WHERE rol_permiso.id_permiso = p.id_permiso
        AND rol_permiso.id_rol = r.id_rol
        AND r.nombre = 'ADMIN_CENTRO'
        AND p.codigo IN (${codigos})
    `)

    this.schema.raw('DROP INDEX IF EXISTS idx_rol_centro')
    this.schema.raw('DROP INDEX IF EXISTS rol_nombre_centro_unico')
    this.schema.raw('DROP INDEX IF EXISTS rol_nombre_global_unico')
    this.schema.raw('ALTER TABLE rol DROP CONSTRAINT IF EXISTS rol_id_centro_foreign')
    this.schema.raw('ALTER TABLE rol DROP COLUMN IF EXISTS id_centro')
    this.schema.raw(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'rol_nombre_key'
        ) THEN
          ALTER TABLE rol ADD CONSTRAINT rol_nombre_key UNIQUE (nombre);
        END IF;
      END $$
    `)
  }
}

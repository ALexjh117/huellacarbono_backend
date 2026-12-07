import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Permisos para administrar el léxico del asistente. La lectura que usa la
 * guía (`GET asistente/lexico`) reutiliza `calculo_carbono.ver`, por lo que no
 * necesita un permiso nuevo. Solo se tocan estos códigos y el rol ADMINISTRADOR.
 */
const CODIGOS = ['asistente_lexico.ver', 'asistente_lexico.crear', 'asistente_lexico.editar']

export default class extends BaseSchema {
  async up() {
    await this.schema.raw(`
      INSERT INTO permiso (codigo, nombre) VALUES
        ('asistente_lexico.ver', 'Ver léxico del asistente'),
        ('asistente_lexico.crear', 'Crear e importar términos del asistente'),
        ('asistente_lexico.editar', 'Actualizar términos del asistente')
      ON CONFLICT (codigo) DO NOTHING
    `)

    await this.schema.raw(`
      INSERT INTO rol_permiso (id_rol, id_permiso)
      SELECT r.id_rol, p.id_permiso
      FROM rol r
      JOIN permiso p ON p.codigo IN (
        'asistente_lexico.ver', 'asistente_lexico.crear', 'asistente_lexico.editar'
      )
      WHERE r.nombre = 'ADMINISTRADOR'
      ON CONFLICT (id_rol, id_permiso) DO NOTHING
    `)
  }

  async down() {
    const list = CODIGOS.map((codigo) => `'${codigo}'`).join(', ')

    await this.schema.raw(`
      DELETE FROM rol_permiso
      USING permiso p
      WHERE rol_permiso.id_permiso = p.id_permiso
        AND p.codigo IN (${list})
    `)

    await this.schema.raw(`
      DELETE FROM permiso
      WHERE codigo IN (${list})
    `)
  }
}

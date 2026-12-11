import { PERMISSIONS, SYSTEM_ROLE_SEEDS } from '#data/permission_catalog'
import Organizacion from '#models/organizacion'
import Permiso from '#models/permiso'
import Rol from '#models/rol'
import Usuario from '#models/usuario'
import { BaseSeeder } from '@adonisjs/lucid/seeders'

/**
 * Operador ambiental (NO es ADMINISTRADOR): el admin general no puede abrir
 * /calculos en el frontend. Este usuario sí ve Carbono e Hídrica.
 *
 * Corre: node ace db:seed --files=database/seeders/usuario_prueba_hidrica_seeder.ts
 */
const EMAIL = 'operador.hidrica@huellacarbono.local'
const PASSWORD = 'Hidrica2026'

const CODIGOS = [
  'organizacion.ver',
  'sede.ver',
  'proceso.ver',
  'proceso.crear',
  'actividad.ver',
  'actividad.crear',
  'periodo.ver',
  'periodo.crear',
  'unidad_medida.ver',
  'tipo_agua.ver',
  'componente_hidrico.ver',
  'parametro_hidrico.ver',
  'metodologia.ver',
  'dato_hidrico.ver',
  'dato_hidrico.crear',
  'dato_hidrico.editar',
  'producto_hidrico.ver',
  'producto_hidrico.crear',
  'producto_hidrico.editar',
  'factor_hidrico_producto.ver',
  'factor_hidrico_producto.crear',
  'factor_hidrico_producto.editar',
  'calculo_hidrico.ver',
  'calculo_hidrico.crear',
  'meta_hidrica.ver',
  'meta_hidrica.crear',
  'meta_hidrica.editar',
  'calculo_carbono.ver',
  'calculo_carbono.crear',
  'dato_actividad.ver',
  'dato_actividad.crear',
  'dato_actividad_carbono.ver',
  'dato_actividad_carbono.crear',
] as const

export default class UsuarioPruebaHidricaSeeder extends BaseSeeder {
  async run() {
    for (const role of SYSTEM_ROLE_SEEDS) {
      await Rol.updateOrCreate(
        { nombre: role.nombre },
        { descripcion: role.descripcion, estado: true }
      )
    }

    for (const permission of PERMISSIONS) {
      await Permiso.updateOrCreate({ codigo: permission.code }, { nombre: permission.name })
    }

    const rol = await Rol.findByOrFail('nombre', 'RESPONSABLE_AMBIENTAL')
    const permisos = await Permiso.query().whereIn('codigo', [...CODIGOS])
    await rol.load('permisos')
    const asignados = new Set(rol.permisos.map((p) => p.codigo))
    const faltantes = permisos.filter((p) => !asignados.has(p.codigo))
    if (faltantes.length) {
      await rol.related('permisos').attach(faltantes.map((p) => p.id))
    }

    let usuario = await Usuario.findBy('email', EMAIL)
    if (!usuario) {
      usuario = await Usuario.create({
        nombres: 'Operador',
        apellidos: 'Hidrica',
        email: EMAIL,
        password: PASSWORD,
        estado: true,
      })
    } else {
      usuario.password = PASSWORD
      usuario.estado = true
      await usuario.save()
    }

    await usuario.load('roles')
    const idsRol = usuario.roles.map((r) => r.id)
    if (!idsRol.includes(rol.id)) {
      await usuario.related('roles').attach([rol.id])
    }
    // Quitar ADMINISTRADOR si lo tenía: ese rol bloquea /calculos en el frontend.
    const admin = await Rol.findBy('nombre', 'ADMINISTRADOR')
    if (admin && idsRol.includes(admin.id)) {
      await usuario.related('roles').detach([admin.id])
    }

    // Alcance de organización: dueño o sede asignada.
    let organizacion = await Organizacion.query().where('estado', true).orderBy('id', 'asc').first()
    if (!organizacion) {
      throw new Error(
        'No hay organizaciones. Corre el seeder de territorio o crea una organización antes.'
      )
    }
    organizacion.usuarioId = usuario.id
    await organizacion.save()

    console.log(`Usuario listo (operador, ve hídrica): ${EMAIL} / ${PASSWORD}`)
    console.log(`Organización asignada: ${organizacion.nombre} (#${organizacion.id})`)
  }
}

import { test } from '@japa/runner'
import { PERMISSIONS, SYSTEM_ROLE_SEEDS } from '#data/permission_catalog'
import Permiso from '#models/permiso'
import Rol from '#models/rol'
import Usuario from '#models/usuario'
import testUtils from '@adonisjs/core/services/test_utils'
import type { ApiClient } from '@japa/api-client'

const PASSWORD = 'Clave1234'

async function tokenAdmin(client: ApiClient, email: string) {
  const roles = new Map<string, Rol>()
  for (const seed of SYSTEM_ROLE_SEEDS) {
    const existing = await Rol.findBy('nombre', seed.nombre)
    roles.set(seed.nombre, existing ?? (await Rol.create({ ...seed, estado: true })))
  }
  for (const permission of PERMISSIONS) {
    const existing = await Permiso.findBy('codigo', permission.code)
    if (!existing) await Permiso.create({ codigo: permission.code, nombre: permission.name })
  }
  const rol = roles.get('ADMINISTRADOR')!
  const codigos = PERMISSIONS.filter((permission) =>
    (permission.roles as readonly string[]).includes('ADMINISTRADOR')
  ).map((permission) => permission.code)
  const permisos = await Permiso.query().whereIn('codigo', codigos)
  await rol.load('permisos')
  const asignados = new Set(rol.permisos.map((permiso) => permiso.codigo))
  const faltantes = permisos.filter((permiso) => !asignados.has(permiso.codigo))
  if (faltantes.length) await rol.related('permisos').attach(faltantes.map((permiso) => permiso.id))

  const user = await Usuario.create({
    nombres: 'Prueba',
    apellidos: 'Cadena',
    email,
    password: PASSWORD,
    estado: true,
  })
  await user.related('roles').attach([rol.id])
  const response = await client.post('/api/v1/auth/login').json({ email, password: PASSWORD })
  response.assertStatus(200)
  return (response.body() as { data: { token: string } }).data.token
}

function datos<T>(response: { body: () => unknown }) {
  return (response.body() as { data: T }).data
}

test.group('Cadena de emisión', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  test('el administrador crea actividad, subcategoría y fuente bajo un alcance', async ({
    client,
    assert,
  }) => {
    const token = await tokenAdmin(client, `cadena-${Date.now()}@huella.test`)
    const marca = Date.now().toString().slice(-6)

    const alcance = await client.post('/api/v1/alcances-emision').bearerToken(token).json({
      codigo: `Z${marca}`,
      nombre: `Alcance prueba ${marca}`,
    })
    alcance.assertStatus(200)
    const alcanceId = datos<{ id: number }>(alcance).id

    const actividad = await client.post('/api/v1/actividades-emision').bearerToken(token).json({
      alcanceId,
      codigo: `ZA${marca.slice(-4)}`,
      nombre: `Actividad prueba ${marca}`,
    })
    actividad.assertStatus(200)
    const actividadId = datos<{ id: number; alcanceCodigo: string }>(actividad).id
    assert.equal(datos<{ alcanceCodigo: string }>(actividad).alcanceCodigo, `Z${marca}`)

    const subcategoria = await client
      .post('/api/v1/subcategorias-emision')
      .bearerToken(token)
      .json({
        actividadEmisionId: actividadId,
        codigo: `SUB${marca.slice(-4)}`,
        nombre: `Subcategoría ${marca}`,
      })
    subcategoria.assertStatus(200)
    const subcategoriaId = datos<{ id: number }>(subcategoria).id

    const fuente = await client.post('/api/v1/fuentes-emision').bearerToken(token).json({
      actividadEmisionId: actividadId,
      subcategoriaEmisionId: subcategoriaId,
      codigo: `ZF${marca.slice(-4)}`,
      nombre: `Fuente prueba ${marca}`,
    })
    fuente.assertStatus(200)
    const creada = datos<{
      id: number
      codigo: string
      actividadId: number
      subcategoriaId: number
      active: boolean
    }>(fuente)
    assert.equal(creada.actividadId, actividadId)
    assert.equal(creada.subcategoriaId, subcategoriaId)
    assert.isTrue(creada.active)

    const listado = await client
      .get('/api/v1/fuentes-emision?includeInactive=true')
      .bearerToken(token)
    listado.assertStatus(200)
    const filas = datos<{ codigo: string }[]>(listado)
    assert.isTrue(filas.some((fila) => fila.codigo === creada.codigo))

    const apagada = await client
      .patch(`/api/v1/fuentes-emision/${creada.id}`)
      .bearerToken(token)
      .json({ active: false })
    apagada.assertStatus(200)
    assert.isFalse(datos<{ active: boolean }>(apagada).active)

    const repetida = await client.post('/api/v1/fuentes-emision').bearerToken(token).json({
      actividadEmisionId: actividadId,
      codigo: creada.codigo,
      nombre: 'Otra fuente',
    })
    repetida.assertStatus(409)
  })
})

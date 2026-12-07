import { test } from '@japa/runner'
import { PERMISSIONS, SYSTEM_ROLE_SEEDS } from '#data/permission_catalog'
import AsistenteLexico from '#models/asistente_lexico'
import AsistenteTextoNoReconocido from '#models/asistente_texto_no_reconocido'
import Permiso from '#models/permiso'
import Rol from '#models/rol'
import Usuario from '#models/usuario'
import testUtils from '@adonisjs/core/services/test_utils'
import type { ApiClient } from '@japa/api-client'

const PASSWORD = 'Clave1234'
const BASE = '/api/v1/asistente/lexico/no-reconocidos'

type Texto = {
  id: number
  texto: string
  tipoEntidad: string
  veces: number
  estado: string
  terminoId: number | null
}

async function ensureRoles() {
  const roles = new Map<string, Rol>()
  for (const seed of SYSTEM_ROLE_SEEDS) {
    const existing = await Rol.findBy('nombre', seed.nombre)
    roles.set(seed.nombre, existing ?? (await Rol.create({ ...seed, estado: true })))
  }
  for (const permission of PERMISSIONS) {
    await Permiso.updateOrCreate({ codigo: permission.code }, { nombre: permission.name })
  }
  const administrador = roles.get('ADMINISTRADOR')!
  await administrador.load('permisos')
  const asignados = new Set(administrador.permisos.map((permiso) => permiso.codigo))
  const faltantes = await Permiso.query().whereIn(
    'codigo',
    PERMISSIONS.map((permission) => permission.code).filter((codigo) => !asignados.has(codigo))
  )
  if (faltantes.length > 0) {
    await administrador.related('permisos').attach(faltantes.map((permiso) => permiso.id))
  }
  return roles
}

async function token(client: ApiClient, email: string, rol: string) {
  const roles = await ensureRoles()
  const user = await Usuario.create({
    nombres: 'Prueba',
    apellidos: 'Usuario',
    email,
    password: PASSWORD,
    estado: true,
  })
  await user.related('roles').attach([roles.get(rol)!.id])
  const response = await client.post('/api/v1/auth/login').json({ email, password: PASSWORD })
  response.assertStatus(200)
  return (response.body() as { data: { token: string } }).data.token
}

function data<T>(response: { body(): unknown }) {
  return (response.body() as { data: T }).data
}

async function esperar(
  solicitud: PromiseLike<{ assertStatus(codigo: number): unknown }>,
  codigo: number
) {
  const respuesta = await solicitud
  respuesta.assertStatus(codigo)
}

test.group('Textos que la guía no reconoce', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  test('exige sesión y permiso de administración para verlos', async ({ client }) => {
    await esperar(client.post(BASE).json({ texto: 'zzprueba', tipoEntidad: 'hogar' }), 401)
    const consulta = await token(client, 'consulta.nr@huellacarbono.test', 'USUARIO_CONSULTA')
    await esperar(client.get(BASE).bearerToken(consulta), 403)
    await esperar(
      client.post(BASE).bearerToken(consulta).json({ texto: 'zzprueba', tipoEntidad: 'hogar' }),
      403
    )
  })

  test('registra el texto normalizado y cuenta las repeticiones', async ({ client, assert }) => {
    const admin = await token(client, 'admin.nr@huellacarbono.test', 'ADMINISTRADOR')

    await esperar(
      client
        .post(BASE)
        .bearerToken(admin)
        .json({ texto: '  ZZ Televisión   Grande ', tipoEntidad: 'hogar' }),
      204
    )
    await esperar(
      client
        .post(BASE)
        .bearerToken(admin)
        .json({ texto: 'zz television grande', tipoEntidad: 'hogar' }),
      204
    )
    await esperar(
      client
        .post(BASE)
        .bearerToken(admin)
        .json({ texto: 'zz television grande', tipoEntidad: 'empresa' }),
      204
    )

    const lista = data<Texto[]>(await client.get(`${BASE}?perPage=100`).bearerToken(admin))
    const hogar = lista.find(
      (item) => item.texto === 'zz television grande' && item.tipoEntidad === 'hogar'
    )
    assert.equal(hogar?.veces, 2)
    assert.equal(hogar?.estado, 'PENDIENTE')
    const empresa = lista.find(
      (item) => item.tipoEntidad === 'empresa' && item.texto.startsWith('zz ')
    )
    assert.equal(empresa?.veces, 1)
  })

  test('rechaza textos demasiado cortos o con un tipo de entidad desconocido', async ({
    client,
  }) => {
    const admin = await token(client, 'admin.nr2@huellacarbono.test', 'ADMINISTRADOR')
    await esperar(
      client.post(BASE).bearerToken(admin).json({ texto: 'ab', tipoEntidad: 'hogar' }),
      422
    )
    await esperar(
      client.post(BASE).bearerToken(admin).json({ texto: 'zzprueba', tipoEntidad: 'otro' }),
      422
    )
  })

  test('recorta los textos largos a 300 caracteres', async ({ client, assert }) => {
    const admin = await token(client, 'admin.nr3@huellacarbono.test', 'ADMINISTRADOR')
    await esperar(
      client
        .post(BASE)
        .bearerToken(admin)
        .json({ texto: `zz${'a'.repeat(900)}`, tipoEntidad: 'proyecto' }),
      204
    )
    const guardado = await AsistenteTextoNoReconocido.query()
      .where('texto', 'like', 'zzaaa%')
      .firstOrFail()
    assert.lengthOf(guardado.texto, 300)
  })

  test('resolver crea el término en el léxico y deja el texto resuelto', async ({
    client,
    assert,
  }) => {
    const admin = await token(client, 'admin.nr4@huellacarbono.test', 'ADMINISTRADOR')
    await esperar(
      client.post(BASE).bearerToken(admin).json({ texto: 'zz tele grande', tipoEntidad: 'hogar' }),
      204
    )
    const [texto] = data<Texto[]>(await client.get(BASE).bearerToken(admin)).filter((item) =>
      item.texto.startsWith('zz tele')
    )

    const respuesta = await client
      .post(`${BASE}/${texto.id}/resolver`)
      .bearerToken(admin)
      .json({ termino: 'zz tele', fuente: 'electricidad', entidades: ['hogar'] })
    respuesta.assertStatus(200)
    const cuerpo = data<{ texto: Texto; termino: { id: number; termino: string; origen: string } }>(
      respuesta
    )
    assert.equal(cuerpo.texto.estado, 'RESUELTO')
    assert.equal(cuerpo.texto.terminoId, cuerpo.termino.id)
    assert.equal(cuerpo.termino.origen, 'MANUAL')
    assert.isNotNull(await AsistenteLexico.findBy('termino', 'zz tele'))

    // Ya no aparece entre los pendientes y no se puede resolver dos veces.
    const pendientes = data<Texto[]>(await client.get(BASE).bearerToken(admin))
    assert.isUndefined(pendientes.find((item) => item.id === texto.id))
    await esperar(
      client
        .post(`${BASE}/${texto.id}/resolver`)
        .bearerToken(admin)
        .json({ fuente: 'electricidad' }),
      409
    )
  })

  test('resolver rechaza un término repetido y no cambia el estado del texto', async ({
    client,
    assert,
  }) => {
    const admin = await token(client, 'admin.nr5@huellacarbono.test', 'ADMINISTRADOR')
    await AsistenteLexico.create({
      termino: 'zz repetido',
      fuente: 'compras',
      entidades: 'todas',
      confianza: 'alta',
      origen: 'MANUAL',
      estado: true,
    })
    await esperar(
      client.post(BASE).bearerToken(admin).json({ texto: 'zz repetido', tipoEntidad: 'empresa' }),
      204
    )
    const texto = await AsistenteTextoNoReconocido.query()
      .where('texto', 'zz repetido')
      .firstOrFail()

    await esperar(
      client.post(`${BASE}/${texto.id}/resolver`).bearerToken(admin).json({ fuente: 'compras' }),
      409
    )
    await texto.refresh()
    assert.equal(texto.estado, 'PENDIENTE')
  })

  test('descartar saca el texto de la lista de pendientes', async ({ client, assert }) => {
    const admin = await token(client, 'admin.nr6@huellacarbono.test', 'ADMINISTRADOR')
    await esperar(
      client.post(BASE).bearerToken(admin).json({ texto: 'zz asdfgh', tipoEntidad: 'hogar' }),
      204
    )
    const texto = await AsistenteTextoNoReconocido.query().where('texto', 'zz asdfgh').firstOrFail()

    await esperar(client.post(`${BASE}/${texto.id}/descartar`).bearerToken(admin), 200)
    await esperar(client.post(`${BASE}/${texto.id}/descartar`).bearerToken(admin), 409)
    await esperar(client.post(`${BASE}/99999999/descartar`).bearerToken(admin), 404)

    const descartados = data<Texto[]>(
      await client.get(`${BASE}?estado=DESCARTADO`).bearerToken(admin)
    )
    assert.isDefined(descartados.find((item) => item.id === texto.id))
  })
})

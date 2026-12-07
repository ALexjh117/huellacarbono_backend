import { test } from '@japa/runner'
import { PERMISSIONS, SYSTEM_ROLE_SEEDS } from '#data/permission_catalog'
import AsistenteLexico from '#models/asistente_lexico'
import Permiso from '#models/permiso'
import Rol from '#models/rol'
import Usuario from '#models/usuario'
import testUtils from '@adonisjs/core/services/test_utils'
import type { ApiClient } from '@japa/api-client'

const PASSWORD = 'Clave1234'
const BASE = '/api/v1/asistente/lexico'
const CABECERA = 'termino,fuente,entidades,confianza'

type Termino = {
  id: number
  termino: string
  fuente: string
  entidades: string[] | null
  confianza: string
  origen: string
  activo: boolean
}

type Vigente = {
  termino: string
  fuenteId: string
  entidades: string[] | null
  confianza: string
}

type Reporte = {
  aplicada: boolean
  totalFilas: number
  insertados: number
  porInsertar: number
  duplicados: number
  rechazados: number
  filas: { linea: number; accion: string; mensaje: string | null }[]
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

async function createAccount(email: string, roleId: number) {
  const user = await Usuario.create({
    nombres: 'Prueba',
    apellidos: 'Usuario',
    email,
    password: PASSWORD,
    estado: true,
  })
  await user.related('roles').attach([roleId])
  return user
}

async function login(client: ApiClient, email: string) {
  const response = await client.post('/api/v1/auth/login').json({ email, password: PASSWORD })
  response.assertStatus(200)
  return (response.body() as { data: { token: string } }).data.token
}

function data<T>(response: { body(): unknown }) {
  return (response.body() as { data: T }).data
}

/** Espera la solicitud y comprueba su código HTTP. */
async function esperar(
  solicitud: PromiseLike<{ assertStatus(codigo: number): unknown }>,
  codigo: number
) {
  const respuesta = await solicitud
  respuesta.assertStatus(codigo)
}

async function tokenAdministrador(client: ApiClient) {
  const roles = await ensureRoles()
  await createAccount('admin.lexico@huellacarbono.test', roles.get('ADMINISTRADOR')!.id)
  return login(client, 'admin.lexico@huellacarbono.test')
}

const semilla = {
  confianza: 'alta',
  origen: 'MANUAL',
  entidades: 'todas',
} as const

test.group('Léxico del asistente', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  test('exige sesión', async ({ client }) => {
    await esperar(client.get(BASE), 401)
    await esperar(client.post(`${BASE}/importaciones`).json({ csv: CABECERA }), 401)
  })

  test('quien solo consulta no lo administra ni lo lee', async ({ client }) => {
    const roles = await ensureRoles()
    await createAccount('consulta.lexico@huellacarbono.test', roles.get('USUARIO_CONSULTA')!.id)
    const token = await login(client, 'consulta.lexico@huellacarbono.test')

    await esperar(client.get(BASE).bearerToken(token), 403)
    await esperar(client.get(`${BASE}/terminos`).bearerToken(token), 403)
    await esperar(
      client
        .post(`${BASE}/terminos`)
        .bearerToken(token)
        .json({ termino: 'zzprueba', fuente: 'electricidad' }),
      403
    )
    await esperar(
      client.post(`${BASE}/importaciones`).bearerToken(token).json({ csv: CABECERA }),
      403
    )
  })

  test('quien puede calcular lee solo los términos activos en la forma del intérprete', async ({
    client,
    assert,
  }) => {
    const token = await tokenAdministrador(client)
    await AsistenteLexico.createMany([
      {
        ...semilla,
        termino: 'zzactivo',
        fuente: 'electricidad',
        entidades: 'hogar|empresa',
        estado: true,
      },
      { ...semilla, termino: 'zzinactivo', fuente: 'vehiculos', confianza: 'media', estado: false },
    ])

    const respuesta = await client.get(BASE).bearerToken(token)
    respuesta.assertStatus(200)
    const lista = data<Vigente[]>(respuesta)
    assert.deepInclude(lista, {
      termino: 'zzactivo',
      fuenteId: 'electricidad',
      entidades: ['hogar', 'empresa'],
      confianza: 'alta',
    })
    assert.isUndefined(lista.find((item) => item.termino === 'zzinactivo'))
  })

  test('la previsualización informa cada fila y no guarda nada', async ({ client, assert }) => {
    const token = await tokenAdministrador(client)
    const csv = [
      CABECERA,
      'zztele,electricidad,todas,alta',
      'zztele,electricidad,todas,alta',
      'ZZ Televisión,electricidad,hogar|empresa,media',
      'zzraro,planeta,todas,alta',
      'zzmal,electricidad,fabrica,alta',
      'zzconf,electricidad,todas,quizas',
      'solo,dos',
    ].join('\n')

    const respuesta = await client.post(`${BASE}/importaciones`).bearerToken(token).json({ csv })
    respuesta.assertStatus(200)
    const reporte = data<Reporte>(respuesta)
    assert.isFalse(reporte.aplicada)
    assert.equal(reporte.porInsertar, 2)
    assert.equal(reporte.insertados, 0)
    assert.equal(reporte.duplicados, 1)
    assert.equal(reporte.rechazados, 4)
    assert.equal(reporte.totalFilas, 7)
    assert.lengthOf(await AsistenteLexico.query().where('termino', 'like', 'zz%'), 0)
  })

  test('al aplicar guarda las filas válidas con su origen y normaliza el texto', async ({
    client,
    assert,
  }) => {
    const token = await tokenAdministrador(client)
    const csv = [
      CABECERA,
      'ZZ Televisión,electricidad,empresa|hogar,media',
      'zzmala,xx,todas,alta',
    ].join('\n')

    const respuesta = await client
      .post(`${BASE}/importaciones`)
      .bearerToken(token)
      .json({ csv, aplicar: true, archivo: 'prueba.csv' })
    respuesta.assertStatus(200)
    const reporte = data<Reporte>(respuesta)
    assert.isTrue(reporte.aplicada)
    assert.equal(reporte.insertados, 1)
    assert.equal(reporte.rechazados, 1)

    const guardado = await AsistenteLexico.query().where('termino', 'zz television').firstOrFail()
    assert.equal(guardado.entidades, 'empresa|hogar')
    assert.equal(guardado.origen, 'IMPORTACION')
    assert.isNotNull(guardado.usuarioId)

    const repetida = await client
      .post(`${BASE}/importaciones`)
      .bearerToken(token)
      .json({
        csv: [CABECERA, 'zz television,electricidad,hogar|empresa,alta'].join('\n'),
        aplicar: true,
      })
    const segundo = data<Reporte>(repetida)
    assert.equal(segundo.insertados, 0)
    assert.equal(segundo.duplicados, 1)
  })

  test('rechaza un archivo con otro encabezado', async ({ client }) => {
    const token = await tokenAdministrador(client)
    await esperar(
      client
        .post(`${BASE}/importaciones`)
        .bearerToken(token)
        .json({ csv: 'palabra,fuente\nzz,electricidad' }),
      422
    )
  })

  test('crea, edita y desactiva un término', async ({ client, assert }) => {
    const token = await tokenAdministrador(client)

    const creado = await client
      .post(`${BASE}/terminos`)
      .bearerToken(token)
      .json({ termino: 'ZZ Nevera Vieja', fuente: 'refrigerantes', entidades: ['hogar'] })
    creado.assertStatus(200)
    const termino = data<Termino>(creado)
    assert.equal(termino.termino, 'zz nevera vieja')
    assert.deepEqual(termino.entidades, ['hogar'])
    assert.equal(termino.confianza, 'alta')
    assert.equal(termino.origen, 'MANUAL')

    await esperar(
      client
        .post(`${BASE}/terminos`)
        .bearerToken(token)
        .json({ termino: 'zz nevera vieja', fuente: 'refrigerantes', entidades: ['hogar'] }),
      409
    )
    await esperar(
      client
        .post(`${BASE}/terminos`)
        .bearerToken(token)
        .json({ termino: 'zz@raro', fuente: 'refrigerantes' }),
      422
    )
    await esperar(
      client
        .post(`${BASE}/terminos`)
        .bearerToken(token)
        .json({ termino: 'zz otro', fuente: 'no_existe' }),
      422
    )

    const editado = await client
      .patch(`${BASE}/terminos/${termino.id}`)
      .bearerToken(token)
      .json({ confianza: 'media', entidades: null })
    editado.assertStatus(200)
    assert.equal(data<Termino>(editado).confianza, 'media')
    assert.isNull(data<Termino>(editado).entidades)

    await esperar(
      client.patch(`${BASE}/terminos/abc`).bearerToken(token).json({ confianza: 'alta' }),
      404
    )
    await esperar(
      client.patch(`${BASE}/terminos/99999999`).bearerToken(token).json({ confianza: 'alta' }),
      404
    )

    await esperar(client.delete(`${BASE}/terminos/${termino.id}`).bearerToken(token), 200)
    await esperar(client.delete(`${BASE}/terminos/${termino.id}`).bearerToken(token), 409)
    const guardado = await AsistenteLexico.findOrFail(termino.id)
    assert.isFalse(guardado.estado)

    const vigente = data<Vigente[]>(await client.get(BASE).bearerToken(token))
    assert.isUndefined(vigente.find((item) => item.termino === 'zz nevera vieja'))
  })

  test('el listado se filtra por fuente y búsqueda, y oculta inactivos por defecto', async ({
    client,
    assert,
  }) => {
    const token = await tokenAdministrador(client)
    await AsistenteLexico.createMany([
      { ...semilla, termino: 'zzlista uno', fuente: 'residuos', estado: true },
      { ...semilla, termino: 'zzlista dos', fuente: 'residuos', estado: false },
      { ...semilla, termino: 'zzlista tres', fuente: 'compras', estado: true },
    ])

    const filtrado = data<Termino[]>(
      await client.get(`${BASE}/terminos?fuente=residuos&q=ZZLISTA`).bearerToken(token)
    )
    assert.deepEqual(
      filtrado.map((item) => item.termino),
      ['zzlista uno']
    )

    const todos = data<Termino[]>(
      await client.get(`${BASE}/terminos?q=zzlista&includeInactive=true`).bearerToken(token)
    )
    assert.lengthOf(todos, 3)

    await esperar(client.get(`${BASE}/terminos?fuente=planeta`).bearerToken(token), 422)
  })

  test('las opciones indican las fuentes y entidades válidas', async ({ client, assert }) => {
    const token = await tokenAdministrador(client)
    const opciones = data<{ fuentes: string[]; entidades: string[]; confianzas: string[] }>(
      await client.get(`${BASE}/opciones`).bearerToken(token)
    )
    assert.include(opciones.fuentes, 'electricidad')
    assert.deepEqual(opciones.entidades, ['hogar', 'empresa', 'organizacion', 'proyecto'])
    assert.deepEqual(opciones.confianzas, ['alta', 'media'])
  })
})

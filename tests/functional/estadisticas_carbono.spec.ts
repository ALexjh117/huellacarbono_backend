import { test } from '@japa/runner'
import { PERMISSIONS, SYSTEM_ROLE_SEEDS } from '#data/permission_catalog'
import Actividad from '#models/actividad'
import ActividadEmision from '#models/actividad_emision'
import DatoActividadCarbono from '#models/dato_actividad_carbono'
import Departamento from '#models/departamento'
import FactorEmision from '#models/factor_emision'
import FuenteEmision from '#models/fuente_emision'
import Metodologia from '#models/metodologia'
import MetodologiaVersion from '#models/metodologia_version'
import Municipio from '#models/municipio'
import Organizacion from '#models/organizacion'
import PeriodoMedicion from '#models/periodo_medicion'
import Permiso from '#models/permiso'
import Proceso from '#models/proceso'
import Rol from '#models/rol'
import Sede from '#models/sede'
import UnidadMedida from '#models/unidad_medida'
import Usuario from '#models/usuario'
import testUtils from '@adonisjs/core/services/test_utils'
import type { ApiClient } from '@japa/api-client'
import { DateTime } from 'luxon'

const PASSWORD = 'Clave1234'

type Grupo = { kgCo2e: string; tCo2e: string; porcentaje: number; lineas: number }

type Estadisticas = {
  acceso: { tipo: 'TOTAL' | 'PARCIAL'; sedeIds: number[] }
  unidad: { base: string; presentacion: string }
  indicadores: {
    totalKgCo2e: string | null
    totalTCo2e: string | null
    periodosConResultados: number
    periodosSinCalculo: number
    periodosSinResultados: number
    lineasResultado: number
    intensidad: { valor: string; unidad: string } | null
  }
  evolucion: {
    periodoId: number
    estado: string
    calculoId: number | null
    tCo2e: string | null
    kgCo2e: string | null
    alcances: { alcanceId: number; tCo2e: string | null }[]
  }[]
  porAlcance: (Grupo & { alcanceId: number })[]
  porFuente: (Grupo & { fuenteId: number })[]
  porActividadOperativa: (Grupo & { actividadId: number | null; sedeId: number | null })[]
  porCategoriaEmision: (Grupo & { categoriaEmisionId: number | null })[]
  tabla: { kgCo2e: string; sedeId: number | null; calculoId: number }[]
  trazabilidad: {
    periodoId: number
    calculoId: number
    metodologia: string | null
    numeroVersion: string | null
  }[]
}

type Opciones = {
  acceso: { tipo: 'TOTAL' | 'PARCIAL'; sedeIds: number[] }
  sedes: { id: number }[]
  periodos: { id: number; tieneCalculo: boolean }[]
  actividadesOperativas: { id: number; sedeId: number | null }[]
  categoriasEmision: { id: number }[]
  fuentes: { id: number }[]
  alcances: { id: number }[]
}

function data<T>(response: { body: () => unknown }): T {
  return (response.body() as { data: T }).data
}

/** Suma exacta de textos decimales (escala 8) para comparar agregados sin flotantes. */
function sumar(valores: string[]) {
  const escala = 8
  const total = valores.reduce((acc, valor) => {
    const [entero, fraccion = ''] = valor.split('.')
    return acc + BigInt(`${entero}${fraccion.padEnd(escala, '0')}`)
  }, 0n)
  const texto = total.toString().padStart(escala + 1, '0')
  const entero = texto.slice(0, -escala)
  const fraccion = texto.slice(-escala).replace(/0+$/, '')
  return fraccion ? `${entero}.${fraccion}` : entero
}

async function prepararCuenta(client: ApiClient, email: string, rolNombre: string) {
  const roles = new Map<string, Rol>()
  for (const seed of SYSTEM_ROLE_SEEDS) {
    const existing = await Rol.findBy('nombre', seed.nombre)
    roles.set(seed.nombre, existing ?? (await Rol.create({ ...seed, estado: true })))
  }
  for (const permission of PERMISSIONS) {
    const existing = await Permiso.findBy('codigo', permission.code)
    if (!existing) await Permiso.create({ codigo: permission.code, nombre: permission.name })
  }
  const rol = roles.get(rolNombre)!
  const codigos = PERMISSIONS.filter((permission) =>
    (permission.roles as readonly string[]).includes(rolNombre)
  ).map((permission) => permission.code)
  const permisos = codigos.length ? await Permiso.query().whereIn('codigo', codigos) : []
  await rol.load('permisos')
  const asignados = new Set(rol.permisos.map((permiso) => permiso.codigo))
  const faltantes = permisos.filter((permiso) => !asignados.has(permiso.codigo))
  if (faltantes.length) await rol.related('permisos').attach(faltantes.map((permiso) => permiso.id))

  const user = await Usuario.create({
    nombres: 'Prueba',
    apellidos: 'Estadisticas',
    email,
    password: PASSWORD,
    estado: true,
  })
  await user.related('roles').attach([rol.id])
  const response = await client.post('/api/v1/auth/login').json({ email, password: PASSWORD })
  response.assertStatus(200)
  return { token: (response.body() as { data: { token: string } }).data.token, usuario: user }
}

async function habilitarPermisos(rolNombre: string, codigos: string[]) {
  const rol = await Rol.findByOrFail('nombre', rolNombre)
  const permisos = await Permiso.query().whereIn('codigo', codigos)
  await rol.load('permisos')
  const asignados = new Set(rol.permisos.map((permiso) => permiso.codigo))
  const faltantes = permisos.filter((permiso) => !asignados.has(permiso.codigo))
  if (faltantes.length) await rol.related('permisos').attach(faltantes.map((permiso) => permiso.id))
}

async function codigoLibre() {
  const departamentos = await Departamento.all()
  const usados = new Set(departamentos.map((item) => item.codigo))

  for (let indice = 0; indice < 100; indice += 1) {
    const candidato = String(indice).padStart(2, '0')
    if (!usados.has(candidato)) return candidato
  }

  return '99'
}

/**
 * Organización con dos sedes:
 *  - Sede A «Planta»: caldera (gas, 100 m3 × 2 = 200 kg) y camiones (diésel, 600 L × 2,5 = 1500 kg).
 *  - Sede B «Bodega»: cuartos fríos (electricidad, 4000 kWh × 0,20 = 800 kg) y un papel sin factor.
 * Abril tiene datos; mayo no tiene cálculo.
 */
async function escenario(usuarioId: number, sufijo: string) {
  const codigo = await codigoLibre()
  const departamento = await Departamento.create({
    codigo,
    nombre: `Depto estadisticas ${codigo}`,
    estado: true,
  })
  const municipio = await Municipio.create({
    departamentoId: departamento.id,
    codigo: `${codigo}902`,
    nombre: `Municipio estadisticas ${codigo}`,
    estado: true,
  })
  const organizacion = await Organizacion.create({
    municipioId: municipio.id,
    nombre: `Estadisticas ${sufijo} ${codigo}`,
    nit: `8${usuarioId}${sufijo.length}${codigo}`,
    tipo: 'EMPRESA',
    estado: true,
  })
  const sedeA = await Sede.create({
    organizacionId: organizacion.id,
    nombre: 'Planta',
    estado: true,
  })
  const sedeB = await Sede.create({
    organizacionId: organizacion.id,
    nombre: 'Bodega',
    estado: true,
  })
  const produccion = await Proceso.create({ sedeId: sedeA.id, nombre: 'Produccion', estado: true })
  const almacen = await Proceso.create({ sedeId: sedeB.id, nombre: 'Almacen', estado: true })
  const caldera = await Actividad.create({
    procesoId: produccion.id,
    nombre: 'Caldera',
    estado: true,
  })
  const camiones = await Actividad.create({
    procesoId: produccion.id,
    nombre: 'Camiones',
    estado: true,
  })
  const frios = await Actividad.create({
    procesoId: almacen.id,
    nombre: 'Cuartos frios',
    estado: true,
  })

  const unidad = (codigoUnidad: string, nombre: string, simbolo: string, magnitud: string) =>
    UnidadMedida.create({
      codigo: `${codigoUnidad}${codigo}${sufijo}`.slice(0, 20),
      nombre,
      simbolo,
      magnitud,
      factorBase: '1',
      estado: true,
    })
  const unidadGas = await unidad('EM3', 'Metro cubico', 'm3', 'Volumen')
  const unidadKwh = await unidad('EKWH', 'Kilovatio hora', 'kWh', 'Energia')
  const unidadLitro = await unidad('EL', 'Litro', 'L', 'Volumen')
  const unidadSalida = await unidad('ECO2', 'Kilogramo de CO2 equivalente', 'kg CO2e', 'Masa')

  const actividadA1 = await ActividadEmision.query().where('codigo', 'A1').firstOrFail()
  const actividadA2 = await ActividadEmision.query().where('codigo', 'A2').firstOrFail()
  const actividadB1 = await ActividadEmision.query().where('codigo', 'B1').firstOrFail()
  const fuenteGas = await FuenteEmision.query().where('codigo', 'A1-01').firstOrFail()
  const fuenteLuz = await FuenteEmision.query().where('codigo', 'B1-01').firstOrFail()
  const fuenteDiesel = await FuenteEmision.query().where('codigo', 'A2-06').firstOrFail()
  const fuenteSinFactor = await FuenteEmision.query().where('codigo', 'B1-02').firstOrFail()

  const metodologia = await Metodologia.create({
    codigo: `EST${codigo}${sufijo}`.slice(0, 50),
    nombre: 'GHG Protocol estadisticas',
    tipo: 'CARBONO',
    estado: true,
  })
  const version = await MetodologiaVersion.create({
    metodologiaId: metodologia.id,
    numeroVersion: '2026',
    fechaInicioVigencia: DateTime.fromISO('2026-01-01'),
    estado: true,
  })
  const abril = await PeriodoMedicion.create({
    organizacionId: organizacion.id,
    nombre: 'Abril 2026',
    fechaInicio: DateTime.fromISO('2026-04-01'),
    fechaFin: DateTime.fromISO('2026-04-30'),
    estado: 'ABIERTO',
  })
  const mayo = await PeriodoMedicion.create({
    organizacionId: organizacion.id,
    nombre: 'Mayo 2026',
    fechaInicio: DateTime.fromISO('2026-05-01'),
    fechaFin: DateTime.fromISO('2026-05-31'),
    estado: 'ABIERTO',
  })

  const factor = (fuenteId: number, unidadId: number, codigoFactor: string, valor: string) =>
    FactorEmision.create({
      versionId: version.id,
      fuenteEmisionId: fuenteId,
      unidadEntradaId: unidadId,
      unidadSalidaId: unidadSalida.id,
      codigo: codigoFactor,
      nombre: codigoFactor,
      valor,
      gas: 'CO2E',
      estadoAprobacion: 'APROBADO',
      fuente: 'Factor sintético exclusivo de fixture; no usar como dato oficial',
      institucionResponsable: 'Fixture de pruebas',
      anioPublicacion: 2026,
      anioAplicacion: 2026,
      origen: 'FIXTURE_TEST',
      fechaInicioVigencia: DateTime.fromISO('2026-01-01'),
      estado: true,
    })
  await factor(fuenteGas.id, unidadGas.id, `EFE-GAS-${codigo}${sufijo}`, '2')
  await factor(fuenteLuz.id, unidadKwh.id, `EFE-ELEC-${codigo}${sufijo}`, '0.20')
  await factor(fuenteDiesel.id, unidadLitro.id, `EFE-DIE-${codigo}${sufijo}`, '2.50')

  const papel = (
    actividadId: number,
    fuenteId: number,
    unidadId: number,
    actividadEmision: ActividadEmision,
    cantidad: string
  ) =>
    DatoActividadCarbono.create({
      actividadId,
      periodoId: abril.id,
      fuenteEmisionId: fuenteId,
      alcanceId: actividadEmision.alcanceId,
      actividadEmisionId: actividadEmision.id,
      subcategoriaEmisionId: null,
      unidadId,
      usuarioRegistroId: usuarioId,
      cantidad,
      fuenteDato: 'Documento de abril',
      estadoRegistro: 'REGISTRADO',
    })

  await papel(caldera.id, fuenteGas.id, unidadGas.id, actividadA1, '100')
  await papel(camiones.id, fuenteDiesel.id, unidadLitro.id, actividadA2, '600')
  await papel(frios.id, fuenteLuz.id, unidadKwh.id, actividadB1, '4000')
  // Sin factor: el motor lo omite y no debe aparecer en ninguna estadística.
  await papel(frios.id, fuenteSinFactor.id, unidadKwh.id, actividadB1, '10')

  return {
    organizacion,
    sedeA,
    sedeB,
    abril,
    mayo,
    version,
    caldera,
    camiones,
    frios,
    fuenteGas,
    fuenteLuz,
    fuenteDiesel,
    unidadGas,
    actividadA1,
    actividadA2,
    actividadB1,
    papel,
  }
}

type Escenario = Awaited<ReturnType<typeof escenario>>

test.group('Estadísticas de carbono', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  async function calcular(client: ApiClient, token: string, datos: Escenario) {
    const response = await client.post('/api/v1/calculos-carbono').bearerToken(token).json({
      organizacionId: datos.organizacion.id,
      periodoId: datos.abril.id,
      versionId: datos.version.id,
    })
    response.assertStatus(200)
    return data<{ id: number; totalCo2e: string }>(response)
  }

  function url(organizacionId: number, extra = '') {
    return `/api/v1/calculos-carbono/estadisticas?organizacionId=${organizacionId}${extra}`
  }

  test('rechaza la consulta sin sesión y sin permiso', async ({ client }) => {
    const sinSesion = await client.get(url(1))
    sinSesion.assertStatus(401)
    const sinSesionOpciones = await client.get('/api/v1/calculos-carbono/estadisticas/opciones')
    sinSesionOpciones.assertStatus(401)

    const { token } = await prepararCuenta(
      client,
      'consulta.estadisticas@huellacarbono.test',
      'USUARIO_CONSULTA'
    )
    const sinPermiso = await client.get(url(1)).bearerToken(token)
    sinPermiso.assertStatus(403)
  })

  test('usa solo el último cálculo del periodo y coincide con /resumen', async ({
    client,
    assert,
  }) => {
    const { token, usuario } = await prepararCuenta(
      client,
      'admin.estadisticas@huellacarbono.test',
      'ADMINISTRADOR'
    )
    const datos = await escenario(usuario.id, 'adm')
    const primero = await calcular(client, token, datos)
    assert.equal(primero.totalCo2e, '2500')

    // Un dato nuevo cambia la entrada: el motor crea un segundo cálculo del mismo periodo.
    await datos.papel(
      datos.caldera.id,
      datos.fuenteGas.id,
      datos.unidadGas.id,
      datos.actividadA1,
      '50'
    )
    const segundo = await calcular(client, token, datos)
    assert.notEqual(segundo.id, primero.id)
    assert.equal(segundo.totalCo2e, '2600')

    const response = await client.get(url(datos.organizacion.id)).bearerToken(token)
    response.assertStatus(200)
    const estadisticas = data<Estadisticas>(response)

    // No hay doble conteo: 2600, no 2500 + 2600.
    assert.equal(estadisticas.indicadores.totalKgCo2e, '2600')
    assert.equal(estadisticas.indicadores.totalTCo2e, '2.6')
    assert.equal(estadisticas.acceso.tipo, 'TOTAL')
    assert.equal(estadisticas.unidad.base, 'kg CO2e')

    const resumen = await client
      .get(`/api/v1/calculos-carbono/resumen?organizacionId=${datos.organizacion.id}`)
      .bearerToken(token)
    resumen.assertStatus(200)
    const ultimo = resumen.body().data.ultimo
    assert.equal(estadisticas.indicadores.totalKgCo2e, ultimo.totalCo2e)
    assert.equal(estadisticas.indicadores.totalTCo2e, ultimo.toneladasCo2e)

    // Trazabilidad: el cálculo usado es el segundo, con su metodología.
    assert.lengthOf(estadisticas.trazabilidad, 1)
    assert.equal(estadisticas.trazabilidad[0].calculoId, segundo.id)
    assert.equal(estadisticas.trazabilidad[0].metodologia, 'GHG Protocol estadisticas')
    assert.equal(estadisticas.trazabilidad[0].numeroVersion, '2026')
    assert.isTrue(estadisticas.tabla.every((fila) => fila.calculoId === segundo.id))

    // Mayo no tiene cálculo: null, nunca cero.
    const mayo = estadisticas.evolucion.find((punto) => punto.periodoId === datos.mayo.id)!
    assert.equal(mayo.estado, 'SIN_CALCULO')
    assert.isNull(mayo.tCo2e)
    assert.isNull(mayo.calculoId)
    assert.isTrue(mayo.alcances.every((alcance) => alcance.tCo2e === null))
    assert.equal(estadisticas.indicadores.periodosSinCalculo, 1)

    // Todas las vistas suman el mismo total; el papel sin factor no aparece.
    const total = estadisticas.indicadores.totalKgCo2e!
    assert.equal(sumar(estadisticas.porAlcance.map((g) => g.kgCo2e)), total)
    assert.equal(sumar(estadisticas.porFuente.map((g) => g.kgCo2e)), total)
    assert.equal(sumar(estadisticas.porActividadOperativa.map((g) => g.kgCo2e)), total)
    assert.equal(sumar(estadisticas.porCategoriaEmision.map((g) => g.kgCo2e)), total)
    assert.equal(sumar(estadisticas.tabla.map((g) => g.kgCo2e)), total)
    assert.equal(estadisticas.indicadores.lineasResultado, 4)
  })

  test('los filtros recortan indicadores, gráficas y tabla', async ({ client, assert }) => {
    const { token, usuario } = await prepararCuenta(
      client,
      'admin.filtros.estadisticas@huellacarbono.test',
      'ADMINISTRADOR'
    )
    const datos = await escenario(usuario.id, 'fil')
    await calcular(client, token, datos)

    const consultar = async (extra: string) => {
      const response = await client.get(url(datos.organizacion.id, extra)).bearerToken(token)
      response.assertStatus(200)
      return data<Estadisticas>(response)
    }

    const porSede = await consultar(`&sedeId=${datos.sedeB.id}`)
    assert.equal(porSede.indicadores.totalKgCo2e, '800')
    assert.isTrue(porSede.tabla.every((fila) => fila.sedeId === datos.sedeB.id))
    assert.isNull(porSede.indicadores.intensidad)

    const porFuente = await consultar(`&fuenteIds=${datos.fuenteDiesel.id}`)
    assert.equal(porFuente.indicadores.totalKgCo2e, '1500')
    assert.lengthOf(porFuente.porFuente, 1)

    // Actividad operativa (tabla actividad) y categoría de emisión (actividad_emision) son distintas.
    const porActividad = await consultar(`&actividadOperativaIds=${datos.caldera.id}`)
    assert.equal(porActividad.indicadores.totalKgCo2e, '200')
    assert.deepEqual(
      porActividad.porActividadOperativa.map((g) => g.actividadId),
      [datos.caldera.id]
    )

    const porCategoria = await consultar(`&categoriaEmisionIds=${datos.actividadA2.id}`)
    assert.equal(porCategoria.indicadores.totalKgCo2e, '1500')
    assert.deepEqual(
      porCategoria.porCategoriaEmision.map((g) => g.categoriaEmisionId),
      [datos.actividadA2.id]
    )

    const porAlcance = await consultar(`&alcanceIds=${datos.actividadB1.alcanceId}`)
    assert.equal(porAlcance.indicadores.totalKgCo2e, '800')

    // Filtros sin coincidencias: periodo calculado pero sin resultados, y totales nulos.
    const vacio = await consultar(`&sedeId=${datos.sedeB.id}&fuenteIds=${datos.fuenteDiesel.id}`)
    assert.isNull(vacio.indicadores.totalKgCo2e)
    assert.isNull(vacio.indicadores.totalTCo2e)
    const abril = vacio.evolucion.find((punto) => punto.periodoId === datos.abril.id)!
    assert.equal(abril.estado, 'SIN_RESULTADOS_EN_FILTRO')
    assert.isNull(abril.tCo2e)
    assert.lengthOf(vacio.tabla, 0)

    // Varios periodos: abril y mayo.
    const periodos = await consultar(`&periodoIds=${datos.abril.id},${datos.mayo.id}`)
    assert.lengthOf(periodos.evolucion, 2)
    assert.equal(periodos.indicadores.totalKgCo2e, '2500')

    // Toneladas exactas a partir de kg.
    assert.equal(porFuente.indicadores.totalTCo2e, '1.5')
  })

  test('un usuario con una sede solo ve resultados de esa sede', async ({ client, assert }) => {
    const admin = await prepararCuenta(
      client,
      'admin.sedes.estadisticas@huellacarbono.test',
      'ADMINISTRADOR'
    )
    const responsable = await prepararCuenta(
      client,
      'responsable.sede.estadisticas@huellacarbono.test',
      'RESPONSABLE_AMBIENTAL'
    )
    await habilitarPermisos('RESPONSABLE_AMBIENTAL', ['calculo_carbono.ver'])
    const datos = await escenario(admin.usuario.id, 'sed')
    await datos.sedeA.related('usuarios').attach([responsable.usuario.id])
    await calcular(client, admin.token, datos)

    const response = await client.get(url(datos.organizacion.id)).bearerToken(responsable.token)
    response.assertStatus(200)
    const estadisticas = data<Estadisticas>(response)
    assert.equal(estadisticas.acceso.tipo, 'PARCIAL')
    assert.deepEqual(estadisticas.acceso.sedeIds, [datos.sedeA.id])
    // Sede A: 200 (gas) + 1500 (diésel). La sede B (800) no se incluye.
    assert.equal(estadisticas.indicadores.totalKgCo2e, '1700')
    assert.isTrue(estadisticas.tabla.every((fila) => fila.sedeId === datos.sedeA.id))
    assert.isTrue(
      estadisticas.porActividadOperativa.every((fila) => fila.sedeId === datos.sedeA.id)
    )
    assert.isNull(estadisticas.indicadores.intensidad)

    const otraSede = await client
      .get(url(datos.organizacion.id, `&sedeId=${datos.sedeB.id}`))
      .bearerToken(responsable.token)
    otraSede.assertStatus(404)

    const opciones = await client
      .get(`/api/v1/calculos-carbono/estadisticas/opciones?organizacionId=${datos.organizacion.id}`)
      .bearerToken(responsable.token)
    opciones.assertStatus(200)
    const valores = data<Opciones>(opciones)
    assert.equal(valores.acceso.tipo, 'PARCIAL')
    assert.deepEqual(
      valores.sedes.map((sede) => sede.id),
      [datos.sedeA.id]
    )
    assert.isTrue(valores.actividadesOperativas.every((item) => item.sedeId === datos.sedeA.id))
    assert.notInclude(
      valores.actividadesOperativas.map((item) => item.id),
      datos.frios.id
    )
  })

  test('no mezcla organizaciones ni acepta periodos o sedes ajenos', async ({ client, assert }) => {
    const admin = await prepararCuenta(
      client,
      'admin.org.estadisticas@huellacarbono.test',
      'ADMINISTRADOR'
    )
    const responsable = await prepararCuenta(
      client,
      'responsable.org.estadisticas@huellacarbono.test',
      'RESPONSABLE_AMBIENTAL'
    )
    await habilitarPermisos('RESPONSABLE_AMBIENTAL', ['calculo_carbono.ver'])
    const propia = await escenario(admin.usuario.id, 'pro')
    const ajena = await escenario(admin.usuario.id, 'aje')
    await propia.sedeA.related('usuarios').attach([responsable.usuario.id])
    await propia.sedeB.related('usuarios').attach([responsable.usuario.id])
    await calcular(client, admin.token, propia)
    await calcular(client, admin.token, ajena)

    const organizaciones = await client
      .get('/api/v1/calculos-carbono/estadisticas/opciones')
      .bearerToken(responsable.token)
    organizaciones.assertStatus(200)
    const lista = data<{ organizaciones: { id: number }[] }>(organizaciones).organizaciones
    assert.deepEqual(
      lista.map((item) => item.id),
      [propia.organizacion.id]
    )

    // Asignado a todas las sedes: acceso total y paridad con el administrador.
    const propiaResponse = await client
      .get(url(propia.organizacion.id))
      .bearerToken(responsable.token)
    propiaResponse.assertStatus(200)
    assert.equal(data<Estadisticas>(propiaResponse).acceso.tipo, 'TOTAL')
    assert.equal(data<Estadisticas>(propiaResponse).indicadores.totalKgCo2e, '2500')

    const ajenaResponse = await client
      .get(url(ajena.organizacion.id))
      .bearerToken(responsable.token)
    ajenaResponse.assertStatus(404)

    const opcionesAjenas = await client
      .get(`/api/v1/calculos-carbono/estadisticas/opciones?organizacionId=${ajena.organizacion.id}`)
      .bearerToken(responsable.token)
    opcionesAjenas.assertStatus(404)

    const periodoAjeno = await client
      .get(url(propia.organizacion.id, `&periodoIds=${ajena.abril.id}`))
      .bearerToken(admin.token)
    periodoAjeno.assertStatus(404)

    const sedeAjena = await client
      .get(url(propia.organizacion.id, `&sedeId=${ajena.sedeA.id}`))
      .bearerToken(admin.token)
    sedeAjena.assertStatus(404)

    const listaInvalida = await client
      .get(url(propia.organizacion.id, '&periodoIds=uno,dos'))
      .bearerToken(admin.token)
    listaInvalida.assertStatus(422)
  })

  test('el dueño de la organización ve todas las sedes sin usuario_sede', async ({
    client,
    assert,
  }) => {
    const dueno = await prepararCuenta(
      client,
      'dueno.org.estadisticas@huellacarbono.test',
      'RESPONSABLE_AMBIENTAL'
    )
    await habilitarPermisos('RESPONSABLE_AMBIENTAL', ['calculo_carbono.ver'])
    const datos = await escenario(dueno.usuario.id, 'due')
    datos.organizacion.usuarioId = dueno.usuario.id
    await datos.organizacion.save()
    await calcular(client, dueno.token, datos)

    const opciones = await client
      .get(`/api/v1/calculos-carbono/estadisticas/opciones?organizacionId=${datos.organizacion.id}`)
      .bearerToken(dueno.token)
    opciones.assertStatus(200)
    const valores = data<Opciones>(opciones)
    assert.equal(valores.acceso.tipo, 'TOTAL')
    assert.deepEqual(
      valores.sedes.map((sede) => sede.id).sort(),
      [datos.sedeA.id, datos.sedeB.id].sort()
    )

    const response = await client.get(url(datos.organizacion.id)).bearerToken(dueno.token)
    response.assertStatus(200)
    const estadisticas = data<Estadisticas>(response)
    assert.equal(estadisticas.acceso.tipo, 'TOTAL')
    assert.equal(estadisticas.indicadores.totalKgCo2e, '2500')
  })

  test('una organización inactiva no devuelve opciones ni estadísticas', async ({
    client,
    assert,
  }) => {
    const admin = await prepararCuenta(
      client,
      'admin.inactiva.estadisticas@huellacarbono.test',
      'ADMINISTRADOR'
    )
    const responsable = await prepararCuenta(
      client,
      'responsable.inactiva.estadisticas@huellacarbono.test',
      'RESPONSABLE_AMBIENTAL'
    )
    await habilitarPermisos('RESPONSABLE_AMBIENTAL', ['calculo_carbono.ver'])
    const activa = await escenario(admin.usuario.id, 'act')
    const inactiva = await escenario(admin.usuario.id, 'ina')
    await activa.sedeA.related('usuarios').attach([responsable.usuario.id])
    await inactiva.sedeA.related('usuarios').attach([responsable.usuario.id])
    await calcular(client, admin.token, activa)
    await calcular(client, admin.token, inactiva)
    inactiva.organizacion.estado = false
    await inactiva.organizacion.save()

    for (const token of [admin.token, responsable.token]) {
      // La organización activa no cambia.
      const activaResponse = await client.get(url(activa.organizacion.id)).bearerToken(token)
      activaResponse.assertStatus(200)
      assert.isNotNull(data<Estadisticas>(activaResponse).indicadores.totalKgCo2e)

      // La inactiva responde igual que una no autorizada.
      const estadisticas = await client.get(url(inactiva.organizacion.id)).bearerToken(token)
      estadisticas.assertStatus(404)
      const opciones = await client
        .get(
          `/api/v1/calculos-carbono/estadisticas/opciones?organizacionId=${inactiva.organizacion.id}`
        )
        .bearerToken(token)
      opciones.assertStatus(404)

      const lista = await client
        .get('/api/v1/calculos-carbono/estadisticas/opciones')
        .bearerToken(token)
      lista.assertStatus(200)
      const ids = data<{ organizaciones: { id: number }[] }>(lista).organizaciones.map(
        (item) => item.id
      )
      assert.include(ids, activa.organizacion.id)
      assert.notInclude(ids, inactiva.organizacion.id)
    }
  })

  test('las opciones se recortan por sede y por periodos', async ({ client, assert }) => {
    const { token, usuario } = await prepararCuenta(
      client,
      'admin.opciones.estadisticas@huellacarbono.test',
      'ADMINISTRADOR'
    )
    const datos = await escenario(usuario.id, 'opc')
    await calcular(client, token, datos)

    const opciones = async (extra: string) => {
      const response = await client
        .get(
          `/api/v1/calculos-carbono/estadisticas/opciones?organizacionId=${datos.organizacion.id}${extra}`
        )
        .bearerToken(token)
      response.assertStatus(200)
      return data<Opciones>(response)
    }
    const ids = (lista: { id: number }[]) => lista.map((item) => item.id).sort((a, b) => a - b)

    // Sin recorte: las tres fuentes con resultados de la organización.
    const todas = await opciones('')
    assert.deepEqual(
      ids(todas.fuentes),
      [datos.fuenteGas.id, datos.fuenteLuz.id, datos.fuenteDiesel.id].sort((a, b) => a - b)
    )

    // Sede B: solo lo que tiene resultados en esa sede; sedes y periodos siguen completos.
    const sedeB = await opciones(`&sedeId=${datos.sedeB.id}`)
    assert.deepEqual(ids(sedeB.fuentes), [datos.fuenteLuz.id])
    assert.deepEqual(ids(sedeB.actividadesOperativas), [datos.frios.id])
    assert.deepEqual(ids(sedeB.categoriasEmision), [datos.actividadB1.id])
    assert.deepEqual(ids(sedeB.alcances), [datos.actividadB1.alcanceId])
    assert.lengthOf(sedeB.sedes, 2)
    assert.lengthOf(sedeB.periodos, 2)

    // Sede A: gas y diésel, caldera y camiones.
    const sedeA = await opciones(`&sedeId=${datos.sedeA.id}`)
    assert.deepEqual(
      ids(sedeA.fuentes),
      [datos.fuenteGas.id, datos.fuenteDiesel.id].sort((a, b) => a - b)
    )
    assert.deepEqual(
      ids(sedeA.actividadesOperativas),
      [datos.caldera.id, datos.camiones.id].sort((a, b) => a - b)
    )

    // Periodo sin cálculo: no hay valores reales que ofrecer.
    const mayo = await opciones(`&periodoIds=${datos.mayo.id}`)
    assert.lengthOf(mayo.fuentes, 0)
    assert.lengthOf(mayo.actividadesOperativas, 0)
    assert.lengthOf(mayo.periodos, 2)

    // Sede y varios periodos combinados.
    const combinado = await opciones(
      `&sedeId=${datos.sedeB.id}&periodoIds=${datos.abril.id},${datos.mayo.id}`
    )
    assert.deepEqual(ids(combinado.fuentes), [datos.fuenteLuz.id])

    // Sede o periodo ajenos: 404, como en /estadisticas.
    const otra = await escenario(usuario.id, 'ajo')
    const sedeAjena = await client
      .get(
        `/api/v1/calculos-carbono/estadisticas/opciones?organizacionId=${datos.organizacion.id}&sedeId=${otra.sedeA.id}`
      )
      .bearerToken(token)
    sedeAjena.assertStatus(404)
    const periodoAjeno = await client
      .get(
        `/api/v1/calculos-carbono/estadisticas/opciones?organizacionId=${datos.organizacion.id}&periodoIds=${otra.abril.id}`
      )
      .bearerToken(token)
    periodoAjeno.assertStatus(404)
  })

  test('las opciones de un usuario parcial no revelan otras sedes', async ({ client, assert }) => {
    const admin = await prepararCuenta(
      client,
      'admin.parcial.opciones@huellacarbono.test',
      'ADMINISTRADOR'
    )
    const responsable = await prepararCuenta(
      client,
      'responsable.parcial.opciones@huellacarbono.test',
      'RESPONSABLE_AMBIENTAL'
    )
    await habilitarPermisos('RESPONSABLE_AMBIENTAL', ['calculo_carbono.ver'])
    const datos = await escenario(admin.usuario.id, 'pop')
    await datos.sedeA.related('usuarios').attach([responsable.usuario.id])
    await calcular(client, admin.token, datos)

    const response = await client
      .get(
        `/api/v1/calculos-carbono/estadisticas/opciones?organizacionId=${datos.organizacion.id}&sedeId=${datos.sedeB.id}`
      )
      .bearerToken(responsable.token)
    response.assertStatus(404)

    const propias = await client
      .get(
        `/api/v1/calculos-carbono/estadisticas/opciones?organizacionId=${datos.organizacion.id}&periodoIds=${datos.abril.id}`
      )
      .bearerToken(responsable.token)
    propias.assertStatus(200)
    assert.notInclude(
      data<Opciones>(propias).fuentes.map((item) => item.id),
      datos.fuenteLuz.id
    )
  })
})

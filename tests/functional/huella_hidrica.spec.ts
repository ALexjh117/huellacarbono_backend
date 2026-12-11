import { test } from '@japa/runner'
import { PERMISSIONS, SYSTEM_ROLE_SEEDS } from '#data/permission_catalog'
import Actividad from '#models/actividad'
import CalculoHidrico from '#models/calculo_hidrico'
import ComponenteHidrico from '#models/componente_hidrico'
import ContaminanteHidrico from '#models/contaminante_hidrico'
import Departamento from '#models/departamento'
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

function data<T>(response: { body: () => unknown }): T {
  return (response.body() as { data: T }).data
}

async function prepararAdmin(client: ApiClient, email: string) {
  for (const seed of SYSTEM_ROLE_SEEDS) {
    const existing = await Rol.findBy('nombre', seed.nombre)
    if (!existing) await Rol.create({ ...seed, estado: true })
  }
  for (const permission of PERMISSIONS) {
    const existing = await Permiso.findBy('codigo', permission.code)
    if (!existing) await Permiso.create({ codigo: permission.code, nombre: permission.name })
  }
  const rol = (await Rol.findByOrFail('nombre', 'ADMINISTRADOR')) as Rol
  const permisos = await Permiso.query().whereIn(
    'codigo',
    PERMISSIONS.filter((p) => (p.roles as readonly string[]).includes('ADMINISTRADOR')).map(
      (p) => p.code
    )
  )
  await rol.load('permisos')
  const asignados = new Set(rol.permisos.map((p) => p.codigo))
  const faltantes = permisos.filter((p) => !asignados.has(p.codigo))
  if (faltantes.length) await rol.related('permisos').attach(faltantes.map((p) => p.id))

  const user = await Usuario.create({
    nombres: 'Alex',
    apellidos: 'Hidrica',
    email,
    password: PASSWORD,
    estado: true,
  })
  await user.related('roles').attach([rol.id])
  const login = await client.post('/api/v1/auth/login').json({ email, password: PASSWORD })
  login.assertStatus(200)
  return {
    token: (login.body() as { data: { token: string } }).data.token,
    usuario: user,
  }
}

async function codigoDepartamentoLibre() {
  const departamentos = await Departamento.all()
  const usados = new Set(departamentos.map((item) => item.codigo))
  for (let indice = 0; indice < 100; indice += 1) {
    const candidato = String(indice).padStart(2, '0')
    if (!usados.has(candidato)) return candidato
  }
  return String(Date.now()).slice(-2)
}

async function fixtures(usuarioId: number) {
  const stamp = String(Date.now()).slice(-6)
  const codigo = await codigoDepartamentoLibre()
  const departamento = await Departamento.create({
    codigo,
    nombre: `Depto hidrico ${stamp}`,
    estado: true,
  })
  const municipio = await Municipio.create({
    departamentoId: departamento.id,
    codigo: `${codigo}9${stamp.slice(0, 2)}`,
    nombre: `Mun hidrico ${stamp}`,
    estado: true,
  })
  const organizacion = await Organizacion.create({
    municipioId: municipio.id,
    nombre: `Org hidrica ${stamp}`,
    nit: `9${stamp}${usuarioId}`,
    tipo: 'EMPRESA',
    estado: true,
  })
  const sede = await Sede.create({
    organizacionId: organizacion.id,
    nombre: 'Planta Principal',
    codigo: `H${stamp.slice(0, 3)}`,
    estado: true,
  })
  const proceso = await Proceso.create({
    sedeId: sede.id,
    nombre: 'Proceso agricola',
    estado: true,
  })
  const actividad = await Actividad.create({
    procesoId: proceso.id,
    nombre: 'Cultivo de cafe',
    estado: true,
  })
  const periodo = await PeriodoMedicion.create({
    organizacionId: organizacion.id,
    nombre: '2026',
    fechaInicio: DateTime.fromISO('2026-01-01'),
    fechaFin: DateTime.fromISO('2026-12-31'),
    estado: 'ABIERTO',
  })

  const m3 =
    (await UnidadMedida.findBy('simbolo', 'm³')) ??
    (await UnidadMedida.create({
      codigo: `UM-M3-${stamp}`,
      nombre: 'Metro cubico',
      simbolo: 'm³',
      magnitud: 'Volumen',
      factorBase: '1000',
      estado: true,
    }))
  const ha =
    (await UnidadMedida.findBy('simbolo', 'ha')) ??
    (await UnidadMedida.create({
      codigo: `UM-HA-${stamp}`,
      nombre: 'Hectarea',
      simbolo: 'ha',
      magnitud: 'Área',
      factorBase: '10000',
      estado: true,
    }))
  const kg =
    (await UnidadMedida.findBy('simbolo', 'kg')) ??
    (await UnidadMedida.create({
      codigo: `UM-KG-${stamp}`,
      nombre: 'Kilogramo',
      simbolo: 'kg',
      magnitud: 'Masa',
      factorBase: '1',
      estado: true,
    }))
  const litro =
    (await UnidadMedida.findBy('simbolo', 'L')) ??
    (await UnidadMedida.create({
      codigo: `UM-L-${stamp}`,
      nombre: 'Litro',
      simbolo: 'L',
      magnitud: 'Volumen',
      factorBase: '1',
      estado: true,
    }))
  const mgL =
    (await UnidadMedida.findBy('simbolo', 'mg/L')) ??
    (await UnidadMedida.create({
      codigo: `UM-MG-L-${stamp}`,
      nombre: 'Miligramo por litro',
      simbolo: 'mg/L',
      magnitud: 'Concentración',
      factorBase: '0.001',
      estado: true,
    }))
  const kgM3 =
    (await UnidadMedida.findBy('codigo', 'UM-KG-M3-C')) ??
    (await UnidadMedida.create({
      codigo: `UM-KG-M3-C-${stamp}`,
      nombre: 'kg/m3 concentracion',
      simbolo: 'kg/m³',
      magnitud: 'Concentración',
      factorBase: '1',
      estado: true,
    }))

  for (const item of [
    ['VERDE', 'Huella hídrica verde'],
    ['AZUL', 'Huella hídrica azul'],
    ['GRIS', 'Huella hídrica gris'],
    ['TOTAL', 'Huella hídrica total (sin desglose)'],
  ] as const) {
    const existing = await ComponenteHidrico.findBy('codigo', item[0])
    if (!existing) {
      await ComponenteHidrico.create({
        codigo: item[0],
        nombre: item[1],
        descripcion: item[1],
        estado: true,
      })
    }
  }

  const contaminante =
    (await ContaminanteHidrico.findBy('codigo', 'DQO')) ??
    (await ContaminanteHidrico.create({
      codigo: 'DQO',
      nombre: 'Demanda quimica de oxigeno',
      estado: true,
    }))

  const metodologia = await Metodologia.create({
    codigo: `WFN-${stamp}`,
    nombre: `Water Footprint ${stamp}`,
    tipo: 'HIDRICA',
    descripcion: 'Prueba',
    estado: true,
  })
  const version = await MetodologiaVersion.create({
    metodologiaId: metodologia.id,
    numeroVersion: '1.0',
    fechaInicioVigencia: DateTime.fromISO('2020-01-01'),
    estado: true,
  })

  return {
    organizacion,
    sede,
    actividad,
    periodo,
    version,
    m3,
    ha,
    kg,
    litro,
    mgL,
    kgM3,
    contaminante,
  }
}

test.group('Huella hidrica API', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  test('1) opciones de datos hidricos', async ({ client, assert }) => {
    const { token, usuario } = await prepararAdmin(client, `hidrica.opciones.${Date.now()}@test.local`)
    const fx = await fixtures(usuario.id)

    const response = await client
      .get('/api/v1/datos-hidricos/opciones')
      .qs({ organizacionId: fx.organizacion.id, sedeId: fx.sede.id })
      .bearerToken(token)

    response.assertStatus(200)
    const body = data<{
      actividades: { id: number }[]
      periodos: { id: number }[]
      componentes: { codigo: string }[]
    }>(response)
    assert.isAbove(body.actividades.length, 0)
    assert.isAbove(body.periodos.length, 0)
    assert.include(
      body.componentes.map((c) => c.codigo),
      'VERDE'
    )
  })

  test('2) crear y consultar dato cultivo (verde)', async ({ client, assert }) => {
    const { token, usuario } = await prepararAdmin(client, `hidrica.verde.${Date.now()}@test.local`)
    const fx = await fixtures(usuario.id)

    const crear = await client
      .post('/api/v1/datos-hidricos')
      .bearerToken(token)
      .json({
        actividadId: fx.actividad.id,
        periodoId: fx.periodo.id,
        tipoRegistro: 'CULTIVO',
        unidadId: fx.ha.id,
        cantidad: '4',
        fechaDato: '2026-06-01',
        detalleCultivo: {
          cultivo: 'Cafe',
          areaCultivada: '4',
          unidadAreaId: fx.ha.id,
          etVerde: '180',
        },
      })
    crear.assertStatus(200)
    const creado = data<{ id: number; tipoRegistro: string; detalleCultivo: { etVerde: string } }>(
      crear
    )
    assert.equal(creado.tipoRegistro, 'CULTIVO')
    assert.equal(creado.detalleCultivo.etVerde, '180')

    const show = await client.get(`/api/v1/datos-hidricos/${creado.id}`).bearerToken(token)
    show.assertStatus(200)
    assert.equal(data<{ id: number }>(show).id, creado.id)
  })

  test('3) crear producto y factor hidrico', async ({ client, assert }) => {
    const { token } = await prepararAdmin(client, `hidrica.producto.${Date.now()}@test.local`)
    const stamp = Date.now()

    const productoRes = await client
      .post('/api/v1/productos-hidricos')
      .bearerToken(token)
      .json({
        codigo: `ARROZ-${stamp}`,
        nombre: 'Arroz partido',
        categoria: 'ALIMENTO',
      })
    productoRes.assertStatus(200)
    const producto = data<{ id: number }>(productoRes)

    const kg =
      (await UnidadMedida.findBy('simbolo', 'kg')) ??
      (await UnidadMedida.create({
        codigo: `KG-${stamp}`,
        nombre: 'Kilogramo',
        simbolo: 'kg',
        magnitud: 'Masa',
        factorBase: '1',
        estado: true,
      }))
    const litro =
      (await UnidadMedida.findBy('simbolo', 'L')) ??
      (await UnidadMedida.create({
        codigo: `L-${stamp}`,
        nombre: 'Litro',
        simbolo: 'L',
        magnitud: 'Volumen',
        factorBase: '1',
        estado: true,
      }))

    const factorRes = await client
      .post('/api/v1/factores-hidricos-productos')
      .bearerToken(token)
      .json({
        productoHidricoId: producto.id,
        unidadFuncionalId: kg.id,
        unidadFactorId: litro.id,
        factorTotal: '2497',
        fuenteBibliografica: 'WFN referencia historica global',
        fechaInicioVigencia: '2020-01-01',
        estadoAprobacion: 'APROBADO',
        esReferenciaGlobal: true,
      })
    factorRes.assertStatus(200)
    const factor = data<{ id: number; factorTotal: string | null; factorVerde: string | null }>(
      factorRes
    )
    assert.equal(factor.factorTotal, '2497')
    assert.isNull(factor.factorVerde)

    const editar = await client
      .patch(`/api/v1/factores-hidricos-productos/${factor.id}`)
      .bearerToken(token)
      .json({ factorTotal: '2500' })
    editar.assertStatus(200)
    const editado = data<{ factorTotal: string; unidadFuncionalSimbolo: string; unidadFactorSimbolo: string }>(
      editar
    )
    assert.equal(editado.factorTotal, '2500')
    assert.equal(editado.unidadFuncionalSimbolo, 'kg')
    assert.equal(editado.unidadFactorSimbolo, 'L')

    const opciones = await client.get('/api/v1/factores-hidricos-productos/opciones').bearerToken(token)
    opciones.assertStatus(200)
    const unidades = data<{ unidades: { id: number }[] }>(opciones).unidades
    assert.include(
      unidades.map((u) => u.id),
      kg.id
    )
  })

  test('4) calculo completo ejemplo documentacion', async ({ client, assert }) => {
    const { token, usuario } = await prepararAdmin(client, `hidrica.calc.${Date.now()}@test.local`)
    const fx = await fixtures(usuario.id)

    const verde = await client
      .post('/api/v1/datos-hidricos')
      .bearerToken(token)
      .json({
        actividadId: fx.actividad.id,
        periodoId: fx.periodo.id,
        tipoRegistro: 'CULTIVO',
        unidadId: fx.ha.id,
        cantidad: '4',
        fechaDato: '2026-03-01',
        detalleCultivo: {
          cultivo: 'Cafe',
          areaCultivada: '4',
          unidadAreaId: fx.ha.id,
          etVerde: '180',
        },
      })
    verde.assertStatus(200)

    const azul = await client
      .post('/api/v1/datos-hidricos')
      .bearerToken(token)
      .json({
        actividadId: fx.actividad.id,
        periodoId: fx.periodo.id,
        tipoRegistro: 'BALANCE',
        unidadId: fx.m3.id,
        cantidad: '4000',
        fechaDato: '2026-04-01',
        detalleBalance: {
          cantidadCaptada: '4000',
          cantidadRetornada: '700',
          unidadVolumenId: fx.m3.id,
          retornoValido: true,
          cuencaOrigen: 'Cuenca A',
          cuencaDestino: 'Cuenca A',
        },
      })
    azul.assertStatus(200)

    const gris = await client
      .post('/api/v1/datos-hidricos')
      .bearerToken(token)
      .json({
        actividadId: fx.actividad.id,
        periodoId: fx.periodo.id,
        tipoRegistro: 'VERTIMIENTO',
        unidadId: fx.m3.id,
        cantidad: '1',
        fechaDato: '2026-05-01',
        detalleVertimiento: {
          contaminanteHidricoId: fx.contaminante.id,
          volumenDescarga: '1',
          unidadVolumenId: fx.m3.id,
          concentracionEfluente: '10000',
          concentracionNatural: '1',
          concentracionMaxima: '15',
          unidadConcentracionId: fx.mgL.id,
          cargaContaminante: '10',
          cuerpoReceptor: 'Rio ejemplo',
          fuenteCriterio: 'Criterio de prueba',
          fechaCriterio: '2026-01-01',
        },
      })
    gris.assertStatus(200)

    const productoRes = await client
      .post('/api/v1/productos-hidricos')
      .bearerToken(token)
      .json({
        codigo: `ARROZ-CALC-${Date.now()}`,
        nombre: 'Arroz partido',
        categoria: 'ALIMENTO',
      })
    const producto = data<{ id: number }>(productoRes)

    const factorRes = await client
      .post('/api/v1/factores-hidricos-productos')
      .bearerToken(token)
      .json({
        productoHidricoId: producto.id,
        unidadFuncionalId: fx.kg.id,
        unidadFactorId: fx.litro.id,
        factorTotal: '2497',
        fuenteBibliografica: 'WFN historico global',
        fechaInicioVigencia: '2020-01-01',
        estadoAprobacion: 'APROBADO',
        esReferenciaGlobal: true,
      })
    const factor = data<{ id: number }>(factorRes)

    const uso = await client
      .post('/api/v1/datos-hidricos-productos')
      .bearerToken(token)
      .json({
        organizacionId: fx.organizacion.id,
        sedeId: fx.sede.id,
        periodoId: fx.periodo.id,
        productoHidricoId: producto.id,
        factorHidricoProductoId: factor.id,
        unidadId: fx.kg.id,
        cantidad: '10',
        fechaDato: '2026-06-01',
      })
    uso.assertStatus(200)

    const calc = await client
      .post('/api/v1/calculos-hidricos')
      .bearerToken(token)
      .json({
        organizacionId: fx.organizacion.id,
        sedeId: fx.sede.id,
        periodoId: fx.periodo.id,
        versionId: fx.version.id,
        ambito: 'SEDE',
      })
    if (calc.response.status !== 200) {
      assert.fail(`Calculo fallo ${calc.response.status}: ${JSON.stringify(calc.body())}`)
    }
    calc.assertStatus(200)
    const resultado = data<{
      id: number
      totalVerde: string | null
      totalAzul: string | null
      totalGris: string | null
      totalConsumoFisico: string | null
      totalIndirecto: string | null
      porcentajeVerde: number | null
      porcentajeAzul: number | null
    }>(calc)

    assert.equal(resultado.totalVerde, '7200')
    assert.equal(resultado.totalAzul, '3300')
    assert.equal(resultado.totalConsumoFisico, '10500')
    assert.equal(resultado.porcentajeVerde, 68.57)
    assert.equal(resultado.porcentajeAzul, 31.43)
    // 10 kg * 2497 L/kg = 24970 L = 24.97 m3
    assert.equal(resultado.totalIndirecto, '24.97')
    // gris: 10 / 0.014 ≈ 714.28571429
    assert.isTrue(String(resultado.totalGris ?? '').startsWith('714.28'))

    const show = await client.get(`/api/v1/calculos-hidricos/${resultado.id}`).bearerToken(token)
    show.assertStatus(200)
    assert.equal(data<{ id: number }>(show).id, resultado.id)

    // Idempotencia: misma entrada no duplica
    const otra = await client
      .post('/api/v1/calculos-hidricos')
      .bearerToken(token)
      .json({
        organizacionId: fx.organizacion.id,
        sedeId: fx.sede.id,
        periodoId: fx.periodo.id,
        versionId: fx.version.id,
        ambito: 'SEDE',
      })
    otra.assertStatus(200)
    assert.equal(data<{ id: number }>(otra).id, resultado.id)
  })

  test('5) listar calculos por organizacion', async ({ client, assert }) => {
    const { token, usuario } = await prepararAdmin(client, `hidrica.list.${Date.now()}@test.local`)
    const fx = await fixtures(usuario.id)

    const list = await client
      .get('/api/v1/calculos-hidricos')
      .qs({ organizacionId: fx.organizacion.id })
      .bearerToken(token)
    list.assertStatus(200)
    assert.isArray(data<unknown[]>(list))
  })

  test('6) opciones de calculo hidrico', async ({ client, assert }) => {
    const { token, usuario } = await prepararAdmin(client, `hidrica.calc.opc.${Date.now()}@test.local`)
    const fx = await fixtures(usuario.id)

    const response = await client
      .get('/api/v1/calculos-hidricos/opciones')
      .qs({ organizacionId: fx.organizacion.id })
      .bearerToken(token)

    response.assertStatus(200)
    const body = data<{
      periodos: { id: number }[]
      sedes: { id: number }[]
      versiones: { id: number; metodologiaNombre: string | null }[]
    }>(response)
    assert.isAbove(body.periodos.length, 0)
    assert.isAbove(body.sedes.length, 0)
    assert.isAbove(body.versiones.length, 0)
  })

  test('7) cultivo sin ET_verde queda pendiente y no inventa volumen', async ({ client, assert }) => {
    const { token, usuario } = await prepararAdmin(client, `hidrica.pendiente.${Date.now()}@test.local`)
    const fx = await fixtures(usuario.id)

    const cultivo = await client
      .post('/api/v1/datos-hidricos')
      .bearerToken(token)
      .json({
        actividadId: fx.actividad.id,
        periodoId: fx.periodo.id,
        tipoRegistro: 'CULTIVO',
        unidadId: fx.ha.id,
        cantidad: '4',
        fechaDato: '2026-03-01',
        detalleCultivo: {
          cultivo: 'Cafe',
          areaCultivada: '4',
          unidadAreaId: fx.ha.id,
          et0: '5',
          coeficienteCultivo: '1.2',
        },
      })
    cultivo.assertStatus(200)

    const calc = await client
      .post('/api/v1/calculos-hidricos')
      .bearerToken(token)
      .json({
        organizacionId: fx.organizacion.id,
        sedeId: fx.sede.id,
        periodoId: fx.periodo.id,
        versionId: fx.version.id,
        ambito: 'SEDE',
      })
    calc.assertStatus(422)
    assert.match(String((calc.body() as { message?: string }).message ?? ''), /Pendientes|ET_verde/i)
  })

  test('8) factor fuera de vigencia rechaza el calculo indirecto', async ({ client }) => {
    const { token, usuario } = await prepararAdmin(client, `hidrica.vigencia.${Date.now()}@test.local`)
    const fx = await fixtures(usuario.id)

    const productoRes = await client
      .post('/api/v1/productos-hidricos')
      .bearerToken(token)
      .json({
        codigo: `VIG-${Date.now()}`,
        nombre: 'Insumo vencido',
        categoria: 'INSUMO',
      })
    const producto = data<{ id: number }>(productoRes)

    const factorRes = await client
      .post('/api/v1/factores-hidricos-productos')
      .bearerToken(token)
      .json({
        productoHidricoId: producto.id,
        unidadFuncionalId: fx.kg.id,
        unidadFactorId: fx.litro.id,
        factorTotal: '100',
        fuenteBibliografica: 'Fuente prueba',
        fechaInicioVigencia: '2010-01-01',
        fechaFinVigencia: '2015-12-31',
        estadoAprobacion: 'APROBADO',
      })
    const factor = data<{ id: number }>(factorRes)

    const uso = await client
      .post('/api/v1/datos-hidricos-productos')
      .bearerToken(token)
      .json({
        organizacionId: fx.organizacion.id,
        sedeId: fx.sede.id,
        periodoId: fx.periodo.id,
        productoHidricoId: producto.id,
        factorHidricoProductoId: factor.id,
        unidadId: fx.kg.id,
        cantidad: '1',
        fechaDato: '2026-06-01',
      })
    uso.assertStatus(200)

    const calc = await client
      .post('/api/v1/calculos-hidricos')
      .bearerToken(token)
      .json({
        organizacionId: fx.organizacion.id,
        sedeId: fx.sede.id,
        periodoId: fx.periodo.id,
        versionId: fx.version.id,
        ambito: 'SEDE',
      })
    calc.assertStatus(422)
  })

  test('9) criterio de calidad del catalogo llena Cmax y Cnat del vertimiento', async ({
    client,
    assert,
  }) => {
    const { token, usuario } = await prepararAdmin(client, `hidrica.criterio.${Date.now()}@test.local`)
    const fx = await fixtures(usuario.id)

    const opcionesCatalogo = await client
      .get('/api/v1/criterios-calidad-hidricos/opciones')
      .bearerToken(token)
    opcionesCatalogo.assertStatus(200)
    assert.include(
      data<{ unidades: { id: number }[] }>(opcionesCatalogo).unidades.map((u) => u.id),
      fx.mgL.id
    )

    const crear = await client
      .post('/api/v1/criterios-calidad-hidricos')
      .bearerToken(token)
      .json({
        contaminanteHidricoId: fx.contaminante.id,
        unidadConcentracionId: fx.mgL.id,
        cuerpoReceptor: 'Rio ejemplo',
        concentracionMaxima: '15',
        concentracionNatural: '1',
        fuente: 'Objetivo de calidad CAR',
        fechaCriterio: '2025-01-01',
        fechaInicioVigencia: '2025-01-01',
      })
    crear.assertStatus(200)
    const criterio = data<{ id: number; concentracionMaxima: string }>(crear)
    assert.equal(criterio.concentracionMaxima, '15')

    const invalido = await client
      .post('/api/v1/criterios-calidad-hidricos')
      .bearerToken(token)
      .json({
        contaminanteHidricoId: fx.contaminante.id,
        unidadConcentracionId: fx.mgL.id,
        cuerpoReceptor: 'Rio ejemplo',
        concentracionMaxima: '1',
        concentracionNatural: '5',
        fuente: 'Fuente',
        fechaCriterio: '2025-01-01',
        fechaInicioVigencia: '2025-01-01',
      })
    invalido.assertStatus(422)

    const opcionesDatos = await client
      .get('/api/v1/datos-hidricos/opciones')
      .qs({ organizacionId: fx.organizacion.id, sedeId: fx.sede.id })
      .bearerToken(token)
    opcionesDatos.assertStatus(200)
    assert.include(
      data<{ criteriosCalidad: { id: number }[] }>(opcionesDatos).criteriosCalidad.map((c) => c.id),
      criterio.id
    )

    const vertimiento = await client
      .post('/api/v1/datos-hidricos')
      .bearerToken(token)
      .json({
        actividadId: fx.actividad.id,
        periodoId: fx.periodo.id,
        tipoRegistro: 'VERTIMIENTO',
        unidadId: fx.m3.id,
        cantidad: '1',
        detalleVertimiento: {
          contaminanteHidricoId: fx.contaminante.id,
          criterioCalidadHidricoId: criterio.id,
          volumenDescarga: '1',
          unidadVolumenId: fx.m3.id,
          concentracionEfluente: '10000',
          concentracionMaxima: '999',
          unidadConcentracionId: fx.mgL.id,
        },
      })
    vertimiento.assertStatus(200)
    const guardado = data<{
      detalleVertimiento: {
        concentracionMaxima: string
        concentracionNatural: string
        fuenteCriterio: string
        cuerpoReceptor: string
      }
    }>(vertimiento).detalleVertimiento
    assert.equal(Number(guardado.concentracionMaxima), 15)
    assert.equal(Number(guardado.concentracionNatural), 1)
    assert.equal(guardado.fuenteCriterio, 'Objetivo de calidad CAR')
    assert.equal(guardado.cuerpoReceptor, 'Rio ejemplo')

    const otro = await ContaminanteHidrico.create({
      codigo: `DBO-${Date.now()}`,
      nombre: 'Demanda bioquimica de oxigeno',
      estado: true,
    })
    const cruzado = await client
      .post('/api/v1/datos-hidricos')
      .bearerToken(token)
      .json({
        actividadId: fx.actividad.id,
        periodoId: fx.periodo.id,
        tipoRegistro: 'VERTIMIENTO',
        unidadId: fx.m3.id,
        cantidad: '1',
        detalleVertimiento: {
          contaminanteHidricoId: otro.id,
          criterioCalidadHidricoId: criterio.id,
          volumenDescarga: '1',
          unidadVolumenId: fx.m3.id,
          concentracionEfluente: '10',
          unidadConcentracionId: fx.mgL.id,
        },
      })
    cruzado.assertStatus(422)
  })

  test('10) historico compara periodos, evalua metas y genera alertas', async ({
    client,
    assert,
  }) => {
    const { token, usuario } = await prepararAdmin(client, `hidrica.meta.${Date.now()}@test.local`)
    const fx = await fixtures(usuario.id)
    const p2024 = await PeriodoMedicion.create({
      organizacionId: fx.organizacion.id,
      nombre: '2024',
      fechaInicio: DateTime.fromISO('2024-01-01'),
      fechaFin: DateTime.fromISO('2024-12-31'),
      estado: 'CERRADO',
    })
    const p2025 = await PeriodoMedicion.create({
      organizacionId: fx.organizacion.id,
      nombre: '2025',
      fechaInicio: DateTime.fromISO('2025-01-01'),
      fechaFin: DateTime.fromISO('2025-12-31'),
      estado: 'CERRADO',
    })
    const calculo = (periodoId: number, total: string) =>
      CalculoHidrico.create({
        organizacionId: fx.organizacion.id,
        sedeId: fx.sede.id,
        periodoId,
        versionId: fx.version.id,
        usuarioId: usuario.id,
        ambito: 'SEDE',
        estado: 'CALCULADO',
        totalHuella: total,
        fechaCalculo: DateTime.now(),
      })
    await calculo(p2024.id, '1000')
    await calculo(p2025.id, '950')
    await calculo(fx.periodo.id, '700')

    const meta = (periodoId: number, porcentajeReduccion: number) =>
      client
        .post('/api/v1/seguimiento-hidrico/metas')
        .bearerToken(token)
        .json({ sedeId: fx.sede.id, periodoId, porcentajeReduccion })
    ;(await meta(p2025.id, 10)).assertStatus(200)
    ;(await meta(fx.periodo.id, 20)).assertStatus(200)
    ;(await meta(fx.periodo.id, 5)).assertStatus(409)

    const res = await client
      .get('/api/v1/seguimiento-hidrico')
      .qs({ organizacionId: fx.organizacion.id, sedeId: fx.sede.id })
      .bearerToken(token)
    res.assertStatus(200)
    const body = data<{
      series: {
        puntos: {
          periodoNombre: string
          variacion: { tendencia: string; porcentaje: number } | null
          meta: { estado: string; objetivo: number } | null
        }[]
      }[]
      alertas: { nivel: string; tipo: string }[]
    }>(res)
    const puntos = body.series[0].puntos
    assert.deepEqual(
      puntos.map((p) => p.periodoNombre),
      ['2024', '2025', '2026']
    )
    assert.equal(puntos[1].variacion?.tendencia, 'BAJO')
    assert.equal(puntos[1].variacion?.porcentaje, -5)
    assert.equal(puntos[1].meta?.estado, 'NO_CUMPLIDA')
    assert.equal(puntos[1].meta?.objetivo, 900)
    assert.equal(puntos[2].meta?.estado, 'EN_CURSO')
    assert.isTrue(body.alertas.some((a) => a.tipo === 'META' && a.nivel === 'peligro'))
    assert.isTrue(body.alertas.some((a) => a.tipo === 'VARIACION' && a.nivel === 'exito'))

    const metas = await client
      .get('/api/v1/seguimiento-hidrico/metas')
      .qs({ organizacionId: fx.organizacion.id })
      .bearerToken(token)
    metas.assertStatus(200)
    assert.lengthOf(data<unknown[]>(metas), 2)
  })
})

import CalculoHidrico from '#models/calculo_hidrico'
import ComponenteHidrico from '#models/componente_hidrico'
import DatoHidrico from '#models/dato_hidrico'
import DatoHidricoProducto from '#models/dato_hidrico_producto'
import FactorHidricoProducto from '#models/factor_hidrico_producto'
import MetodologiaVersion from '#models/metodologia_version'
import Organizacion from '#models/organizacion'
import PeriodoMedicion from '#models/periodo_medicion'
import ResultadoHidrico from '#models/resultado_hidrico'
import ResultadoHidricoDetalle from '#models/resultado_hidrico_detalle'
import Sede from '#models/sede'
import UnidadMedida from '#models/unidad_medida'
import { limpiar } from '#services/catalogo_reglas'
import { rethrowDatabaseError } from '#services/database_error'
import {
  exigirAccesoOrganizacion,
  obtenerOrganizacionesAutorizadas,
} from '#services/access_control'
import CalculoHuellaAzulService from '#services/hidrica/calculo_huella_azul_service'
import CalculoHuellaGrisService from '#services/hidrica/calculo_huella_gris_service'
import CalculoHuellaProductoService from '#services/hidrica/calculo_huella_producto_service'
import CalculoHuellaVerdeService from '#services/hidrica/calculo_huella_verde_service'
import ConversionHidricaService from '#services/hidrica/conversion_hidrica_service'
import { maxHidrico, sumarHidrico } from '#services/hidrica/decimal_hidrico'
import { Exception } from '@adonisjs/core/exceptions'
import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'
import { createHash } from 'node:crypto'

const VERSION_MOTOR = 'hidrica-1.0.0'

type CrearPayload = {
  organizacionId: number
  periodoId: number
  versionId: number
  sedeId?: number | null
  ambito?: 'SEDE' | 'ORGANIZACION'
  observacion?: string | null
  datoHidricoIds?: number[]
  datoHidricoProductoIds?: number[]
}

type BalanceAcumulado = {
  extraida: string
  consumida: string
  retornada: string
  retornosValidos: string
  reutilizada: string
}

function conDetalle() {
  return CalculoHidrico.query()
    .preload('organizacion')
    .preload('sede')
    .preload('periodo')
    .preload('version', (v) => v.preload('metodologia'))
    .preload('unidadResultado')
    .preload('resultados', (r) =>
      r
        .preload('componenteHidrico')
        .preload('unidad')
        .preload('actividad')
        .preload('detalles')
        .preload('datoHidricoProducto', (d) => d.preload('producto'))
    )
}

function hashEntrada(payload: {
  organizacionId: number
  periodoId: number
  versionId: number
  sedeId: number | null
  datoIds: number[]
  productoIds: number[]
}) {
  const base = JSON.stringify({
    org: payload.organizacionId,
    periodo: payload.periodoId,
    version: payload.versionId,
    sede: payload.sedeId,
    datos: [...payload.datoIds].sort((a, b) => a - b),
    productos: [...payload.productoIds].sort((a, b) => a - b),
    motor: VERSION_MOTOR,
  })
  return createHash('sha256').update(base).digest('hex')
}

export default class CalculoHidricoService {
  private readonly verde = new CalculoHuellaVerdeService()
  private readonly azul = new CalculoHuellaAzulService()
  private readonly gris = new CalculoHuellaGrisService()
  private readonly producto = new CalculoHuellaProductoService()
  private readonly conversion = new ConversionHidricaService()

  async list(
    usuarioId: number,
    filtros: { organizacionId?: number; periodoId?: number; sedeId?: number } = {}
  ) {
    const organizaciones = await obtenerOrganizacionesAutorizadas(usuarioId)
    const consulta = conDetalle().orderBy('id', 'desc').limit(100)

    if (organizaciones !== null) {
      consulta.whereIn('organizacionId', organizaciones)
    }
    if (filtros.organizacionId) {
      await exigirAccesoOrganizacion(usuarioId, filtros.organizacionId)
      consulta.where('organizacionId', filtros.organizacionId)
    }
    if (filtros.periodoId) consulta.where('periodoId', filtros.periodoId)
    if (filtros.sedeId) consulta.where('sedeId', filtros.sedeId)
    return consulta
  }

  async show(id: number, usuarioId: number) {
    const organizaciones = await obtenerOrganizacionesAutorizadas(usuarioId)
    const consulta = conDetalle().where('id', id)
    if (organizaciones !== null) consulta.whereIn('organizacionId', organizaciones)
    const calculo = await consulta.first()
    if (!calculo) {
      throw new Exception('El cálculo hídrico no existe', { status: 404, code: 'E_NOT_FOUND' })
    }
    return calculo
  }

  async opciones(usuarioId: number, organizacionId: number) {
    await exigirAccesoOrganizacion(usuarioId, organizacionId)
    const organizacion = await Organizacion.find(organizacionId)
    if (!organizacion?.estado) {
      throw new Exception('La organización no existe o está inactiva', {
        status: 404,
        code: 'E_NOT_FOUND',
      })
    }

    const [periodos, sedes, versiones] = await Promise.all([
      PeriodoMedicion.query()
        .where('organizacionId', organizacionId)
        .whereNot('estado', 'BLOQUEADO')
        .orderBy('fechaInicio', 'desc'),
      Sede.query()
        .where('organizacionId', organizacionId)
        .where('estado', true)
        .orderBy('nombre', 'asc'),
      MetodologiaVersion.query()
        .where('estado', true)
        .whereHas('metodologia', (metodologia) => {
          metodologia.where('tipo', 'HIDRICA').where('estado', true)
        })
        .preload('metodologia')
        .orderBy('fechaInicioVigencia', 'desc'),
    ])

    return { periodos, sedes, versiones }
  }

  async create(usuarioId: number, payload: CrearPayload) {
    await exigirAccesoOrganizacion(usuarioId, payload.organizacionId)

    const organizacion = await Organizacion.find(payload.organizacionId)
    if (!organizacion?.estado) {
      throw new Exception('La organización no existe o está inactiva', {
        status: 404,
        code: 'E_NOT_FOUND',
      })
    }

    const periodo = await PeriodoMedicion.find(payload.periodoId)
    if (!periodo || periodo.organizacionId !== payload.organizacionId) {
      throw new Exception('El periodo no pertenece a la organización', {
        status: 422,
        code: 'E_VALIDATION',
      })
    }

    const version = await MetodologiaVersion.query()
      .where('id', payload.versionId)
      .where('estado', true)
      .preload('metodologia')
      .first()
    if (!version?.metodologia?.estado || version.metodologia.tipo !== 'HIDRICA') {
      throw new Exception('La versión metodológica hídrica no existe o está inactiva', {
        status: 422,
        code: 'E_VALIDATION',
      })
    }
    if (
      version.fechaInicioVigencia > periodo.fechaFin ||
      (version.fechaFinVigencia && version.fechaFinVigencia < periodo.fechaInicio)
    ) {
      throw new Exception(
        'La versión metodológica no está vigente durante el periodo seleccionado',
        { status: 422, code: 'E_VALIDATION' }
      )
    }

    const ambito = payload.ambito ?? (payload.sedeId ? 'SEDE' : 'ORGANIZACION')
    let sedeId: number | null = payload.sedeId ?? null
    if (ambito === 'SEDE') {
      if (!sedeId) {
        throw new Exception('El ámbito SEDE requiere id_sede', {
          status: 422,
          code: 'E_VALIDATION',
        })
      }
      const sede = await Sede.find(sedeId)
      if (!sede || sede.organizacionId !== payload.organizacionId) {
        throw new Exception('La sede no pertenece a la organización', {
          status: 422,
          code: 'E_VALIDATION',
        })
      }
    } else {
      sedeId = null
    }

    const unidadM3 = await this.conversion.unidadPorSimbolo('m³')
    let unidadKgM3 = await UnidadMedida.query()
      .where('codigo', 'UM-KG-M3-C')
      .where('estado', true)
      .first()
    if (!unidadKgM3) {
      unidadKgM3 = await UnidadMedida.query()
        .where('simbolo', 'kg/m³')
        .where('estado', true)
        .first()
    }
    if (!unidadKgM3) {
      throw new Exception('Falta la unidad kg/m³ para concentraciones', {
        status: 422,
        code: 'E_VALIDATION',
      })
    }

    let componentes = await ComponenteHidrico.query().where('estado', true)
    if (!componentes.some((c) => c.codigo === 'TOTAL')) {
      const existente = await ComponenteHidrico.findBy('codigo', 'TOTAL')
      if (!existente) {
        await ComponenteHidrico.create({
          codigo: 'TOTAL',
          nombre: 'Huella hídrica total (sin desglose)',
          descripcion:
            'Factor o resultado solo con valor total; no inventa verde/azul/gris',
          estado: true,
        })
      } else if (!existente.estado) {
        existente.estado = true
        await existente.save()
      }
      componentes = await ComponenteHidrico.query().where('estado', true)
    }
    const idPorCodigo = new Map(componentes.map((c) => [c.codigo, c.id]))

    const datosQuery = DatoHidrico.query()
      .where('periodoId', payload.periodoId)
      .whereIn('estadoRegistro', ['REGISTRADO', 'VALIDADO'])
      .whereHas('actividad', (actividad) => {
        actividad.whereHas('proceso', (proceso) => {
          proceso.whereHas('sede', (sede) => {
            sede.where('organizacionId', payload.organizacionId)
            if (sedeId) sede.where('id', sedeId)
          })
        })
      })
      .preload('detalleCultivo')
      .preload('detalleBalance')
      .preload('detalleVertimiento')
      .preload('actividad')

    // Si el cliente envía el array (aunque vacío), acota a esa selección.
    // Array vacío = no usar datos de ese tipo (evita arrastrar demos viejos del periodo).
    if (Array.isArray(payload.datoHidricoIds)) {
      if (!payload.datoHidricoIds.length) {
        datosQuery.whereRaw('1 = 0')
      } else {
        datosQuery.whereIn('id', payload.datoHidricoIds)
      }
    }
    const datos = await datosQuery

    const productosQuery = DatoHidricoProducto.query()
      .where('organizacionId', payload.organizacionId)
      .where('periodoId', payload.periodoId)
      .whereIn('estadoRegistro', ['REGISTRADO', 'VALIDADO'])
      .preload('factor', (f) => f.preload('unidadFuncional').preload('unidadFactor'))
      .preload('producto')
    if (sedeId) productosQuery.where((q) => q.where('sedeId', sedeId).orWhereNull('sedeId'))
    if (Array.isArray(payload.datoHidricoProductoIds)) {
      if (!payload.datoHidricoProductoIds.length) {
        productosQuery.whereRaw('1 = 0')
      } else {
        productosQuery.whereIn('id', payload.datoHidricoProductoIds)
      }
    }
    const datosProducto = await productosQuery

    const hash = hashEntrada({
      organizacionId: payload.organizacionId,
      periodoId: payload.periodoId,
      versionId: payload.versionId,
      sedeId,
      datoIds: datos.map((d) => d.id),
      productoIds: datosProducto.map((d) => d.id),
    })

    const existente = await CalculoHidrico.query()
      .where('organizacionId', payload.organizacionId)
      .where('periodoId', payload.periodoId)
      .where('hashEntrada', hash)
      .if(sedeId, (q) => q.where('sedeId', sedeId!))
      .if(!sedeId, (q) => q.whereNull('sedeId'))
      .first()
    if (existente) {
      return this.show(existente.id, usuarioId)
    }

    const fechaRef = periodo.fechaFin
    const balance: BalanceAcumulado = {
      extraida: '0',
      consumida: '0',
      retornada: '0',
      retornosValidos: '0',
      reutilizada: '0',
    }

    type Linea = {
      actividadId: number | null
      componenteId: number
      modalidad: 'DIRECTO' | 'INDIRECTO'
      valor: string
      datoHidricoId?: number
      datoHidricoProductoId?: number
      formula: string
      variables: Record<string, string | number | boolean | null>
      fuente?: string | null
      cantidadOriginal?: string
      unidadOriginalId?: number
    }

    const lineas: Linea[] = []
    const factoresUsados = new Map<
      number,
      {
        verde: string | null
        azul: string | null
        gris: string | null
        total: string | null
        fuente: string
      }
    >()
    const pendientes: string[] = []

    for (const dato of datos) {
      if (dato.tipoRegistro === 'CULTIVO' && dato.detalleCultivo) {
        const r = await this.verde.calcular(dato.detalleCultivo)
        if (r.pendiente) {
          pendientes.push(`Dato ${dato.id}: ${r.motivoPendiente}`)
          continue
        }
        const componenteId = idPorCodigo.get('VERDE')
        if (!componenteId) continue
        lineas.push({
          actividadId: dato.actividadId,
          componenteId,
          modalidad: 'DIRECTO',
          valor: r.valorM3,
          datoHidricoId: dato.id,
          formula: r.formula,
          variables: r.variables,
          cantidadOriginal: dato.cantidad,
          unidadOriginalId: dato.unidadId,
        })
      }

      if (dato.tipoRegistro === 'BALANCE' && dato.detalleBalance) {
        const r = await this.azul.calcular(dato.detalleBalance, unidadM3.id)
        if (r.pendiente) {
          pendientes.push(`Dato ${dato.id}: ${r.motivoPendiente}`)
          continue
        }
        balance.extraida = sumarHidrico(balance.extraida, r.balance.extraida)
        balance.consumida = sumarHidrico(balance.consumida, r.balance.consumida)
        balance.retornada = sumarHidrico(balance.retornada, r.balance.retornada)
        balance.retornosValidos = sumarHidrico(balance.retornosValidos, r.balance.retornosValidos)
        balance.reutilizada = sumarHidrico(balance.reutilizada, r.balance.reutilizada)

        const componenteId = idPorCodigo.get('AZUL')
        if (!componenteId) continue
        lineas.push({
          actividadId: dato.actividadId,
          componenteId,
          modalidad: 'DIRECTO',
          valor: r.valorM3,
          datoHidricoId: dato.id,
          formula: r.formula,
          variables: r.variables as Record<string, string | number | boolean | null>,
          cantidadOriginal: dato.cantidad,
          unidadOriginalId: dato.unidadId,
        })
      }

      if (dato.tipoRegistro === 'VERTIMIENTO' && dato.detalleVertimiento) {
        const r = await this.gris.calcular(dato.detalleVertimiento, unidadM3.id, unidadKgM3.id)
        if (r.pendiente) {
          pendientes.push(`Dato ${dato.id}: ${r.motivoPendiente}`)
          continue
        }
        const componenteId = idPorCodigo.get('GRIS')
        if (!componenteId) continue
        lineas.push({
          actividadId: dato.actividadId,
          componenteId,
          modalidad: 'DIRECTO',
          valor: r.valorM3,
          datoHidricoId: dato.id,
          formula: r.formula,
          variables: r.variables,
          cantidadOriginal: dato.cantidad,
          unidadOriginalId: dato.unidadId,
        })
      }
    }

    for (const datoProd of datosProducto) {
      let factor: FactorHidricoProducto | null = datoProd.factor ?? null
      if (!factor && datoProd.factorHidricoProductoId) {
        factor = await FactorHidricoProducto.find(datoProd.factorHidricoProductoId)
      }
      if (!factor) {
        pendientes.push(`Producto ${datoProd.id}: sin factor hídrico documentado`)
        continue
      }
      const r = await this.producto.calcular(datoProd, factor, unidadM3.id, fechaRef)
      factoresUsados.set(factor.id, {
        verde: factor.factorVerde,
        azul: factor.factorAzul,
        gris: factor.factorGris,
        total: factor.factorTotal,
        fuente: factor.fuenteBibliografica,
      })

      for (const comp of r.componentes) {
        if (!comp.disponible || comp.valorM3 === null) continue
        if (comp.componente === 'TOTAL') {
          const hayDesglose = r.componentes.some(
            (c) => c.componente !== 'TOTAL' && c.disponible
          )
          if (hayDesglose) continue
          const componenteId = idPorCodigo.get('TOTAL')
          if (!componenteId) continue
          lineas.push({
            actividadId: null,
            componenteId,
            modalidad: 'INDIRECTO',
            valor: comp.valorM3,
            datoHidricoProductoId: datoProd.id,
            formula: `${comp.formula} (total sin desglose)`,
            variables: {
              advertencia: r.advertencia,
              factorId: factor.id,
              anioReferencia: r.anioReferencia,
              sinDesglose: true,
            },
            fuente: r.fuente,
            cantidadOriginal: datoProd.cantidad,
            unidadOriginalId: datoProd.unidadId,
          })
          continue
        }
        const componenteId = idPorCodigo.get(comp.componente)
        if (!componenteId) continue
        lineas.push({
          actividadId: null,
          componenteId,
          modalidad: 'INDIRECTO',
          valor: comp.valorM3,
          datoHidricoProductoId: datoProd.id,
          formula: r.advertencia ? `${comp.formula}. ${r.advertencia}` : comp.formula,
          variables: {
            factorId: factor.id,
            advertencia: r.advertencia,
            anioReferencia: r.anioReferencia,
          },
          fuente: r.fuente,
          cantidadOriginal: datoProd.cantidad,
          unidadOriginalId: datoProd.unidadId,
        })
      }
    }

    if (!lineas.length) {
      throw new Exception(
        pendientes.length
          ? `No hay registros calculables. Pendientes: ${pendientes.join('; ')}`
          : 'No hay datos hídricos válidos para calcular',
        { status: 422, code: 'E_VALIDATION' }
      )
    }

    let totalVerde = '0'
    let totalAzul = '0'
    let totalGris = '0'
    let totalIndirecto = '0'
    const verdeId = idPorCodigo.get('VERDE')
    const azulId = idPorCodigo.get('AZUL')
    const grisId = idPorCodigo.get('GRIS')
    /** WFN: por actividad, la gris es el máximo entre contaminantes; luego se suma entre actividades. */
    const grisCriticoPorActividad = new Map<string, { valor: string; lineaIndex: number }>()

    lineas.forEach((linea, indice) => {
      if (linea.modalidad === 'INDIRECTO') {
        totalIndirecto = sumarHidrico(totalIndirecto, linea.valor)
      }
      if (linea.componenteId === verdeId && linea.modalidad === 'DIRECTO') {
        totalVerde = sumarHidrico(totalVerde, linea.valor)
      }
      if (linea.componenteId === azulId && linea.modalidad === 'DIRECTO') {
        totalAzul = sumarHidrico(totalAzul, linea.valor)
      }
      if (linea.componenteId === grisId && linea.modalidad === 'DIRECTO') {
        const clave = String(linea.actividadId ?? `dato-${linea.datoHidricoId ?? indice}`)
        const actual = grisCriticoPorActividad.get(clave)
        if (!actual || maxHidrico(linea.valor, actual.valor) === linea.valor) {
          grisCriticoPorActividad.set(clave, { valor: linea.valor, lineaIndex: indice })
        }
      }
    })

    for (const { valor, lineaIndex } of grisCriticoPorActividad.values()) {
      totalGris = sumarHidrico(totalGris, valor)
      lineas[lineaIndex].variables = {
        ...lineas[lineaIndex].variables,
        contaminanteCritico: true,
      }
    }

    for (const [indice, linea] of lineas.entries()) {
      if (linea.componenteId !== grisId || linea.modalidad !== 'DIRECTO') continue
      if (linea.variables.contaminanteCritico) continue
      const clave = String(linea.actividadId ?? `dato-${linea.datoHidricoId ?? indice}`)
      const critico = grisCriticoPorActividad.get(clave)
      lineas[indice].variables = {
        ...linea.variables,
        contaminanteCritico: false,
        valorCriticoActividad: critico?.valor ?? null,
      }
    }

    const consumoFisico = sumarHidrico(totalVerde, totalAzul)
    // total_huella = consumo físico + gris directo + indirecto (definición explícita; NO es consumo físico)
    const totalHuella = sumarHidrico(sumarHidrico(consumoFisico, totalGris), totalIndirecto)

    try {
      // Igual que carbono: guardar dentro de la trx y solo después hacer show().
      // Si show() corre antes del commit, otra conexión no ve la fila → 404 falso.
      const calculo = await db.transaction(async (trx) => {
        const creado = await CalculoHidrico.create(
          {
            organizacionId: payload.organizacionId,
            sedeId,
            periodoId: payload.periodoId,
            versionId: payload.versionId,
            usuarioId,
            ambito,
            fechaCalculo: DateTime.utc(),
            estado: 'CALCULADO',
            totalHuella,
            totalConsumoFisico: consumoFisico,
            totalVerde,
            totalAzul,
            totalGris,
            totalIndirecto,
            unidadResultadoId: unidadM3.id,
            hashEntrada: hash,
            versionMotor: VERSION_MOTOR,
            observacion: [
              limpiar(payload.observacion),
              pendientes.length ? `Pendientes: ${pendientes.join('; ')}` : null,
              `Balance: extraída=${balance.extraida} consumida=${balance.consumida} retornada=${balance.retornada} válidos=${balance.retornosValidos} reutilizada=${balance.reutilizada}`,
            ]
              .filter(Boolean)
              .join(' | '),
          },
          { client: trx }
        )

        creado.useTransaction(trx)
        if (datos.length) {
          await creado.related('datos').attach(datos.map((d) => d.id))
        }
        if (datosProducto.length) {
          await creado.related('datosProducto').attach(datosProducto.map((d) => d.id))
        }
        if (factoresUsados.size) {
          const pivot: Record<number, Record<string, string | null>> = {}
          for (const [factorId, vals] of factoresUsados) {
            pivot[factorId] = {
              factor_verde_aplicado: vals.verde,
              factor_azul_aplicado: vals.azul,
              factor_gris_aplicado: vals.gris,
              factor_total_aplicado: vals.total,
              fuente_aplicada: vals.fuente,
            }
          }
          await creado.related('factores').attach(pivot)
        }

        for (const linea of lineas) {
          const resultado = await ResultadoHidrico.create(
            {
              calculoHidricoId: creado.id,
              actividadId: linea.actividadId,
              componenteHidricoId: linea.componenteId,
              unidadId: unidadM3.id,
              valor: linea.valor,
              modalidad: linea.modalidad,
              datoHidricoId: linea.datoHidricoId ?? null,
              datoHidricoProductoId: linea.datoHidricoProductoId ?? null,
              formula: linea.formula,
              versionMetodologica: version.numeroVersion || String(version.id),
              fuenteMetodologica: linea.fuente ?? null,
              cantidadOriginal: linea.cantidadOriginal ?? null,
              unidadOriginalId: linea.unidadOriginalId ?? null,
              cantidadConvertida: linea.valor,
              unidadConvertidaId: unidadM3.id,
            },
            { client: trx }
          )
          await ResultadoHidricoDetalle.create(
            {
              resultadoHidricoId: resultado.id,
              formula: linea.formula,
              variables: linea.variables,
              parametrosAplicados: {
                versionMotor: VERSION_MOTOR,
                versionMetodologica: version.numeroVersion || String(version.id),
                unidadResultado: 'm³',
                anioReferencia: linea.variables.anioReferencia ?? null,
                fuente: linea.fuente ?? null,
              },
              factorAplicado: linea.variables.factorId
                ? {
                    id: linea.variables.factorId,
                    anioReferencia: linea.variables.anioReferencia ?? null,
                    fuente: linea.fuente ?? null,
                  }
                : null,
              conversion: { unidadResultado: 'm³' },
              notas: linea.variables.advertencia
                ? String(linea.variables.advertencia)
                : null,
            },
            { client: trx }
          )
        }

        return creado
      })

      return await this.show(calculo.id, usuarioId)
    } catch (error) {
      if ((error as { code?: string }).code === '23505') {
        const duplicado = await CalculoHidrico.query()
          .where('organizacionId', payload.organizacionId)
          .where('periodoId', payload.periodoId)
          .where('hashEntrada', hash)
          .if(sedeId, (q) => q.where('sedeId', sedeId!))
          .if(!sedeId, (q) => q.whereNull('sedeId'))
          .first()
        if (duplicado) return this.show(duplicado.id, usuarioId)
      }
      rethrowDatabaseError(error, 'No se pudo ejecutar el cálculo hídrico')
    }
  }
}

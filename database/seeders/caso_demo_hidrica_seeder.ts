import Actividad from '#models/actividad'
import ComponenteHidrico from '#models/componente_hidrico'
import ContaminanteHidrico from '#models/contaminante_hidrico'
import DatoHidrico from '#models/dato_hidrico'
import DatoHidricoProducto from '#models/dato_hidrico_producto'
import DetalleBalanceHidrico from '#models/detalle_balance_hidrico'
import DetalleCultivoHidrico from '#models/detalle_cultivo_hidrico'
import DetalleVertimientoHidrico from '#models/detalle_vertimiento_hidrico'
import FactorHidricoProducto from '#models/factor_hidrico_producto'
import Metodologia from '#models/metodologia'
import MetodologiaVersion from '#models/metodologia_version'
import Organizacion from '#models/organizacion'
import PeriodoMedicion from '#models/periodo_medicion'
import Proceso from '#models/proceso'
import ProductoHidrico from '#models/producto_hidrico'
import Sede from '#models/sede'
import UnidadMedida from '#models/unidad_medida'
import Usuario from '#models/usuario'
import { BaseSeeder } from '@adonisjs/lucid/seeders'
import { DateTime } from 'luxon'

/**
 * Metodología WFN + caso demo del documento (7200 / 3300 / ~714.28 / 24.97).
 *
 * node ace db:seed --files=database/seeders/caso_demo_hidrica_seeder.ts
 */
export default class CasoDemoHidricaSeeder extends BaseSeeder {
  async run() {
    for (const item of [
      ['VERDE', 'Huella hídrica verde'],
      ['AZUL', 'Huella hídrica azul'],
      ['GRIS', 'Huella hídrica gris'],
      ['TOTAL', 'Huella hídrica total (sin desglose)'],
    ] as const) {
      await ComponenteHidrico.updateOrCreate(
        { codigo: item[0] },
        { codigo: item[0], nombre: item[1], descripcion: item[1], estado: true }
      )
    }

    const unidad = async (
      codigo: string,
      nombre: string,
      simbolo: string,
      magnitud: string,
      factorBase: string
    ) => {
      const existente =
        (await UnidadMedida.findBy('codigo', codigo)) ??
        (await UnidadMedida.findBy('simbolo', simbolo))
      if (existente) {
        existente.estado = true
        await existente.save()
        return existente
      }
      return UnidadMedida.create({
        codigo,
        nombre,
        simbolo,
        magnitud,
        factorBase,
        estado: true,
      })
    }

    const ha = await unidad('UM-HA', 'Hectárea', 'ha', 'Área', '10000')
    const m3 = await unidad('UM-M3', 'Metro cúbico', 'm³', 'Volumen', '1000')
    const litro = await unidad('UM-L', 'Litro', 'L', 'Volumen', '1')
    const kg = await unidad('UM-KG', 'Kilogramo', 'kg', 'Masa', '1')
    const mgL = await unidad('UM-MG-L', 'Miligramo por litro', 'mg/L', 'Concentración', '0.001')
    await unidad('UM-KG-M3-C', 'Kilogramo por metro cúbico (conc.)', 'kg/m³', 'Concentración', '1')
    await unidad('UM-UG-L', 'Microgramo por litro', 'µg/L', 'Concentración', '0.000001')
    await unidad('UM-KG-HA', 'Kilogramo por hectárea', 'kg/ha', 'Rendimiento agrícola', '1')
    await unidad('UM-T-HA', 'Tonelada por hectárea', 't/ha', 'Rendimiento agrícola', '1000')

    const contaminante = await ContaminanteHidrico.updateOrCreate(
      { codigo: 'DQO' },
      { codigo: 'DQO', nombre: 'Demanda química de oxígeno', estado: true }
    )

    let metodologia = await Metodologia.findBy('codigo', 'WFN')
    if (!metodologia) {
      metodologia = await Metodologia.create({
        codigo: 'WFN',
        nombre: 'Water Footprint Network',
        tipo: 'HIDRICA',
        descripcion: 'Manual de evaluación de la huella hídrica (Hoekstra et al.)',
        entidadFuente: 'Water Footprint Network',
        estado: true,
      })
    } else {
      metodologia.tipo = 'HIDRICA'
      metodologia.estado = true
      metodologia.nombre = 'Water Footprint Network'
      await metodologia.save()
    }

    let version = await MetodologiaVersion.query()
      .where('metodologiaId', metodologia.id)
      .where('numeroVersion', '1.0')
      .first()
    if (!version) {
      version = await MetodologiaVersion.create({
        metodologiaId: metodologia.id,
        numeroVersion: '1.0',
        fechaInicioVigencia: DateTime.fromISO('2020-01-01'),
        fechaFinVigencia: null,
        descripcion: 'Versión de referencia para el módulo hídrico',
        referenciaDocumental: 'Water Footprint Assessment Manual',
        estado: true,
      })
    } else {
      version.estado = true
      await version.save()
    }

    const organizacion =
      (await Organizacion.query().where('estado', true).orderBy('id', 'asc').first()) ??
      (() => {
        throw new Error('No hay organización. Corre territorio_seeder o crea una.')
      })()

    const operador = await Usuario.findBy('email', 'operador.hidrica@huellacarbono.local')
    if (operador) {
      organizacion.usuarioId = operador.id
      await organizacion.save()
    }

    let sede = await Sede.query()
      .where('organizacionId', organizacion.id)
      .where('estado', true)
      .orderBy('id', 'asc')
      .first()
    if (!sede) {
      sede = await Sede.create({
        organizacionId: organizacion.id,
        nombre: 'Sede demo hídrica',
        codigo: 'HID-DEMO',
        estado: true,
      })
    }

    let proceso = await Proceso.query()
      .where('sedeId', sede.id)
      .where('estado', true)
      .orderBy('id', 'asc')
      .first()
    if (!proceso) {
      proceso = await Proceso.create({
        sedeId: sede.id,
        nombre: 'Proceso agrícola demo',
        estado: true,
      })
    }

    let actividad = await Actividad.query()
      .where('procesoId', proceso.id)
      .where('estado', true)
      .orderBy('id', 'asc')
      .first()
    if (!actividad) {
      actividad = await Actividad.create({
        procesoId: proceso.id,
        nombre: 'Cultivo de cafe',
        estado: true,
      })
    }

    let periodo = await PeriodoMedicion.query()
      .where('organizacionId', organizacion.id)
      .where('nombre', '2026-Hidríca-Demo')
      .first()
    if (!periodo) {
      periodo = await PeriodoMedicion.create({
        organizacionId: organizacion.id,
        nombre: '2026-Hidríca-Demo',
        fechaInicio: DateTime.fromISO('2026-01-01'),
        fechaFin: DateTime.fromISO('2026-12-31'),
        estado: 'ABIERTO',
      })
    }

    // Evitar duplicar el caso demo: si ya hay cultivo demo, no recrear.
    const yaHay = await DatoHidrico.query()
      .where('periodoId', periodo.id)
      .where('tipoRegistro', 'CULTIVO')
      .where('observacion', 'DEMO-WFN')
      .first()

    if (!yaHay) {
      const verde = await DatoHidrico.create({
        actividadId: actividad.id,
        periodoId: periodo.id,
        tipoRegistro: 'CULTIVO',
        unidadId: ha.id,
        cantidad: '4',
        fechaDato: DateTime.fromISO('2026-03-01'),
        observacion: 'DEMO-WFN',
        estadoRegistro: 'REGISTRADO',
        usuarioRegistroId: operador?.id ?? organizacion.usuarioId ?? 1,
      })
      await DetalleCultivoHidrico.create({
        datoHidricoId: verde.id,
        cultivo: 'Cafe',
        areaCultivada: '4',
        unidadAreaId: ha.id,
        et0: '5',
        coeficienteCultivo: '1.2',
        precipitacionEfectiva: '100',
        etVerde: '180',
        observacion: 'Ciclo productivo: 2026-I',
      })

      const azul = await DatoHidrico.create({
        actividadId: actividad.id,
        periodoId: periodo.id,
        tipoRegistro: 'BALANCE',
        unidadId: m3.id,
        cantidad: '4000',
        fechaDato: DateTime.fromISO('2026-04-01'),
        observacion: 'DEMO-WFN',
        estadoRegistro: 'REGISTRADO',
        usuarioRegistroId: operador?.id ?? organizacion.usuarioId ?? 1,
      })
      await DetalleBalanceHidrico.create({
        datoHidricoId: azul.id,
        cantidadCaptada: '4000',
        cantidadRetornada: '700',
        unidadVolumenId: m3.id,
        retornoValido: true,
        cuencaOrigen: 'Cuenca A',
        cuencaDestino: 'Cuenca A',
        lugarRetorno: 'Cuenca A',
        observacion: 'Origen: Superficial',
      })

      const gris = await DatoHidrico.create({
        actividadId: actividad.id,
        periodoId: periodo.id,
        tipoRegistro: 'VERTIMIENTO',
        unidadId: m3.id,
        cantidad: '1',
        fechaDato: DateTime.fromISO('2026-05-01'),
        observacion: 'DEMO-WFN',
        estadoRegistro: 'REGISTRADO',
        fuenteDato: 'Criterio de prueba',
        usuarioRegistroId: operador?.id ?? organizacion.usuarioId ?? 1,
      })
      await DetalleVertimientoHidrico.create({
        datoHidricoId: gris.id,
        contaminanteHidricoId: contaminante.id,
        volumenDescarga: '1',
        unidadVolumenId: m3.id,
        concentracionEfluente: '10000',
        concentracionNatural: '1',
        concentracionMaxima: '15',
        unidadConcentracionId: mgL.id,
        cargaContaminante: '10',
        cuerpoReceptor: 'Rio ejemplo',
        fuenteCriterio: 'Criterio de prueba',
        fechaCriterio: DateTime.fromISO('2026-01-01'),
      })
    }

    let producto = await ProductoHidrico.findBy('codigo', 'ARROZ-WFN')
    if (!producto) {
      producto = await ProductoHidrico.create({
        codigo: 'ARROZ-WFN',
        nombre: 'Arroz partido',
        categoria: 'ALIMENTO',
        descripcion: 'Presentación a granel (demo WFN)',
        estado: true,
      })
    }

    let factor = await FactorHidricoProducto.query()
      .where('productoHidricoId', producto.id)
      .where('estado', true)
      .first()
    if (!factor) {
      factor = await FactorHidricoProducto.create({
        productoHidricoId: producto.id,
        unidadFuncionalId: kg.id,
        unidadFactorId: litro.id,
        factorTotal: '2497',
        fuenteBibliografica: 'WFN referencia histórica global',
        anioReferencia: 2008,
        fechaInicioVigencia: DateTime.fromISO('2020-01-01'),
        fechaFinVigencia: null,
        estadoAprobacion: 'APROBADO',
        esReferenciaGlobal: true,
        estado: true,
        paisProduccion: 'Global',
        region: 'Referencia mundial',
      })
    }

    const usoExistente = await DatoHidricoProducto.query()
      .where('periodoId', periodo.id)
      .where('productoHidricoId', producto.id)
      .first()
    if (!usoExistente) {
      const usuarioRegistroId = operador?.id ?? organizacion.usuarioId
      if (!usuarioRegistroId) {
        throw new Error('Falta un usuario para registrar el uso de producto demo')
      }
      await DatoHidricoProducto.create({
        organizacionId: organizacion.id,
        sedeId: sede.id,
        periodoId: periodo.id,
        productoHidricoId: producto.id,
        factorHidricoProductoId: factor.id,
        unidadId: kg.id,
        cantidad: '10',
        paisOrigen: 'Global',
        regionOrigen: 'Referencia mundial',
        fechaDato: DateTime.fromISO('2026-06-01'),
        estadoRegistro: 'REGISTRADO',
        observacion: 'DEMO-WFN Presentación: granel',
        usuarioRegistroId,
      })
    }

    console.log('--- Caso demo WFN listo ---')
    console.log(`Metodología: ${metodologia.nombre} ${version.numeroVersion} (id versión ${version.id})`)
    console.log(`Org: ${organizacion.nombre} | Sede: ${sede.nombre} | Periodo: ${periodo.nombre}`)
    console.log(`Actividad: ${actividad.nombre}`)
    console.log('Resultados esperados al calcular:')
    console.log('  Verde 7200 m³ | Azul 3300 m³ | Consumo físico 10500 m³')
    console.log('  Gris ~714.28 m³ | Indirecto 24.97 m³ | Total ~11239.25 m³')
  }
}

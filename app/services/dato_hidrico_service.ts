import Actividad from '#models/actividad'
import ComponenteHidrico from '#models/componente_hidrico'
import ContaminanteHidrico from '#models/contaminante_hidrico'
import CriterioCalidadHidrico from '#models/criterio_calidad_hidrico'
import DatoHidrico from '#models/dato_hidrico'
import DetalleBalanceHidrico from '#models/detalle_balance_hidrico'
import DetalleCultivoHidrico from '#models/detalle_cultivo_hidrico'
import DetalleVertimientoHidrico from '#models/detalle_vertimiento_hidrico'
import Organizacion from '#models/organizacion'
import PeriodoMedicion from '#models/periodo_medicion'
import TipoAgua from '#models/tipo_agua'
import UnidadMedida from '#models/unidad_medida'
import { aFecha, exigirActivo, limpiar } from '#services/catalogo_reglas'
import { rethrowDatabaseError } from '#services/database_error'
import ConversionHidricaService from '#services/hidrica/conversion_hidrica_service'
import {
  exigirAccesoOrganizacion,
  obtenerOrganizacionesAutorizadas,
} from '#services/access_control'
import { Exception } from '@adonisjs/core/exceptions'
import app from '@adonisjs/core/services/app'
import db from '@adonisjs/lucid/services/db'
import { randomUUID } from 'node:crypto'
import { mkdir, unlink } from 'node:fs/promises'
import { join } from 'node:path'
import type { DateTime } from 'luxon'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'

const SOPORTE_DIR = 'storage/soportes-hidricos'
const SOPORTE_MIME = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/jpg',
])

/** Archivo multipart ya validado por el controlador (`request.file`). */
type ArchivoSoporte = {
  clientName: string
  size: number
  extname?: string
  type?: string
  subtype?: string
  hasErrors: boolean
  errors: { message: string }[]
  fileName?: string
  move: (
    location: string,
    options?: { name?: string; overwrite?: boolean }
  ) => Promise<unknown>
}

type DetalleCultivoPayload = {
  cultivo: string
  areaCultivada: string
  unidadAreaId: number
  et0?: string | null
  coeficienteCultivo?: string | null
  precipitacionEfectiva?: string | null
  etVerde?: string | null
  rendimiento?: string | null
  unidadRendimientoId?: number | null
  fechaInicioCiclo?: string | null
  fechaFinCiclo?: string | null
  observacion?: string | null
}

type DetalleBalancePayload = {
  cantidadCaptada?: string | null
  cantidadEvaporada?: string | null
  cantidadIncorporada?: string | null
  cantidadRetornada?: string | null
  unidadVolumenId: number
  lugarRetorno?: string | null
  cuencaOrigen?: string | null
  cuencaDestino?: string | null
  retornoValido?: boolean
  esReutilizacion?: boolean
  observacion?: string | null
}

type DetalleVertimientoPayload = {
  contaminanteHidricoId: number
  criterioCalidadHidricoId?: number | null
  volumenDescarga: string
  unidadVolumenId: number
  concentracionEfluente: string
  concentracionNatural?: string | null
  concentracionMaxima?: string | null
  unidadConcentracionId: number
  cuerpoReceptor?: string | null
  fuenteCriterio?: string | null
  fechaCriterio?: string | null
  cargaContaminante?: string | null
  observacion?: string | null
}

type CrearPayload = {
  actividadId: number
  periodoId: number
  tipoRegistro: 'CULTIVO' | 'BALANCE' | 'VERTIMIENTO' | 'GENERICO'
  tipoAguaId?: number | null
  componenteHidricoId?: number | null
  unidadId: number
  cantidad: string
  fechaDato?: string | null
  fuenteDato?: string | null
  observacion?: string | null
  detalleCultivo?: DetalleCultivoPayload
  detalleBalance?: DetalleBalancePayload
  detalleVertimiento?: DetalleVertimientoPayload
}

type ActualizarPayload = Partial<CrearPayload> & { estadoRegistro?: string }

function conDetalle() {
  return DatoHidrico.query()
    .preload('actividad', (actividad) => actividad.preload('proceso', (p) => p.preload('sede')))
    .preload('periodo')
    .preload('tipoAgua')
    .preload('componenteHidrico')
    .preload('unidad')
    .preload('unidadNormalizada')
    .preload('detalleCultivo', (d) => d.preload('unidadArea').preload('unidadRendimiento'))
    .preload('detalleBalance', (d) => d.preload('unidadVolumen'))
    .preload('detalleVertimiento', (d) =>
      d.preload('contaminante').preload('criterio').preload('unidadVolumen').preload('unidadConcentracion')
    )
}

function fechaDentroDelPeriodo(fecha: DateTime | null, periodo: PeriodoMedicion) {
  if (!fecha) return
  const dia = fecha.toISODate()
  const inicio = periodo.fechaInicio.toISODate()
  const fin = periodo.fechaFin.toISODate()
  if (!dia || !inicio || !fin || dia < inicio || dia > fin) {
    throw new Exception('La fecha del dato tiene que caer dentro del periodo', {
      status: 422,
      code: 'E_VALIDATION',
    })
  }
}

async function periodoDeOrganizacion(periodoId: number, usuarioId: number) {
  const periodo = await PeriodoMedicion.find(periodoId)
  if (!periodo) {
    throw new Exception('El periodo no existe', { status: 404, code: 'E_NOT_FOUND' })
  }
  await exigirAccesoOrganizacion(usuarioId, periodo.organizacionId)
  return periodo
}

async function actividadDeLaOrganizacion(
  actividadId: number,
  organizacionId: number,
  sedeId?: number | null
) {
  const consulta = Actividad.query()
    .where('id', actividadId)
    .where('estado', true)
    .whereHas('proceso', (proceso) => {
      proceso.where('estado', true).whereHas('sede', (sede) => {
        sede.where('organizacionId', organizacionId).where('estado', true)
        if (sedeId) sede.where('id', sedeId)
      })
    })
    .preload('proceso', (p) => p.preload('sede'))

  const actividad = await consulta.first()
  if (actividad) return actividad

  const existe = await Actividad.find(actividadId)
  if (!existe) {
    throw new Exception('La actividad no existe', { status: 404, code: 'E_NOT_FOUND' })
  }
  if (!existe.estado) {
    throw new Exception('La actividad está inactiva', { status: 409, code: 'E_CONFLICT' })
  }
  throw new Exception('La actividad no pertenece a la organización o sede indicada', {
    status: 422,
    code: 'E_VALIDATION',
  })
}

async function guardarDetalles(
  datoId: number,
  tipo: CrearPayload['tipoRegistro'],
  payload: CrearPayload | ActualizarPayload,
  trx: TransactionClientContract
) {
  if (tipo === 'CULTIVO') {
    if (!payload.detalleCultivo) {
      throw new Exception('El registro de cultivo requiere detalleCultivo', {
        status: 422,
        code: 'E_VALIDATION',
      })
    }
    await exigirActivo(
      'unidad_medida',
      'id_unidad',
      payload.detalleCultivo.unidadAreaId,
      'La unidad de área no existe',
      'La unidad de área está inactiva'
    )
    const existenteCultivo = await DetalleCultivoHidrico.query({ client: trx })
      .where('datoHidricoId', datoId)
      .first()
    const cultivo = existenteCultivo ?? new DetalleCultivoHidrico()
    cultivo.useTransaction(trx)
    cultivo.merge({
      datoHidricoId: datoId,
      cultivo: payload.detalleCultivo.cultivo.trim(),
      areaCultivada: payload.detalleCultivo.areaCultivada,
      unidadAreaId: payload.detalleCultivo.unidadAreaId,
      et0: payload.detalleCultivo.et0 ?? null,
      coeficienteCultivo: payload.detalleCultivo.coeficienteCultivo ?? null,
      precipitacionEfectiva: payload.detalleCultivo.precipitacionEfectiva ?? null,
      etVerde: payload.detalleCultivo.etVerde ?? null,
      rendimiento: payload.detalleCultivo.rendimiento ?? null,
      unidadRendimientoId: payload.detalleCultivo.unidadRendimientoId ?? null,
      fechaInicioCiclo: payload.detalleCultivo.fechaInicioCiclo
        ? aFecha(payload.detalleCultivo.fechaInicioCiclo)
        : null,
      fechaFinCiclo: payload.detalleCultivo.fechaFinCiclo
        ? aFecha(payload.detalleCultivo.fechaFinCiclo)
        : null,
      observacion: limpiar(payload.detalleCultivo.observacion) ?? null,
    })
    await cultivo.save()
  }

  if (tipo === 'BALANCE') {
    if (!payload.detalleBalance) {
      throw new Exception('El registro de balance requiere detalleBalance', {
        status: 422,
        code: 'E_VALIDATION',
      })
    }
    await exigirActivo(
      'unidad_medida',
      'id_unidad',
      payload.detalleBalance.unidadVolumenId,
      'La unidad de volumen no existe',
      'La unidad de volumen está inactiva'
    )
    const existente = await DetalleBalanceHidrico.query({ client: trx })
      .where('datoHidricoId', datoId)
      .first()
    const fila = existente ?? new DetalleBalanceHidrico()
    fila.useTransaction(trx)
    fila.merge({
      datoHidricoId: datoId,
      cantidadCaptada: payload.detalleBalance.cantidadCaptada ?? null,
      cantidadEvaporada: payload.detalleBalance.cantidadEvaporada ?? null,
      cantidadIncorporada: payload.detalleBalance.cantidadIncorporada ?? null,
      cantidadRetornada: payload.detalleBalance.cantidadRetornada ?? null,
      unidadVolumenId: payload.detalleBalance.unidadVolumenId,
      lugarRetorno: limpiar(payload.detalleBalance.lugarRetorno) ?? null,
      cuencaOrigen: limpiar(payload.detalleBalance.cuencaOrigen) ?? null,
      cuencaDestino: limpiar(payload.detalleBalance.cuencaDestino) ?? null,
      retornoValido: payload.detalleBalance.retornoValido ?? false,
      esReutilizacion: payload.detalleBalance.esReutilizacion ?? false,
      observacion: limpiar(payload.detalleBalance.observacion) ?? null,
    })
    await fila.save()
  }

  if (tipo === 'VERTIMIENTO') {
    if (!payload.detalleVertimiento) {
      throw new Exception('El registro de vertimiento requiere detalleVertimiento', {
        status: 422,
        code: 'E_VALIDATION',
      })
    }
    await exigirActivo(
      'contaminante_hidrico',
      'id_contaminante_hidrico',
      payload.detalleVertimiento.contaminanteHidricoId,
      'El contaminante no existe',
      'El contaminante está inactivo'
    )
    const vertimiento = { ...payload.detalleVertimiento }
    if (vertimiento.criterioCalidadHidricoId) {
      const criterio = await CriterioCalidadHidrico.find(vertimiento.criterioCalidadHidricoId)
      if (!criterio?.estado) {
        throw new Exception('El criterio de calidad no existe o está inactivo', {
          status: 422,
          code: 'E_VALIDATION',
        })
      }
      if (criterio.contaminanteHidricoId !== vertimiento.contaminanteHidricoId) {
        throw new Exception('El criterio de calidad corresponde a otro contaminante', {
          status: 422,
          code: 'E_VALIDATION',
        })
      }
      const conversion = new ConversionHidricaService()
      const aUnidadDelDato = (valor: string) =>
        criterio.unidadConcentracionId === vertimiento.unidadConcentracionId
          ? valor
          : conversion.convertirConcentracion(
              valor,
              criterio.unidadConcentracionId,
              vertimiento.unidadConcentracionId
            )
      vertimiento.concentracionMaxima = await aUnidadDelDato(criterio.concentracionMaxima)
      vertimiento.concentracionNatural = await aUnidadDelDato(criterio.concentracionNatural)
      vertimiento.fuenteCriterio = criterio.fuente
      vertimiento.fechaCriterio = criterio.fechaCriterio.toISODate()
      vertimiento.cuerpoReceptor = limpiar(vertimiento.cuerpoReceptor) || criterio.cuerpoReceptor
    }
    const existente = await DetalleVertimientoHidrico.query({ client: trx })
      .where('datoHidricoId', datoId)
      .first()
    const fila = existente ?? new DetalleVertimientoHidrico()
    fila.useTransaction(trx)
    fila.merge({
      datoHidricoId: datoId,
      contaminanteHidricoId: vertimiento.contaminanteHidricoId,
      criterioCalidadHidricoId: vertimiento.criterioCalidadHidricoId ?? null,
      volumenDescarga: vertimiento.volumenDescarga,
      unidadVolumenId: vertimiento.unidadVolumenId,
      concentracionEfluente: vertimiento.concentracionEfluente,
      concentracionNatural: vertimiento.concentracionNatural ?? null,
      concentracionMaxima: vertimiento.concentracionMaxima ?? null,
      unidadConcentracionId: vertimiento.unidadConcentracionId,
      cuerpoReceptor: limpiar(vertimiento.cuerpoReceptor) ?? null,
      fuenteCriterio: limpiar(vertimiento.fuenteCriterio) ?? null,
      fechaCriterio: vertimiento.fechaCriterio ? aFecha(vertimiento.fechaCriterio) : null,
      cargaContaminante: payload.detalleVertimiento.cargaContaminante ?? null,
      observacion: limpiar(payload.detalleVertimiento.observacion) ?? null,
    })
    await fila.save()
  }
}

export default class DatoHidricoService {
  async list(
    usuarioId: number,
    organizacionId: number,
    filtros: { periodoId?: number; sedeId?: number; tipoRegistro?: string } = {}
  ) {
    await exigirAccesoOrganizacion(usuarioId, organizacionId)
    const organizacion = await Organizacion.find(organizacionId)
    if (!organizacion) {
      throw new Exception('La organización no existe', { status: 404, code: 'E_NOT_FOUND' })
    }

    const consulta = conDetalle()
      .whereHas('periodo', (periodo) => periodo.where('organizacionId', organizacionId))
      .whereHas('actividad', (actividad) => {
        actividad.whereHas('proceso', (proceso) => {
          proceso.whereHas('sede', (sede) => {
            sede.where('organizacionId', organizacionId)
            if (filtros.sedeId) sede.where('id', filtros.sedeId)
          })
        })
      })
      .orderBy('id', 'desc')
      .limit(200)

    if (filtros.periodoId) consulta.where('periodoId', filtros.periodoId)
    if (filtros.tipoRegistro) consulta.where('tipoRegistro', filtros.tipoRegistro)
    return consulta
  }

  async show(id: number, usuarioId: number) {
    const organizaciones = await obtenerOrganizacionesAutorizadas(usuarioId)
    const consulta = conDetalle().where('id', id)
    if (organizaciones !== null) {
      consulta.whereHas('periodo', (periodo) =>
        periodo.whereIn('organizacionId', organizaciones)
      )
    }
    const dato = await consulta.first()
    if (!dato) {
      throw new Exception('El dato hídrico no existe', { status: 404, code: 'E_NOT_FOUND' })
    }
    return dato
  }

  async opciones(usuarioId: number, organizacionId: number, sedeId?: number) {
    await exigirAccesoOrganizacion(usuarioId, organizacionId)
    const actividadesQuery = Actividad.query()
      .where('estado', true)
      .whereHas('proceso', (proceso) => {
        proceso.where('estado', true).whereHas('sede', (sede) => {
          sede.where('organizacionId', organizacionId).where('estado', true)
          if (sedeId) sede.where('id', sedeId)
        })
      })
      .preload('proceso', (p) => p.preload('sede'))
      .orderBy('nombre', 'asc')

    const hoy = new Date().toISOString().slice(0, 10)
    const [periodos, actividades, tiposAgua, componentes, unidades, contaminantes, criterios] =
      await Promise.all([
        PeriodoMedicion.query()
          .where('organizacionId', organizacionId)
          .orderBy('fechaInicio', 'desc'),
        actividadesQuery,
        TipoAgua.query().where('estado', true).orderBy('nombre', 'asc'),
        ComponenteHidrico.query().where('estado', true).orderBy('codigo', 'asc'),
        UnidadMedida.query().where('estado', true).orderBy('nombre', 'asc'),
        ContaminanteHidrico.query().where('estado', true).orderBy('nombre', 'asc'),
        CriterioCalidadHidrico.query()
          .where('estado', true)
          .where('fecha_inicio_vigencia', '<=', hoy)
          .where((builder) => {
            builder.whereNull('fecha_fin_vigencia').orWhere('fecha_fin_vigencia', '>=', hoy)
          })
          .preload('unidadConcentracion')
          .orderBy('cuerpo_receptor', 'asc'),
      ])

    return { periodos, actividades, tiposAgua, componentes, unidades, contaminantes, criterios }
  }

  async create(usuarioId: number, payload: CrearPayload) {
    const periodo = await periodoDeOrganizacion(payload.periodoId, usuarioId)
    await actividadDeLaOrganizacion(payload.actividadId, periodo.organizacionId)
    await exigirActivo(
      'unidad_medida',
      'id_unidad',
      payload.unidadId,
      'La unidad no existe',
      'La unidad está inactiva'
    )
    if (payload.tipoAguaId) {
      await exigirActivo(
        'tipo_agua',
        'id_tipo_agua',
        payload.tipoAguaId,
        'El tipo de agua no existe',
        'El tipo de agua está inactivo'
      )
    }
    if (payload.componenteHidricoId) {
      await exigirActivo(
        'componente_hidrico',
        'id_componente_hidrico',
        payload.componenteHidricoId,
        'El componente hídrico no existe',
        'El componente hídrico está inactivo'
      )
    }

    const fechaDato = payload.fechaDato ? aFecha(payload.fechaDato) : null
    fechaDentroDelPeriodo(fechaDato, periodo)

    try {
      const creado = await db.transaction(async (trx) => {
        const dato = new DatoHidrico()
        dato.useTransaction(trx)
        dato.fill({
          actividadId: payload.actividadId,
          periodoId: payload.periodoId,
          tipoRegistro: payload.tipoRegistro,
          tipoAguaId: payload.tipoAguaId ?? null,
          componenteHidricoId: payload.componenteHidricoId ?? null,
          unidadId: payload.unidadId,
          usuarioRegistroId: usuarioId,
          cantidad: payload.cantidad,
          fechaDato,
          fuenteDato: limpiar(payload.fuenteDato) ?? null,
          observacion: limpiar(payload.observacion) ?? null,
          estadoRegistro: 'REGISTRADO',
        })
        await dato.save()
        await guardarDetalles(dato.id, payload.tipoRegistro, payload, trx)
        return dato
      })
      return await this.show(creado.id, usuarioId)
    } catch (error) {
      rethrowDatabaseError(error, 'No se pudo registrar el dato hídrico')
    }
  }

  async update(id: number, usuarioId: number, payload: ActualizarPayload) {
    const actual = await this.show(id, usuarioId)
    const periodoId = payload.periodoId ?? actual.periodoId
    const periodo = await periodoDeOrganizacion(periodoId, usuarioId)
    const actividadId = payload.actividadId ?? actual.actividadId
    await actividadDeLaOrganizacion(actividadId, periodo.organizacionId)

    if (payload.unidadId) {
      await exigirActivo(
        'unidad_medida',
        'id_unidad',
        payload.unidadId,
        'La unidad no existe',
        'La unidad está inactiva'
      )
    }

    const fechaDato =
      payload.fechaDato !== undefined
        ? payload.fechaDato
          ? aFecha(payload.fechaDato)
          : null
        : actual.fechaDato
    fechaDentroDelPeriodo(fechaDato, periodo)

    const tipo = payload.tipoRegistro ?? actual.tipoRegistro

    try {
      return await db.transaction(async (trx) => {
        actual.useTransaction(trx)
        if (payload.actividadId !== undefined) actual.actividadId = payload.actividadId
        if (payload.periodoId !== undefined) actual.periodoId = payload.periodoId
        if (payload.tipoRegistro !== undefined) actual.tipoRegistro = payload.tipoRegistro
        if (payload.tipoAguaId !== undefined) actual.tipoAguaId = payload.tipoAguaId
        if (payload.componenteHidricoId !== undefined)
          actual.componenteHidricoId = payload.componenteHidricoId
        if (payload.unidadId !== undefined) actual.unidadId = payload.unidadId
        if (payload.cantidad !== undefined) actual.cantidad = payload.cantidad
        if (payload.fechaDato !== undefined) actual.fechaDato = fechaDato
        if (payload.fuenteDato !== undefined)
          actual.fuenteDato = limpiar(payload.fuenteDato) ?? null
        if (payload.observacion !== undefined)
          actual.observacion = limpiar(payload.observacion) ?? null
        if (payload.estadoRegistro !== undefined) actual.estadoRegistro = payload.estadoRegistro
        await actual.save()

        if (
          payload.detalleCultivo ||
          payload.detalleBalance ||
          payload.detalleVertimiento ||
          payload.tipoRegistro
        ) {
          await guardarDetalles(actual.id, tipo, { ...payload, tipoRegistro: tipo }, trx)
        }
        return this.show(actual.id, usuarioId)
      })
    } catch (error) {
      rethrowDatabaseError(error, 'No se pudo actualizar el dato hídrico')
    }
  }

  /**
   * Adjunta soporte de laboratorio (PDF/PNG/JPEG) a un vertimiento.
   * Si ya había archivo, se reemplaza y se borra el anterior del disco.
   */
  async guardarSoporte(id: number, usuarioId: number, archivo: ArchivoSoporte) {
    const dato = await this.show(id, usuarioId)
    if (dato.tipoRegistro !== 'VERTIMIENTO') {
      throw new Exception('Solo los vertimientos admiten soporte de laboratorio', {
        status: 422,
        code: 'E_VALIDATION',
      })
    }
    if (archivo.hasErrors) {
      throw new Exception(archivo.errors?.[0]?.message ?? 'El archivo de soporte no es válido', {
        status: 422,
        code: 'E_VALIDATION',
      })
    }

    const nombreCliente = (archivo.clientName ?? '').trim()
    const ext = (archivo.extname ?? '').toLowerCase()
    const mimeCompleto =
      archivo.type && archivo.subtype
        ? `${archivo.type}/${archivo.subtype}`
        : (archivo.type ?? '')
    const mime = mimeCompleto.toLowerCase()
    const extOk = ['pdf', 'png', 'jpg', 'jpeg'].includes(ext)
    const mimeOk =
      !mime ||
      SOPORTE_MIME.has(mime) ||
      mime === 'application/octet-stream' ||
      mime === 'image/jpg'
    if (!extOk || !mimeOk) {
      throw new Exception('Solo se admiten PDF, PNG o JPEG como soporte de laboratorio', {
        status: 422,
        code: 'E_VALIDATION',
      })
    }

    const carpeta = app.makePath(SOPORTE_DIR)
    await mkdir(carpeta, { recursive: true })
    const nombreGuardado = `${dato.id}-${randomUUID()}.${ext === 'jpeg' ? 'jpg' : ext}`
    try {
      await archivo.move(carpeta, { name: nombreGuardado, overwrite: true })
    } catch (error) {
      const detalle = error instanceof Error ? error.message : 'error al mover el archivo'
      throw new Exception(`No fue posible guardar el archivo de soporte (${detalle})`, {
        status: 500,
        code: 'E_UPLOAD',
      })
    }
    if (archivo.hasErrors || !archivo.fileName) {
      throw new Exception('No fue posible guardar el archivo de soporte en el servidor', {
        status: 500,
        code: 'E_UPLOAD',
      })
    }

    const rutaAnterior = dato.soporteRuta
    const nombreLimpio = limpiar(nombreCliente)?.slice(0, 255)
    dato.soporteNombre =
      nombreLimpio && nombreLimpio.toLowerCase() !== 'blob'
        ? nombreLimpio
        : `soporte.${ext === 'jpeg' ? 'jpg' : ext}`
    dato.soporteRuta = nombreGuardado
    dato.soporteMime =
      mime && SOPORTE_MIME.has(mime)
        ? mime
        : ext === 'pdf'
          ? 'application/pdf'
          : ext === 'png'
            ? 'image/png'
            : 'image/jpeg'
    const tamano = Number(archivo.size)
    dato.soporteTamano = Number.isFinite(tamano) && tamano >= 0 ? Math.trunc(tamano) : null

    try {
      await dato.save()
    } catch (error) {
      await this.borrarArchivo(nombreGuardado)
      rethrowDatabaseError(error, 'No fue posible registrar el soporte del dato hídrico')
    }

    if (rutaAnterior && rutaAnterior !== nombreGuardado) {
      await this.borrarArchivo(rutaAnterior)
    }

    return this.show(dato.id, usuarioId)
  }

  async leerSoporte(id: number, usuarioId: number) {
    const dato = await this.show(id, usuarioId)
    if (!dato.soporteRuta) {
      throw new Exception('Este dato hídrico no tiene archivo de soporte', {
        status: 404,
        code: 'E_NOT_FOUND',
      })
    }
    return {
      rutaAbsoluta: join(app.makePath(SOPORTE_DIR), dato.soporteRuta),
      nombre: dato.soporteNombre ?? 'soporte.pdf',
      mime: dato.soporteMime ?? 'application/pdf',
    }
  }

  async eliminarSoporte(id: number, usuarioId: number) {
    const dato = await this.show(id, usuarioId)
    const ruta = dato.soporteRuta
    dato.soporteNombre = null
    dato.soporteRuta = null
    dato.soporteMime = null
    dato.soporteTamano = null
    try {
      await dato.save()
    } catch (error) {
      rethrowDatabaseError(error, 'No fue posible quitar el soporte del dato hídrico')
    }
    if (ruta) await this.borrarArchivo(ruta)
    return this.show(dato.id, usuarioId)
  }

  private async borrarArchivo(nombre: string) {
    try {
      await unlink(join(app.makePath(SOPORTE_DIR), nombre))
    } catch {
      // El archivo puede no existir (borrado previo o entorno limpio).
    }
  }
}

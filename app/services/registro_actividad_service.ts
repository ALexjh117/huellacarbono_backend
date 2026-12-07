import Actividad from '#models/actividad'
import AlcanceEmision from '#models/alcance_emision'
import DatoActividadCarbono from '#models/dato_actividad_carbono'
import FuenteEmision from '#models/fuente_emision'
import Organizacion from '#models/organizacion'
import PeriodoMedicion from '#models/periodo_medicion'
import { fechaTexto, limpiar } from '#services/catalogo_reglas'
import DatoActividadCarbonoService from '#services/dato_actividad_carbono_service'
import { rethrowDatabaseError } from '#services/database_error'
import { exigirAccesoOrganizacion, obtenerOrganizacionesAutorizadas } from '#services/access_control'
import { Exception } from '@adonisjs/core/exceptions'
import db from '@adonisjs/lucid/services/db'

type Filtros = {
  projectId: number
  periodId?: number
  activityId?: number
  emissionSourceId?: number
  scopeId?: number
}

type Alta = {
  projectId: number
  activityId: number
  periodId: number
  emissionSourceId: number
  scopeId: number
  unitId: number
  quantity: string
  whatToCopy: string
  document: string
}

/**
 * La pantalla «Datos de actividad» habla de proyectos, pero en la base un
 * proyecto es una organización y el registro es un dato de actividad de carbono.
 * Aquí solo se guarda la cantidad del documento. El factor y el CO₂e los calcula
 * el procedimiento.
 */
export default class RegistroActividadService {
  async proyectos(usuarioId: number) {
    const permitidas = await obtenerOrganizacionesAutorizadas(usuarioId)
    const consulta = Organizacion.query().where('estado', true).orderBy('nombre', 'asc')
    if (permitidas !== null) {
      if (!permitidas.length) return []
      consulta.whereIn('id', permitidas)
    }
    const filas = await consulta
    return filas.map((organizacion) => ({
      id: organizacion.id,
      name: organizacion.nombre,
      shortName: organizacion.nombreCorto,
      address: organizacion.direccion,
      nit: organizacion.nit,
      active: organizacion.estado,
    }))
  }

  async actividades(usuarioId: number, projectId: number) {
    await this.exigirProyecto(usuarioId, projectId)
    const filas = await Actividad.query()
      .where('estado', true)
      .whereHas('proceso', (proceso) => {
        proceso.where('estado', true).whereHas('sede', (sede) => {
          sede.where('organizacionId', projectId).where('estado', true)
        })
      })
      .preload('proceso', (proceso) => proceso.preload('sede'))
      .orderBy('nombre', 'asc')

    return filas.map((actividad) => ({
      id: actividad.id,
      name: actividad.nombre,
      processName: actividad.proceso?.nombre ?? null,
      sedeName: actividad.proceso?.sede?.nombre ?? null,
    }))
  }

  async periodos(usuarioId: number, projectId: number) {
    await this.exigirProyecto(usuarioId, projectId)
    const filas = await PeriodoMedicion.query()
      .where('organizacionId', projectId)
      .orderBy('fechaInicio', 'desc')

    return filas.map((periodo) => ({
      id: periodo.id,
      name: periodo.nombre,
      startDate: fechaTexto(periodo.fechaInicio) ?? '',
      endDate: fechaTexto(periodo.fechaFin) ?? '',
      status: periodo.estado,
    }))
  }

  async fuentes() {
    const filas = await FuenteEmision.query().where('estado', true).orderBy('nombre', 'asc')
    return filas.map((fuente) => ({
      id: fuente.id,
      code: fuente.codigo,
      name: fuente.nombre,
      category: fuente.categoria,
    }))
  }

  async alcances() {
    const filas = await AlcanceEmision.query().where('estado', true).orderBy('codigo', 'asc')
    return filas.map((alcance) => ({
      id: alcance.id,
      code: alcance.codigo,
      name: alcance.nombre,
      description: alcance.descripcion,
    }))
  }

  async listar(usuarioId: number, filtros: Filtros) {
    await this.exigirProyecto(usuarioId, filtros.projectId)
    const consulta = this.conDetalle()
      .whereHas('periodo', (periodo) => periodo.where('organizacionId', filtros.projectId))
      .whereHas('actividad', (actividad) => {
        actividad.whereHas('proceso', (proceso) => {
          proceso.whereHas('sede', (sede) => sede.where('organizacionId', filtros.projectId))
        })
      })
      .orderBy('id', 'desc')
      .limit(200)

    if (filtros.periodId) consulta.where('periodoId', filtros.periodId)
    if (filtros.activityId) consulta.where('actividadId', filtros.activityId)
    if (filtros.emissionSourceId) consulta.where('fuenteEmisionId', filtros.emissionSourceId)
    if (filtros.scopeId) consulta.where('alcanceId', filtros.scopeId)

    const filas = await consulta
    return filas.map((fila) => this.aVista(fila))
  }

  async ver(usuarioId: number, id: number) {
    const dato = await this.encontrar(usuarioId, id)
    return this.aVista(dato)
  }

  async crear(usuarioId: number, payload: Alta) {
    await this.exigirProyecto(usuarioId, payload.projectId)
    const clasificacion = await this.clasificarFuente(payload.emissionSourceId, payload.scopeId)
    const servicio = new DatoActividadCarbonoService()
    const creado = await servicio.crear(usuarioId, {
      actividadId: payload.activityId,
      periodoId: payload.periodId,
      fuenteEmisionId: payload.emissionSourceId,
      alcanceId: payload.scopeId,
      actividadEmisionId: clasificacion.actividadEmisionId,
      subcategoriaEmisionId: clasificacion.subcategoriaEmisionId,
      unidadId: payload.unitId,
      cantidad: payload.quantity,
      fuenteDato: payload.document,
    })
    creado.queSeCopia = limpiar(payload.whatToCopy) ?? null
    try {
      await creado.save()
    } catch (error) {
      rethrowDatabaseError(error, 'No fue posible guardar qué se copia del documento')
    }
    return this.ver(usuarioId, creado.id)
  }

  async actualizar(
    usuarioId: number,
    id: number,
    cambios: Partial<Omit<Alta, 'projectId'>>
  ) {
    const actual = await this.encontrar(usuarioId, id)
    const fuenteId = cambios.emissionSourceId ?? actual.fuenteEmisionId
    const alcanceId = cambios.scopeId ?? actual.alcanceId
    const clasificacion =
      cambios.emissionSourceId || cambios.scopeId
        ? await this.clasificarFuente(fuenteId, alcanceId)
        : null

    const servicio = new DatoActividadCarbonoService()
    const guardado = await servicio.actualizar(id, usuarioId, {
      actividadId: cambios.activityId,
      periodoId: cambios.periodId,
      fuenteEmisionId: cambios.emissionSourceId,
      alcanceId: cambios.scopeId,
      unidadId: cambios.unitId,
      cantidad: cambios.quantity,
      fuenteDato: cambios.document,
      actividadEmisionId: clasificacion?.actividadEmisionId,
      subcategoriaEmisionId: clasificacion?.subcategoriaEmisionId ?? undefined,
    })
    if (cambios.whatToCopy !== undefined) {
      guardado.queSeCopia = limpiar(cambios.whatToCopy) ?? null
      try {
        await guardado.save()
      } catch (error) {
        rethrowDatabaseError(error, 'No fue posible actualizar qué se copia del documento')
      }
    }
    return this.ver(usuarioId, guardado.id)
  }

  async eliminar(usuarioId: number, id: number) {
    const dato = await this.encontrar(usuarioId, id)
    const vista = this.aVista(dato)
    const uso = await db
      .from('resultado_carbono')
      .where('id_dato_carbono', dato.id)
      .count('* as total')
    if (Number(uso[0]?.total ?? 0) > 0) {
      throw new Exception(
        'Este dato ya entra en un cálculo de carbono. No se puede eliminar.',
        { status: 409, code: 'E_CONFLICT' }
      )
    }
    try {
      await dato.delete()
    } catch (error) {
      rethrowDatabaseError(error, 'No fue posible eliminar el dato de actividad')
    }
    return vista
  }

  private async exigirProyecto(usuarioId: number, projectId: number) {
    await exigirAccesoOrganizacion(usuarioId, projectId)
    const organizacion = await Organizacion.find(projectId)
    if (!organizacion?.estado) {
      throw new Exception('El proyecto no existe', { status: 404, code: 'E_NOT_FOUND' })
    }
  }

  private async clasificarFuente(fuenteId: number, alcanceId: number) {
    const vinculos = await db
      .from('actividad_emision_fuente as vinculo')
      .join(
        'actividad_emision as actividad',
        'actividad.id_actividad_emision',
        'vinculo.id_actividad_emision'
      )
      .where('vinculo.id_fuente_emision', fuenteId)
      .where('actividad.estado', true)
      .select(
        'actividad.id_actividad_emision as actividadEmisionId',
        'actividad.id_alcance as alcanceId',
        'vinculo.id_subcategoria_emision as subcategoriaEmisionId'
      )

    const elegido =
      vinculos.find((fila) => Number(fila.alcanceId) === alcanceId) ?? vinculos[0]
    if (!elegido) {
      throw new Exception(
        'Esa fuente no tiene una actividad de emisión activa. Revísala en el catálogo antes de registrar el dato.',
        { status: 422, code: 'E_VALIDATION' }
      )
    }
    return {
      actividadEmisionId: Number(elegido.actividadEmisionId),
      subcategoriaEmisionId: elegido.subcategoriaEmisionId
        ? Number(elegido.subcategoriaEmisionId)
        : null,
    }
  }

  private conDetalle() {
    return DatoActividadCarbono.query()
      .preload('actividad', (actividad) => {
        actividad.preload('proceso', (proceso) => {
          proceso.preload('sede', (sede) => sede.preload('organizacion'))
        })
      })
      .preload('periodo', (periodo) => periodo.preload('organizacion'))
      .preload('fuenteEmision')
      .preload('alcance')
      .preload('unidad')
      .preload('usuarioRegistro')
  }

  private async encontrar(usuarioId: number, id: number) {
    const permitidas = await obtenerOrganizacionesAutorizadas(usuarioId)
    const consulta = this.conDetalle().where('id', id)
    if (permitidas !== null) {
      if (!permitidas.length) {
        throw new Exception('El dato de actividad no existe', { status: 404, code: 'E_NOT_FOUND' })
      }
      consulta.whereHas('periodo', (periodo) => periodo.whereIn('organizacionId', permitidas))
    }
    const dato = await consulta.first()
    if (!dato) {
      throw new Exception('El dato de actividad no existe', { status: 404, code: 'E_NOT_FOUND' })
    }
    return dato
  }

  private aVista(dato: DatoActividadCarbono) {
    return {
      id: dato.id,
      projectId: dato.periodo?.organizacionId ?? null,
      activityId: dato.actividadId,
      activityName: dato.actividad?.nombre ?? '',
      processName: dato.actividad?.proceso?.nombre ?? null,
      organizationName:
        dato.periodo?.organizacion?.nombre ??
        dato.actividad?.proceso?.sede?.organizacion?.nombre ??
        '',
      sedeName: dato.actividad?.proceso?.sede?.nombre ?? null,
      periodId: dato.periodoId,
      periodName: dato.periodo?.nombre ?? '',
      emissionSourceId: dato.fuenteEmisionId,
      emissionSourceName: dato.fuenteEmision?.nombre ?? '',
      scopeId: dato.alcanceId,
      scopeCode: dato.alcance?.codigo ?? '',
      scopeName: dato.alcance?.nombre ?? '',
      unitId: dato.unidadId,
      unitSymbol: dato.unidad?.simbolo ?? '',
      unitName: dato.unidad?.nombre ?? '',
      quantity: String(dato.cantidad),
      whatToCopy: dato.queSeCopia ?? '',
      document: dato.fuenteDato ?? '',
      soporte: dato.soporteRuta
        ? {
            nombre: dato.soporteNombre ?? 'soporte.pdf',
            mime: dato.soporteMime ?? 'application/pdf',
            tamano: dato.soporteTamano,
          }
        : null,
      status: dato.estadoRegistro,
      dataDate: fechaTexto(dato.fechaDato),
      registeredBy: dato.usuarioRegistro
        ? { id: dato.usuarioRegistro.id, name: dato.usuarioRegistro.fullName }
        : null,
      createdAt: dato.fechaRegistro?.toISO() ?? null,
      updatedAt: dato.fechaActualizacion?.toISO() ?? null,
    }
  }
}

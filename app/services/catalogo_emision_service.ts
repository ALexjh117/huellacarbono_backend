import { Exception } from '@adonisjs/core/exceptions'
import ActividadEmision from '#models/actividad_emision'
import AlcanceEmision from '#models/alcance_emision'
import FuenteEmision from '#models/fuente_emision'
import SubcategoriaEmision from '#models/subcategoria_emision'
import { rethrowDatabaseError } from '#services/database_error'
import { estaEnUso, limpiar, normalizarCodigo } from '#services/catalogo_reglas'
import db from '@adonisjs/lucid/services/db'

type ActividadPayload = {
  alcanceId?: number
  codigo?: string
  nombre?: string
  active?: boolean
}

type SubcategoriaPayload = {
  actividadEmisionId?: number
  codigo?: string
  nombre?: string
  active?: boolean
}

type FuentePayload = {
  actividadEmisionId?: number
  subcategoriaEmisionId?: number | null
  codigo?: string
  nombre?: string
  descripcion?: string | null
  active?: boolean
}

function numero(valor: unknown) {
  if (valor === null || valor === undefined || valor === '') return null
  const id = Number(valor)
  return Number.isInteger(id) && id > 0 ? id : null
}

export default class CatalogoEmisionService {
  async listarActividades(includeInactive: boolean) {
    const consulta = ActividadEmision.query().preload('alcance').orderBy('codigo', 'asc')
    if (!includeInactive) consulta.where('estado', true)
    const filas = await consulta
    return filas.map((fila) => ({
      id: fila.id,
      codigo: fila.codigo,
      nombre: fila.nombre,
      alcanceId: fila.alcanceId,
      alcanceCodigo: fila.alcance?.codigo ?? '',
      alcanceNombre: fila.alcance?.nombre ?? '',
      active: fila.estado,
    }))
  }

  async mostrarActividad(id: number) {
    const fila = await ActividadEmision.query().where('id', id).preload('alcance').first()
    if (!fila) {
      throw new Exception('La actividad de emisión no existe', { status: 404, code: 'E_NOT_FOUND' })
    }
    return {
      id: fila.id,
      codigo: fila.codigo,
      nombre: fila.nombre,
      alcanceId: fila.alcanceId,
      alcanceCodigo: fila.alcance?.codigo ?? '',
      alcanceNombre: fila.alcance?.nombre ?? '',
      active: fila.estado,
    }
  }

  async crearActividad(payload: ActividadPayload) {
    const codigo = normalizarCodigo(payload.codigo!)
    const nombre = payload.nombre!.trim()
    await this.assertAlcanceActivo(payload.alcanceId!)
    await this.assertCodigoLibre(ActividadEmision, codigo, 'Ya existe una actividad de emisión con ese código')

    try {
      const fila = await ActividadEmision.create({
        alcanceId: payload.alcanceId!,
        codigo,
        nombre,
        estado: true,
      })
      return this.mostrarActividad(fila.id)
    } catch (error) {
      rethrowDatabaseError(error, 'No se pudo crear la actividad de emisión')
    }
  }

  async actualizarActividad(id: number, payload: ActividadPayload) {
    const fila = await ActividadEmision.find(id)
    if (!fila) {
      throw new Exception('La actividad de emisión no existe', { status: 404, code: 'E_NOT_FOUND' })
    }
    if (payload.active === false && !fila.estado) {
      throw new Exception('La actividad de emisión ya está inactiva', { status: 409, code: 'E_CONFLICT' })
    }
    if (payload.active === false) await this.assertActividadLibre(id)
    if (payload.alcanceId !== undefined && payload.alcanceId !== fila.alcanceId) {
      await this.assertAlcanceActivo(payload.alcanceId)
      if (await this.actividadTieneMediciones(id)) {
        throw new Exception(
          'No se puede cambiar el alcance: la actividad ya tiene mediciones o resultados',
          { status: 409, code: 'E_CONFLICT' }
        )
      }
      fila.alcanceId = payload.alcanceId
    }
    if (payload.codigo !== undefined) {
      const codigo = normalizarCodigo(payload.codigo)
      await this.assertCodigoLibre(
        ActividadEmision,
        codigo,
        'Ya existe una actividad de emisión con ese código',
        id
      )
      fila.codigo = codigo
    }
    if (payload.nombre !== undefined) fila.nombre = payload.nombre.trim()
    if (payload.active !== undefined) fila.estado = payload.active

    try {
      await fila.save()
    } catch (error) {
      rethrowDatabaseError(error, 'No se pudo actualizar la actividad de emisión')
    }
    return this.mostrarActividad(id)
  }

  async listarSubcategorias(includeInactive: boolean) {
    const consulta = SubcategoriaEmision.query()
      .preload('actividadEmision', (actividad) => actividad.preload('alcance'))
      .orderBy('codigo', 'asc')
    if (!includeInactive) consulta.where('estado', true)
    const filas = await consulta
    return filas.map((fila) => this.subcategoriaDto(fila))
  }

  async mostrarSubcategoria(id: number) {
    const fila = await SubcategoriaEmision.query()
      .where('id', id)
      .preload('actividadEmision', (actividad) => actividad.preload('alcance'))
      .first()
    if (!fila) {
      throw new Exception('La subcategoría de emisión no existe', { status: 404, code: 'E_NOT_FOUND' })
    }
    return this.subcategoriaDto(fila)
  }

  async crearSubcategoria(payload: SubcategoriaPayload) {
    const codigo = normalizarCodigo(payload.codigo!)
    const nombre = payload.nombre!.trim()
    await this.assertActividadActiva(payload.actividadEmisionId!)
    await this.assertSubcategoriaLibre(payload.actividadEmisionId!, codigo, nombre)

    try {
      const fila = await SubcategoriaEmision.create({
        actividadEmisionId: payload.actividadEmisionId!,
        codigo,
        nombre,
        estado: true,
      })
      return this.mostrarSubcategoria(fila.id)
    } catch (error) {
      rethrowDatabaseError(error, 'No se pudo crear la subcategoría de emisión')
    }
  }

  async actualizarSubcategoria(id: number, payload: SubcategoriaPayload) {
    const fila = await SubcategoriaEmision.find(id)
    if (!fila) {
      throw new Exception('La subcategoría de emisión no existe', { status: 404, code: 'E_NOT_FOUND' })
    }
    if (payload.active === false && !fila.estado) {
      throw new Exception('La subcategoría de emisión ya está inactiva', {
        status: 409,
        code: 'E_CONFLICT',
      })
    }
    if (payload.active === false && (await this.subcategoriaEnUso(id))) {
      throw new Exception('Esta subcategoría ya clasifica fuentes o mediciones', {
        status: 409,
        code: 'E_CONFLICT',
      })
    }
    const actividadId = payload.actividadEmisionId ?? fila.actividadEmisionId
    if (payload.actividadEmisionId !== undefined && payload.actividadEmisionId !== fila.actividadEmisionId) {
      await this.assertActividadActiva(payload.actividadEmisionId)
      if (await this.subcategoriaEnUso(id)) {
        throw new Exception(
          'No se puede mover la subcategoría: ya clasifica fuentes o mediciones',
          { status: 409, code: 'E_CONFLICT' }
        )
      }
      fila.actividadEmisionId = payload.actividadEmisionId
    }
    const codigo = payload.codigo !== undefined ? normalizarCodigo(payload.codigo) : fila.codigo!
    const nombre = payload.nombre !== undefined ? payload.nombre.trim() : fila.nombre
    if (payload.codigo !== undefined || payload.nombre !== undefined || payload.actividadEmisionId !== undefined) {
      await this.assertSubcategoriaLibre(actividadId, codigo, nombre, id)
    }
    if (payload.codigo !== undefined) fila.codigo = codigo
    if (payload.nombre !== undefined) fila.nombre = nombre
    if (payload.active !== undefined) fila.estado = payload.active

    try {
      await fila.save()
    } catch (error) {
      rethrowDatabaseError(error, 'No se pudo actualizar la subcategoría de emisión')
    }
    return this.mostrarSubcategoria(id)
  }

  async listarFuentes(includeInactive: boolean) {
    const consulta = db
      .from('fuente_emision as f')
      .leftJoin('actividad_emision_fuente as v', 'v.id_fuente_emision', 'f.id_fuente_emision')
      .leftJoin('actividad_emision as a', 'a.id_actividad_emision', 'v.id_actividad_emision')
      .leftJoin('alcance_emision as al', 'al.id_alcance', 'a.id_alcance')
      .leftJoin('subcategoria_emision as s', 's.id_subcategoria', 'v.id_subcategoria_emision')
      .select(
        'f.id_fuente_emision as id',
        'f.codigo',
        'f.nombre',
        'f.descripcion',
        'f.estado',
        'a.id_actividad_emision as actividadId',
        'a.codigo as actividadCodigo',
        'a.nombre as actividadNombre',
        'al.id_alcance as alcanceId',
        'al.codigo as alcanceCodigo',
        'al.nombre as alcanceNombre',
        's.id_subcategoria as subcategoriaId',
        's.codigo as subcategoriaCodigo',
        's.nombre as subcategoriaNombre'
      )
      .orderBy('f.codigo', 'asc')
    if (!includeInactive) consulta.where('f.estado', true)
    const filas = await consulta
    const vistas = new Map<number, ReturnType<CatalogoEmisionService['fuenteDto']>>()
    for (const fila of filas) {
      const id = Number(fila.id)
      if (!vistas.has(id)) vistas.set(id, this.fuenteDto(fila))
    }
    return [...vistas.values()]
  }

  async mostrarFuente(id: number) {
    const filas = await this.listarFuentes(true)
    const fila = filas.find((item) => item.id === id)
    if (!fila) throw new Exception('La fuente de emisión no existe', { status: 404, code: 'E_NOT_FOUND' })
    return fila
  }

  async crearFuente(payload: FuentePayload) {
    const codigo = normalizarCodigo(payload.codigo!)
    const nombre = payload.nombre!.trim()
    const actividadId = payload.actividadEmisionId!
    const subcategoriaId = payload.subcategoriaEmisionId ?? null
    await this.assertActividadActiva(actividadId)
    await this.assertSubcategoriaDeActividad(actividadId, subcategoriaId)
    await this.assertCodigoLibre(FuenteEmision, codigo, 'Ya existe una fuente de emisión con ese código')

    try {
      const fila = await db.transaction(async (trx) => {
        const fuente = await FuenteEmision.create(
          {
            codigo,
            nombre,
            descripcion: limpiar(payload.descripcion) ?? null,
            estado: true,
            actividadEmisionDirectaId: actividadId,
            subcategoriaEmisionDirectaId: subcategoriaId,
          },
          { client: trx }
        )
        await trx.table('actividad_emision_fuente').insert({
          id_actividad_emision: actividadId,
          id_fuente_emision: fuente.id,
          id_subcategoria_emision: subcategoriaId,
        })
        return fuente
      })
      return this.mostrarFuente(fila.id)
    } catch (error) {
      rethrowDatabaseError(error, 'No se pudo crear la fuente de emisión')
    }
  }

  async actualizarFuente(id: number, payload: FuentePayload) {
    const fila = await FuenteEmision.find(id)
    if (!fila) throw new Exception('La fuente de emisión no existe', { status: 404, code: 'E_NOT_FOUND' })
    if (payload.active === false && !fila.estado) {
      throw new Exception('La fuente de emisión ya está inactiva', { status: 409, code: 'E_CONFLICT' })
    }
    const usada = await this.fuenteEnUso(id)
    if (payload.active === false && usada) {
      throw new Exception('Esta fuente ya tiene factores, mediciones o resultados', {
        status: 409,
        code: 'E_CONFLICT',
      })
    }

    const actual = await this.mostrarFuente(id)
    const actividadId = payload.actividadEmisionId ?? actual.actividadId
    const subcategoriaId =
      payload.subcategoriaEmisionId !== undefined
        ? payload.subcategoriaEmisionId
        : actual.subcategoriaId
    const cambiaClase =
      (payload.actividadEmisionId !== undefined && payload.actividadEmisionId !== actual.actividadId) ||
      (payload.subcategoriaEmisionId !== undefined &&
        (payload.subcategoriaEmisionId ?? null) !== (actual.subcategoriaId ?? null))
    if (cambiaClase) {
      if (!actividadId) {
        throw new Exception('La fuente debe pertenecer a una actividad de emisión', {
          status: 422,
          code: 'E_VALIDATION',
        })
      }
      if (usada) {
        throw new Exception(
          'No se puede reclasificar la fuente: ya tiene factores, mediciones o resultados',
          { status: 409, code: 'E_CONFLICT' }
        )
      }
      await this.assertActividadActiva(actividadId)
      await this.assertSubcategoriaDeActividad(actividadId, subcategoriaId)
    }
    if (payload.codigo !== undefined) {
      const codigo = normalizarCodigo(payload.codigo)
      await this.assertCodigoLibre(FuenteEmision, codigo, 'Ya existe una fuente de emisión con ese código', id)
      fila.codigo = codigo
    }
    if (payload.nombre !== undefined) fila.nombre = payload.nombre.trim()
    if (payload.descripcion !== undefined) fila.descripcion = limpiar(payload.descripcion) ?? null
    if (payload.active !== undefined) fila.estado = payload.active
    if (cambiaClase && actividadId) {
      fila.actividadEmisionDirectaId = actividadId
      fila.subcategoriaEmisionDirectaId = subcategoriaId
    }

    try {
      await db.transaction(async (trx) => {
        fila.useTransaction(trx)
        await fila.save()
        if (cambiaClase && actividadId) {
          await trx.from('actividad_emision_fuente').where('id_fuente_emision', id).delete()
          await trx.table('actividad_emision_fuente').insert({
            id_actividad_emision: actividadId,
            id_fuente_emision: id,
            id_subcategoria_emision: subcategoriaId,
          })
        }
      })
    } catch (error) {
      rethrowDatabaseError(error, 'No se pudo actualizar la fuente de emisión')
    }
    return this.mostrarFuente(id)
  }

  private subcategoriaDto(fila: SubcategoriaEmision) {
    return {
      id: fila.id,
      codigo: fila.codigo ?? '',
      nombre: fila.nombre,
      actividadEmisionId: fila.actividadEmisionId,
      actividadCodigo: fila.actividadEmision?.codigo ?? '',
      actividadNombre: fila.actividadEmision?.nombre ?? '',
      alcanceId: fila.actividadEmision?.alcanceId ?? null,
      alcanceCodigo: fila.actividadEmision?.alcance?.codigo ?? '',
      alcanceNombre: fila.actividadEmision?.alcance?.nombre ?? '',
      active: fila.estado,
    }
  }

  private fuenteDto(fila: Record<string, unknown>) {
    return {
      id: Number(fila.id),
      codigo: String(fila.codigo ?? ''),
      nombre: String(fila.nombre ?? ''),
      descripcion: fila.descripcion ? String(fila.descripcion) : '',
      actividadId: numero(fila.actividadId),
      actividadCodigo: String(fila.actividadCodigo ?? ''),
      actividadNombre: String(fila.actividadNombre ?? ''),
      alcanceId: numero(fila.alcanceId),
      alcanceCodigo: String(fila.alcanceCodigo ?? ''),
      alcanceNombre: String(fila.alcanceNombre ?? ''),
      subcategoriaId: numero(fila.subcategoriaId),
      subcategoriaCodigo: String(fila.subcategoriaCodigo ?? ''),
      subcategoriaNombre: String(fila.subcategoriaNombre ?? ''),
      active: fila.estado === true || fila.estado === 't' || fila.estado === 1,
    }
  }

  private async assertAlcanceActivo(id: number) {
    const alcance = await AlcanceEmision.find(id)
    if (!alcance) throw new Exception('El alcance de emisión no existe', { status: 404, code: 'E_NOT_FOUND' })
    if (!alcance.estado) {
      throw new Exception('El alcance de emisión está inactivo', { status: 409, code: 'E_CONFLICT' })
    }
  }

  private async assertActividadActiva(id: number) {
    const actividad = await ActividadEmision.find(id)
    if (!actividad) {
      throw new Exception('La actividad de emisión no existe', { status: 404, code: 'E_NOT_FOUND' })
    }
    if (!actividad.estado) {
      throw new Exception('La actividad de emisión está inactiva', { status: 409, code: 'E_CONFLICT' })
    }
  }

  private async assertSubcategoriaDeActividad(actividadId: number, subcategoriaId: number | null) {
    if (!subcategoriaId) return
    const subcategoria = await SubcategoriaEmision.find(subcategoriaId)
    if (!subcategoria) {
      throw new Exception('La subcategoría de emisión no existe', { status: 404, code: 'E_NOT_FOUND' })
    }
    if (subcategoria.actividadEmisionId !== actividadId) {
      throw new Exception('La subcategoría no pertenece a la actividad de emisión', {
        status: 422,
        code: 'E_VALIDATION',
      })
    }
    if (!subcategoria.estado) {
      throw new Exception('La subcategoría de emisión está inactiva', { status: 409, code: 'E_CONFLICT' })
    }
  }

  private async assertCodigoLibre(
    Modelo: typeof ActividadEmision | typeof FuenteEmision,
    codigo: string,
    mensaje: string,
    exceptoId?: number
  ) {
    const consulta = Modelo.query().whereRaw('lower(codigo) = lower(?)', [codigo])
    if (exceptoId) consulta.whereNot('id', exceptoId)
    if (await consulta.first()) {
      throw new Exception(mensaje, { status: 409, code: 'E_DUPLICATE' })
    }
  }

  private async assertSubcategoriaLibre(
    actividadId: number,
    codigo: string,
    nombre: string,
    exceptoId?: number
  ) {
    const porCodigo = SubcategoriaEmision.query()
      .where('actividadEmisionId', actividadId)
      .whereRaw('lower(codigo) = lower(?)', [codigo])
    const porNombre = SubcategoriaEmision.query()
      .where('actividadEmisionId', actividadId)
      .whereRaw('lower(nombre) = lower(?)', [nombre])
    if (exceptoId) {
      porCodigo.whereNot('id', exceptoId)
      porNombre.whereNot('id', exceptoId)
    }
    if (await porCodigo.first()) {
      throw new Exception('Ya existe una subcategoría con ese código en la actividad', {
        status: 409,
        code: 'E_DUPLICATE',
      })
    }
    if (await porNombre.first()) {
      throw new Exception('Ya existe una subcategoría con ese nombre en la actividad', {
        status: 409,
        code: 'E_DUPLICATE',
      })
    }
  }

  private async assertActividadLibre(id: number) {
    const hijas = await SubcategoriaEmision.query().where('actividadEmisionId', id).where('estado', true)
    if (hijas.length > 0) {
      throw new Exception('La actividad tiene subcategorías activas', { status: 409, code: 'E_CONFLICT' })
    }
    const fuentes = await db
      .from('actividad_emision_fuente as v')
      .join('fuente_emision as f', 'f.id_fuente_emision', 'v.id_fuente_emision')
      .where('v.id_actividad_emision', id)
      .where('f.estado', true)
      .count('* as total')
    if (Number(fuentes[0]?.total ?? 0) > 0) {
      throw new Exception('La actividad tiene fuentes de emisión activas', { status: 409, code: 'E_CONFLICT' })
    }
    if (await this.actividadTieneMediciones(id)) {
      throw new Exception('La actividad ya tiene mediciones o resultados', { status: 409, code: 'E_CONFLICT' })
    }
  }

  private actividadTieneMediciones(id: number) {
    return estaEnUso(id, [
      { tabla: 'dato_actividad_carbono', columna: 'id_actividad_emision', excluirRechazados: true },
      { tabla: 'resultado_carbono', columna: 'id_actividad_emision' },
    ])
  }

  private subcategoriaEnUso(id: number) {
    return estaEnUso(id, [
      { tabla: 'actividad_emision_fuente', columna: 'id_subcategoria_emision' },
      { tabla: 'dato_actividad_carbono', columna: 'id_subcategoria_emision', excluirRechazados: true },
      { tabla: 'resultado_carbono', columna: 'id_subcategoria_emision' },
    ])
  }

  private fuenteEnUso(id: number) {
    return estaEnUso(id, [
      { tabla: 'factor_emision', columna: 'id_fuente_emision', soloActivos: true },
      { tabla: 'dato_actividad_carbono', columna: 'id_fuente_emision', excluirRechazados: true },
      { tabla: 'resultado_carbono', columna: 'id_fuente_emision' },
    ])
  }
}

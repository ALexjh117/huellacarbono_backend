import UnidadMedida from '#models/unidad_medida'
import DatoActividadCarbonoService from '#services/dato_actividad_carbono_service'
import UnitConversionService, {
  parametrosConversionDesde,
} from '#services/emissions/unit_conversion_service'
import { fechaTexto } from '#services/catalogo_reglas'
import {
  fichaConCatalogo,
  requisitosCalculoFuente,
} from '#services/emissions/calculation_methodologies'
import DatoActividadCarbonoTransformer from '#transformers/dato_actividad_carbono_transformer'
import {
  createDatoActividadCarbonoValidator,
  equivalenciaUnidadValidator,
  listDatoActividadCarbonoValidator,
  opcionesDatoActividadCarbonoValidator,
  updateDatoActividadCarbonoValidator,
} from '#validators/dato_actividad_carbono'
import { Exception } from '@adonisjs/core/exceptions'
import type { HttpContext } from '@adonisjs/core/http'

function unidadSugeridaDe(
  resumen: { unidadEntradaIds: number[] } | null,
  unidades: UnidadMedida[]
) {
  if (!resumen || resumen.unidadEntradaIds.length !== 1) return null
  const unidad = unidades.find((item) => item.id === resumen.unidadEntradaIds[0])
  if (!unidad) return null
  return { id: unidad.id, simbolo: unidad.simbolo, nombre: unidad.nombre }
}

function resourceId(value: string) {
  const id = Number(value)
  if (!Number.isInteger(id) || id < 1) {
    throw new Exception('El papel de carbono no existe', { status: 404, code: 'E_NOT_FOUND' })
  }
  return id
}

export default class DatosActividadCarbonoController {
  async index({ auth, request, serialize }: HttpContext) {
    const query = await request.validateUsing(listDatoActividadCarbonoValidator, {
      data: {
        organizacionId: request.input('organizacionId'),
        periodoId: request.input('periodoId'),
      },
    })
    const datos = await new DatoActividadCarbonoService().list(
      auth.getUserOrFail().id,
      query.organizacionId,
      query.periodoId
    )
    return serialize(DatoActividadCarbonoTransformer.transform(datos))
  }

  async opciones({ auth, request, serialize }: HttpContext) {
    const query = await request.validateUsing(opcionesDatoActividadCarbonoValidator, {
      data: { organizacionId: request.input('organizacionId') },
    })
    const opciones = await new DatoActividadCarbonoService().opciones(
      auth.getUserOrFail().id,
      query.organizacionId
    )
    const codigoPorActividad = new Map(
      opciones.actividadesEmision.map((actividad) => [Number(actividad.id), actividad.codigo])
    )
    const resumenPorFuente = new Map(
      opciones.resumenFactores.map((fila) => [fila.fuenteEmisionId, fila])
    )
    const actividadesPorFuente = new Map<number, string[]>()
    for (const vinculo of opciones.vinculosFuente) {
      const codigo = codigoPorActividad.get(Number(vinculo.actividadEmisionId))
      if (!codigo) continue
      const fuenteId = Number(vinculo.fuenteEmisionId)
      const codigos = actividadesPorFuente.get(fuenteId) ?? []
      if (!codigos.includes(codigo)) codigos.push(codigo)
      actividadesPorFuente.set(fuenteId, codigos)
    }
    return serialize({
      periodos: opciones.periodos.map((periodo) => ({
        id: periodo.id,
        nombre: periodo.nombre,
        fechaInicio: fechaTexto(periodo.fechaInicio),
        fechaFin: fechaTexto(periodo.fechaFin),
        estado: periodo.estado,
      })),
      actividades: opciones.actividades.map((actividad) => ({
        id: actividad.id,
        nombre: actividad.nombre,
        procesoNombre: actividad.proceso.nombre,
      })),
      fuentes: opciones.fuentes.map((fuente) => {
        const resumen = resumenPorFuente.get(fuente.id) ?? null
        const ficha = fichaConCatalogo(
          requisitosCalculoFuente(actividadesPorFuente.get(fuente.id) ?? []),
          resumen
        )
        return {
          id: fuente.id,
          codigo: fuente.codigo,
          nombre: fuente.nombre,
          requisitosCalculo: ficha.requisitos,
          camposParametros: ficha.camposParametros,
          unidadSugerida: unidadSugeridaDe(resumen, opciones.unidades),
        }
      }),
      alcances: opciones.alcances.map((alcance) => ({
        id: alcance.id,
        codigo: alcance.codigo,
        nombre: alcance.nombre,
      })),
      unidades: opciones.unidades.map((unidad) => ({
        id: unidad.id,
        simbolo: unidad.simbolo,
        nombre: unidad.nombre,
      })),
      actividadesEmision: opciones.actividadesEmision.map((actividad) => ({
        id: actividad.id,
        codigo: actividad.codigo,
        nombre: actividad.nombre,
        alcanceId: actividad.alcanceId,
        alcanceCodigo: actividad.alcance.codigo,
      })),
      subcategoriasEmision: opciones.subcategorias.map((subcategoria) => ({
        id: subcategoria.id,
        codigo: subcategoria.codigo,
        nombre: subcategoria.nombre,
        actividadEmisionId: subcategoria.actividadEmisionId,
      })),
      fuentesPorActividadEmision: opciones.vinculosFuente,
    })
  }

  async show({ auth, params, serialize }: HttpContext) {
    const dato = await new DatoActividadCarbonoService().show(
      resourceId(params.id),
      auth.getUserOrFail().id
    )
    return serialize(DatoActividadCarbonoTransformer.transform(dato))
  }

  async equivalencia({ request, serialize }: HttpContext) {
    const payload = await request.validateUsing(equivalenciaUnidadValidator)
    const [origen, destino] = await Promise.all([
      UnidadMedida.find(payload.unidadOrigenId),
      UnidadMedida.find(payload.unidadDestinoId),
    ])
    if (!origen?.estado || !destino?.estado) {
      throw new Exception('La unidad de origen o destino no existe o está inactiva', {
        status: 422,
        code: 'E_VALIDATION',
      })
    }
    const valor = await new UnitConversionService().convert(
      payload.cantidad,
      payload.unidadOrigenId,
      payload.unidadDestinoId,
      parametrosConversionDesde(payload)
    )
    return serialize({
      cantidad: payload.cantidad,
      valor,
      unidadOrigen: { id: origen.id, simbolo: origen.simbolo },
      unidadDestino: { id: destino.id, simbolo: destino.simbolo },
    })
  }

  async store({ auth, request, serialize }: HttpContext) {
    const payload = await request.validateUsing(createDatoActividadCarbonoValidator)
    const dato = await new DatoActividadCarbonoService().crear(auth.getUserOrFail().id, payload)
    return serialize(DatoActividadCarbonoTransformer.transform(dato))
  }

  async update({ auth, params, request, serialize }: HttpContext) {
    const payload = await request.validateUsing(updateDatoActividadCarbonoValidator)
    const dato = await new DatoActividadCarbonoService().actualizar(
      resourceId(params.id),
      auth.getUserOrFail().id,
      payload
    )
    return serialize(DatoActividadCarbonoTransformer.transform(dato))
  }

  async subirSoporte({ auth, params, request, serialize }: HttpContext) {
    const archivo = request.file('archivo', {
      size: '10mb',
      extnames: ['pdf'],
    })
    if (!archivo) {
      throw new Exception('Adjunta un archivo PDF de soporte', {
        status: 422,
        code: 'E_VALIDATION',
      })
    }
    if (archivo.hasErrors) {
      throw new Exception(archivo.errors[0]?.message ?? 'El archivo de soporte no es válido', {
        status: 422,
        code: 'E_VALIDATION',
      })
    }
    const dato = await new DatoActividadCarbonoService().guardarSoporte(
      resourceId(params.id),
      auth.getUserOrFail().id,
      archivo
    )
    return serialize(DatoActividadCarbonoTransformer.transform(dato))
  }

  async descargarSoporte({ auth, params, response }: HttpContext) {
    const soporte = await new DatoActividadCarbonoService().leerSoporte(
      resourceId(params.id),
      auth.getUserOrFail().id
    )
    return response.attachment(soporte.rutaAbsoluta, soporte.nombre, 'inline', true, (error) => {
      if (error) return ['No se encontró el archivo de soporte en el servidor', 404]
      return ['No se pudo enviar el archivo de soporte', 500]
    })
  }

  async eliminarSoporte({ auth, params, serialize }: HttpContext) {
    const dato = await new DatoActividadCarbonoService().eliminarSoporte(
      resourceId(params.id),
      auth.getUserOrFail().id
    )
    return serialize(DatoActividadCarbonoTransformer.transform(dato))
  }
}

import DatoActividadCarbonoService from '#services/dato_actividad_carbono_service'
import RegistroActividadService from '#services/registro_actividad_service'
import {
  createRegistroActividadValidator,
  listRegistroActividadValidator,
  proyectoActividadesValidator,
  updateRegistroActividadValidator,
} from '#validators/registro_actividad'
import { Exception } from '@adonisjs/core/exceptions'
import type { HttpContext } from '@adonisjs/core/http'

function resourceId(value: string) {
  const id = Number(value)
  if (!Number.isInteger(id) || id < 1) {
    throw new Exception('El dato de actividad no existe', { status: 404, code: 'E_NOT_FOUND' })
  }
  return id
}

function numero(valor: unknown) {
  if (valor === undefined || valor === '') return undefined
  return Number(valor)
}

/**
 * Rutas que consume la pantalla Datos de actividad.
 * Un proyecto es una organización. El registro es la cantidad copiada del documento.
 */
export default class RegistroActividadController {
  async projects({ auth, serialize }: HttpContext) {
    const proyectos = await new RegistroActividadService().proyectos(auth.getUserOrFail().id)
    return serialize(proyectos)
  }

  async activities({ auth, request, serialize }: HttpContext) {
    const query = await request.validateUsing(proyectoActividadesValidator, {
      data: { projectId: numero(request.input('projectId')) },
    })
    const actividades = await new RegistroActividadService().actividades(
      auth.getUserOrFail().id,
      query.projectId
    )
    return serialize(actividades)
  }

  async periods({ auth, request, serialize }: HttpContext) {
    const query = await request.validateUsing(proyectoActividadesValidator, {
      data: { projectId: numero(request.input('projectId')) },
    })
    const periodos = await new RegistroActividadService().periodos(
      auth.getUserOrFail().id,
      query.projectId
    )
    return serialize(periodos)
  }

  async emissionSources({ serialize }: HttpContext) {
    return serialize(await new RegistroActividadService().fuentes())
  }

  async emissionScopes({ serialize }: HttpContext) {
    return serialize(await new RegistroActividadService().alcances())
  }

  async index({ auth, request, serialize }: HttpContext) {
    const query = await request.validateUsing(listRegistroActividadValidator, {
      data: {
        projectId: numero(request.input('projectId')),
        periodId: numero(request.input('periodId')),
        activityId: numero(request.input('activityId')),
        emissionSourceId: numero(request.input('emissionSourceId')),
        scopeId: numero(request.input('scopeId')),
      },
    })
    const datos = await new RegistroActividadService().listar(auth.getUserOrFail().id, query)
    return serialize(datos)
  }

  async show({ auth, params, serialize }: HttpContext) {
    const dato = await new RegistroActividadService().ver(
      auth.getUserOrFail().id,
      resourceId(params.id)
    )
    return serialize(dato)
  }

  async store({ auth, request, serialize }: HttpContext) {
    const payload = await request.validateUsing(createRegistroActividadValidator)
    const dato = await new RegistroActividadService().crear(auth.getUserOrFail().id, payload)
    return serialize(dato)
  }

  async update({ auth, params, request, serialize }: HttpContext) {
    const payload = await request.validateUsing(updateRegistroActividadValidator)
    const dato = await new RegistroActividadService().actualizar(
      auth.getUserOrFail().id,
      resourceId(params.id),
      payload
    )
    return serialize(dato)
  }

  async destroy({ auth, params, serialize }: HttpContext) {
    const dato = await new RegistroActividadService().eliminar(
      auth.getUserOrFail().id,
      resourceId(params.id)
    )
    return serialize(dato)
  }

  /**
   * Adjunta el PDF de factura/soporte al mismo registro que usa el cálculo.
   * Reutiliza el servicio de papeles para no divergir la lógica de disco/BD.
   */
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
    await new DatoActividadCarbonoService().guardarSoporte(
      resourceId(params.id),
      auth.getUserOrFail().id,
      archivo
    )
    return serialize(await new RegistroActividadService().ver(auth.getUserOrFail().id, resourceId(params.id)))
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
    await new DatoActividadCarbonoService().eliminarSoporte(
      resourceId(params.id),
      auth.getUserOrFail().id
    )
    return serialize(await new RegistroActividadService().ver(auth.getUserOrFail().id, resourceId(params.id)))
  }
}

import { bandera, resourceId } from '#controllers/catalogos_controller'
import CatalogoEmisionService from '#services/catalogo_emision_service'
import {
  createActividadEmisionValidator,
  createFuenteEmisionValidator,
  createSubcategoriaEmisionValidator,
  updateActividadEmisionValidator,
  updateFuenteEmisionValidator,
  updateSubcategoriaEmisionValidator,
} from '#validators/catalogo_emision'
import {
  ActividadEmisionTransformer,
  FuenteEmisionTransformer,
  SubcategoriaEmisionTransformer,
} from '#transformers/catalogo_emision_transformer'
import { listCatalogoValidator } from '#validators/catalogo'
import type { HttpContext } from '@adonisjs/core/http'

const servicio = () => new CatalogoEmisionService()

export default class CatalogoEmisionController {
  async actividadesIndex({ request, serialize }: HttpContext) {
    const query = await request.validateUsing(listCatalogoValidator, {
      data: { includeInactive: bandera(request.input('includeInactive')) },
    })
    return serialize(
      ActividadEmisionTransformer.transform(
        await servicio().listarActividades(query.includeInactive ?? false)
      )
    )
  }

  async actividadesShow({ params, serialize }: HttpContext) {
    return serialize(
      ActividadEmisionTransformer.transform(
        await servicio().mostrarActividad(resourceId(params.id, 'La actividad de emisión no existe'))
      )
    )
  }

  async actividadesStore({ request, serialize }: HttpContext) {
    const payload = await request.validateUsing(createActividadEmisionValidator)
    return serialize(ActividadEmisionTransformer.transform(await servicio().crearActividad(payload)))
  }

  async actividadesUpdate({ params, request, serialize }: HttpContext) {
    const payload = await request.validateUsing(updateActividadEmisionValidator)
    return serialize(
      ActividadEmisionTransformer.transform(
        await servicio().actualizarActividad(
          resourceId(params.id, 'La actividad de emisión no existe'),
          payload
        )
      )
    )
  }

  async subcategoriasIndex({ request, serialize }: HttpContext) {
    const query = await request.validateUsing(listCatalogoValidator, {
      data: { includeInactive: bandera(request.input('includeInactive')) },
    })
    return serialize(
      SubcategoriaEmisionTransformer.transform(
        await servicio().listarSubcategorias(query.includeInactive ?? false)
      )
    )
  }

  async subcategoriasShow({ params, serialize }: HttpContext) {
    return serialize(
      SubcategoriaEmisionTransformer.transform(
        await servicio().mostrarSubcategoria(
          resourceId(params.id, 'La subcategoría de emisión no existe')
        )
      )
    )
  }

  async subcategoriasStore({ request, serialize }: HttpContext) {
    const payload = await request.validateUsing(createSubcategoriaEmisionValidator)
    return serialize(
      SubcategoriaEmisionTransformer.transform(await servicio().crearSubcategoria(payload))
    )
  }

  async subcategoriasUpdate({ params, request, serialize }: HttpContext) {
    const payload = await request.validateUsing(updateSubcategoriaEmisionValidator)
    return serialize(
      SubcategoriaEmisionTransformer.transform(
        await servicio().actualizarSubcategoria(
          resourceId(params.id, 'La subcategoría de emisión no existe'),
          payload
        )
      )
    )
  }

  async fuentesIndex({ request, serialize }: HttpContext) {
    const query = await request.validateUsing(listCatalogoValidator, {
      data: { includeInactive: bandera(request.input('includeInactive')) },
    })
    return serialize(
      FuenteEmisionTransformer.transform(
        await servicio().listarFuentes(query.includeInactive ?? false)
      )
    )
  }

  async fuentesShow({ params, serialize }: HttpContext) {
    return serialize(
      FuenteEmisionTransformer.transform(
        await servicio().mostrarFuente(resourceId(params.id, 'La fuente de emisión no existe'))
      )
    )
  }

  async fuentesStore({ request, serialize }: HttpContext) {
    const payload = await request.validateUsing(createFuenteEmisionValidator)
    return serialize(FuenteEmisionTransformer.transform(await servicio().crearFuente(payload)))
  }

  async fuentesUpdate({ params, request, serialize }: HttpContext) {
    const payload = await request.validateUsing(updateFuenteEmisionValidator)
    return serialize(
      FuenteEmisionTransformer.transform(
        await servicio().actualizarFuente(
          resourceId(params.id, 'La fuente de emisión no existe'),
          payload
        )
      )
    )
  }
}

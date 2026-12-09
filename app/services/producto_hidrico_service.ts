import ProductoHidrico from '#models/producto_hidrico'
import { limpiar, normalizarCodigo } from '#services/catalogo_reglas'
import { rethrowDatabaseError } from '#services/database_error'
import { Exception } from '@adonisjs/core/exceptions'

type CrearPayload = {
  codigo: string
  nombre: string
  categoria: string
  descripcion?: string | null
}

type ActualizarPayload = Partial<CrearPayload> & { estado?: boolean }

export default class ProductoHidricoService {
  async list(includeInactive = false, categoria?: string, q?: string) {
    const query = ProductoHidrico.query().orderBy('nombre', 'asc')
    if (!includeInactive) query.where('estado', true)
    if (categoria) query.where('categoria', categoria)
    if (q?.trim()) {
      const termino = `%${q.trim()}%`
      query.where((builder) => {
        builder.whereILike('nombre', termino).orWhereILike('codigo', termino)
      })
    }
    return query
  }

  async show(id: number) {
    return ProductoHidrico.query().where('id_producto_hidrico', id).firstOrFail()
  }

  async create(payload: CrearPayload) {
    try {
      return await ProductoHidrico.create({
        codigo: normalizarCodigo(payload.codigo),
        nombre: payload.nombre.trim(),
        categoria: payload.categoria,
        descripcion: limpiar(payload.descripcion) ?? null,
        estado: true,
      })
    } catch (error) {
      rethrowDatabaseError(error, 'No se pudo crear el producto hídrico')
    }
  }

  async update(id: number, payload: ActualizarPayload) {
    const producto = await this.show(id)
    if (payload.codigo !== undefined) producto.codigo = normalizarCodigo(payload.codigo)
    if (payload.nombre !== undefined) producto.nombre = payload.nombre.trim()
    if (payload.categoria !== undefined) producto.categoria = payload.categoria
    if (payload.descripcion !== undefined) producto.descripcion = limpiar(payload.descripcion) ?? null
    if (payload.estado !== undefined) {
      if (producto.estado === false && payload.estado === false) {
        throw new Exception('El producto ya está deshabilitado', {
          status: 409,
          code: 'E_CONFLICT',
        })
      }
      producto.estado = payload.estado
    }
    try {
      await producto.save()
      return producto
    } catch (error) {
      rethrowDatabaseError(error, 'No se pudo actualizar el producto hídrico')
    }
  }
}

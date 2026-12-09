import vine from '@vinejs/vine'

const CATEGORIAS = [
  'ALIMENTO',
  'AGRICOLA',
  'MATERIA_PRIMA',
  'PROCESADO',
  'EMPAQUE',
  'INSUMO',
  'OTRO',
] as const

export const listProductoHidricoValidator = vine.create({
  includeInactive: vine.boolean().optional(),
  categoria: vine.enum(CATEGORIAS).optional(),
  q: vine.string().trim().maxLength(100).optional(),
})

export const createProductoHidricoValidator = vine.create({
  codigo: vine.string().trim().minLength(1).maxLength(50),
  nombre: vine.string().trim().minLength(1).maxLength(150),
  categoria: vine.enum(CATEGORIAS),
  descripcion: vine.string().trim().maxLength(2000).nullable().optional(),
})

export const updateProductoHidricoValidator = vine.create({
  codigo: vine.string().trim().minLength(1).maxLength(50).optional(),
  nombre: vine.string().trim().minLength(1).maxLength(150).optional(),
  categoria: vine.enum(CATEGORIAS).optional(),
  descripcion: vine.string().trim().maxLength(2000).nullable().optional(),
  estado: vine.boolean().optional(),
})

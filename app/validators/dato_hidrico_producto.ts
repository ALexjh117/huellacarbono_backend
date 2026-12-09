import vine from '@vinejs/vine'

const cantidad = () =>
  vine
    .string()
    .trim()
    .regex(/^(?:0|[1-9]\d{0,15})(?:\.\d{1,8})?$/)

const fecha = () =>
  vine
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/)

export const listDatoHidricoProductoValidator = vine.create({
  organizacionId: vine.number().positive(),
  periodoId: vine.number().positive().optional(),
  sedeId: vine.number().positive().optional(),
})

export const createDatoHidricoProductoValidator = vine.create({
  organizacionId: vine.number().positive(),
  periodoId: vine.number().positive(),
  sedeId: vine.number().positive().nullable().optional(),
  productoHidricoId: vine.number().positive(),
  factorHidricoProductoId: vine.number().positive().nullable().optional(),
  unidadId: vine.number().positive(),
  cantidad: cantidad(),
  paisOrigen: vine.string().trim().maxLength(100).nullable().optional(),
  regionOrigen: vine.string().trim().maxLength(150).nullable().optional(),
  fuenteDato: vine.string().trim().maxLength(255).nullable().optional(),
  observacion: vine.string().trim().maxLength(2000).nullable().optional(),
  fechaDato: fecha().nullable().optional(),
})

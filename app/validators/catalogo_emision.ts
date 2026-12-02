import vine from '@vinejs/vine'

const codigo = (max: number) =>
  vine
    .string()
    .trim()
    .minLength(2)
    .maxLength(max)
    .regex(/^[A-Za-z0-9][A-Za-z0-9._-]*$/)

const nombre = (max: number) => vine.string().trim().minLength(2).maxLength(max)

export const createActividadEmisionValidator = vine.create({
  alcanceId: vine.number().positive(),
  codigo: codigo(20),
  nombre: nombre(200),
})

export const updateActividadEmisionValidator = vine.create({
  alcanceId: vine.number().positive().optional(),
  codigo: codigo(20).optional(),
  nombre: nombre(200).optional(),
  active: vine.boolean().optional(),
})

export const createSubcategoriaEmisionValidator = vine.create({
  actividadEmisionId: vine.number().positive(),
  codigo: codigo(40),
  nombre: nombre(200),
})

export const updateSubcategoriaEmisionValidator = vine.create({
  actividadEmisionId: vine.number().positive().optional(),
  codigo: codigo(40).optional(),
  nombre: nombre(200).optional(),
  active: vine.boolean().optional(),
})

export const createFuenteEmisionValidator = vine.create({
  actividadEmisionId: vine.number().positive(),
  subcategoriaEmisionId: vine.number().positive().nullable().optional(),
  codigo: codigo(30),
  nombre: nombre(200),
  descripcion: vine.string().trim().maxLength(2000).nullable().optional(),
})

export const updateFuenteEmisionValidator = vine.create({
  actividadEmisionId: vine.number().positive().optional(),
  subcategoriaEmisionId: vine.number().positive().nullable().optional(),
  codigo: codigo(30).optional(),
  nombre: nombre(200).optional(),
  descripcion: vine.string().trim().maxLength(2000).nullable().optional(),
  active: vine.boolean().optional(),
})

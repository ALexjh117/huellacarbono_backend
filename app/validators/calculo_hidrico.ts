import vine from '@vinejs/vine'

export const listCalculoHidricoValidator = vine.create({
  organizacionId: vine.number().positive().optional(),
  periodoId: vine.number().positive().optional(),
  sedeId: vine.number().positive().optional(),
})

export const opcionesCalculoHidricoValidator = vine.create({
  organizacionId: vine.number().positive(),
})

export const createCalculoHidricoValidator = vine.create({
  organizacionId: vine.number().positive(),
  periodoId: vine.number().positive(),
  versionId: vine.number().positive(),
  sedeId: vine.number().positive().nullable().optional(),
  ambito: vine.enum(['SEDE', 'ORGANIZACION'] as const).optional(),
  observacion: vine.string().trim().maxLength(2000).nullable().optional(),
  datoHidricoIds: vine.array(vine.number().positive()).optional(),
  datoHidricoProductoIds: vine.array(vine.number().positive()).optional(),
})

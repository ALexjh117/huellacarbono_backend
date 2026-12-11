import vine from '@vinejs/vine'

const porcentaje = () =>
  vine
    .number()
    .min(0.01)
    .max(100)
    .decimal([0, 2])

export const seguimientoHidricoValidator = vine.create({
  organizacionId: vine.number().positive().withoutDecimals(),
  sedeId: vine.number().positive().withoutDecimals().optional(),
})

export const listMetaHidricaValidator = vine.create({
  organizacionId: vine.number().positive().withoutDecimals(),
  sedeId: vine.number().positive().withoutDecimals().optional(),
})

export const createMetaHidricaValidator = vine.create({
  sedeId: vine.number().positive().withoutDecimals(),
  periodoId: vine.number().positive().withoutDecimals(),
  porcentajeReduccion: porcentaje(),
  observacion: vine.string().trim().maxLength(500).nullable().optional(),
})

export const updateMetaHidricaValidator = vine.create({
  porcentajeReduccion: porcentaje().optional(),
  observacion: vine.string().trim().maxLength(500).nullable().optional(),
  active: vine.boolean().optional(),
})

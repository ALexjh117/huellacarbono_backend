import vine from '@vinejs/vine'

const cantidad = () =>
  vine
    .string()
    .trim()
    .regex(/^(?:0|[1-9]\d{0,15})(?:\.\d{1,8})?$/)

export const proyectoActividadesValidator = vine.create({
  projectId: vine.number().positive(),
})

export const listRegistroActividadValidator = vine.create({
  projectId: vine.number().positive(),
  periodId: vine.number().positive().optional(),
  activityId: vine.number().positive().optional(),
  emissionSourceId: vine.number().positive().optional(),
  scopeId: vine.number().positive().optional(),
})

export const createRegistroActividadValidator = vine.create({
  projectId: vine.number().positive(),
  activityId: vine.number().positive(),
  periodId: vine.number().positive(),
  emissionSourceId: vine.number().positive(),
  scopeId: vine.number().positive(),
  unitId: vine.number().positive(),
  quantity: cantidad(),
  whatToCopy: vine.string().trim().minLength(1).maxLength(255),
  document: vine.string().trim().minLength(1).maxLength(255),
})

export const updateRegistroActividadValidator = vine.create({
  activityId: vine.number().positive().optional(),
  periodId: vine.number().positive().optional(),
  emissionSourceId: vine.number().positive().optional(),
  scopeId: vine.number().positive().optional(),
  unitId: vine.number().positive().optional(),
  quantity: cantidad().optional(),
  whatToCopy: vine.string().trim().minLength(1).maxLength(255).optional(),
  document: vine.string().trim().minLength(1).maxLength(255).optional(),
})

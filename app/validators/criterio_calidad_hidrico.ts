import vine from '@vinejs/vine'

const concentracion = () =>
  vine
    .string()
    .trim()
    .regex(/^(?:0|[1-9]\d{0,11})(?:\.\d{1,12})?$/)

const fecha = () =>
  vine
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/)

export const listCriterioCalidadValidator = vine.create({
  contaminanteHidricoId: vine.number().positive().optional(),
  includeInactive: vine.boolean().optional(),
  vigentesEn: fecha().optional(),
})

export const createCriterioCalidadValidator = vine.create({
  contaminanteHidricoId: vine.number().positive(),
  unidadConcentracionId: vine.number().positive(),
  cuerpoReceptor: vine.string().trim().minLength(2).maxLength(150),
  concentracionMaxima: concentracion(),
  concentracionNatural: concentracion().optional(),
  fuente: vine.string().trim().minLength(2).maxLength(255),
  fechaCriterio: fecha(),
  fechaInicioVigencia: fecha(),
  fechaFinVigencia: fecha().nullable().optional(),
})

export const updateCriterioCalidadValidator = vine.create({
  unidadConcentracionId: vine.number().positive().optional(),
  cuerpoReceptor: vine.string().trim().minLength(2).maxLength(150).optional(),
  concentracionMaxima: concentracion().optional(),
  concentracionNatural: concentracion().optional(),
  fuente: vine.string().trim().minLength(2).maxLength(255).optional(),
  fechaCriterio: fecha().optional(),
  fechaInicioVigencia: fecha().optional(),
  fechaFinVigencia: fecha().nullable().optional(),
  active: vine.boolean().optional(),
})

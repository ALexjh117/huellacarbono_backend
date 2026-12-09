import vine from '@vinejs/vine'

const APROBACION = ['BORRADOR', 'PENDIENTE', 'APROBADO', 'RECHAZADO'] as const

const factorDecimal = () =>
  vine
    .string()
    .trim()
    .regex(/^(?:0|[1-9]\d{0,13})(?:\.\d{1,10})?$/)
    .nullable()
    .optional()

const fecha = () =>
  vine
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/)

export const listFactorHidricoProductoValidator = vine.create({
  productoHidricoId: vine.number().positive().optional(),
  includeInactive: vine.boolean().optional(),
  soloAprobados: vine.boolean().optional(),
  vigentesEn: fecha().optional(),
})

export const createFactorHidricoProductoValidator = vine.create({
  productoHidricoId: vine.number().positive(),
  unidadFuncionalId: vine.number().positive(),
  unidadFactorId: vine.number().positive(),
  factorVerde: factorDecimal(),
  factorAzul: factorDecimal(),
  factorGris: factorDecimal(),
  factorTotal: factorDecimal(),
  paisProduccion: vine.string().trim().maxLength(100).nullable().optional(),
  region: vine.string().trim().maxLength(150).nullable().optional(),
  sistemaProductivo: vine.string().trim().maxLength(150).nullable().optional(),
  anioReferencia: vine.number().min(1900).max(2100).nullable().optional(),
  fuenteBibliografica: vine.string().trim().minLength(1).maxLength(255),
  metodologia: vine.string().trim().maxLength(150).nullable().optional(),
  fechaInicioVigencia: fecha(),
  fechaFinVigencia: fecha().nullable().optional(),
  estadoAprobacion: vine.enum(APROBACION).optional(),
  esReferenciaGlobal: vine.boolean().optional(),
})

export const updateFactorHidricoProductoValidator = vine.create({
  unidadFuncionalId: vine.number().positive().optional(),
  unidadFactorId: vine.number().positive().optional(),
  factorVerde: factorDecimal(),
  factorAzul: factorDecimal(),
  factorGris: factorDecimal(),
  factorTotal: factorDecimal(),
  paisProduccion: vine.string().trim().maxLength(100).nullable().optional(),
  region: vine.string().trim().maxLength(150).nullable().optional(),
  sistemaProductivo: vine.string().trim().maxLength(150).nullable().optional(),
  anioReferencia: vine.number().min(1900).max(2100).nullable().optional(),
  fuenteBibliografica: vine.string().trim().minLength(1).maxLength(255).optional(),
  metodologia: vine.string().trim().maxLength(150).nullable().optional(),
  fechaInicioVigencia: fecha().optional(),
  fechaFinVigencia: fecha().nullable().optional(),
  estadoAprobacion: vine.enum(APROBACION).optional(),
  esReferenciaGlobal: vine.boolean().optional(),
  estado: vine.boolean().optional(),
})

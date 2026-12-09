import vine from '@vinejs/vine'

const ESTADOS = ['REGISTRADO', 'VALIDADO', 'RECHAZADO', 'PENDIENTE'] as const
const TIPOS = ['CULTIVO', 'BALANCE', 'VERTIMIENTO', 'GENERICO'] as const

const cantidad = () =>
  vine
    .string()
    .trim()
    .regex(/^(?:0|[1-9]\d{0,15})(?:\.\d{1,8})?$/)

const cantidadPositiva = () =>
  vine
    .string()
    .trim()
    .regex(/^(?:[1-9]\d{0,15})(?:\.\d{1,8})?$/)

const decimalOpcional = () =>
  vine
    .string()
    .trim()
    .regex(/^(?:0|[1-9]\d{0,15})(?:\.\d{1,8})?$/)
    .nullable()
    .optional()

const fecha = () =>
  vine
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/)

export const listDatoHidricoValidator = vine.create({
  organizacionId: vine.number().positive(),
  periodoId: vine.number().positive().optional(),
  sedeId: vine.number().positive().optional(),
  tipoRegistro: vine.enum(TIPOS).optional(),
})

export const opcionesDatoHidricoValidator = vine.create({
  organizacionId: vine.number().positive(),
  sedeId: vine.number().positive().optional(),
})

const detalleCultivo = vine.object({
  cultivo: vine.string().trim().minLength(1).maxLength(150),
  areaCultivada: cantidadPositiva(),
  unidadAreaId: vine.number().positive(),
  et0: decimalOpcional(),
  coeficienteCultivo: decimalOpcional(),
  precipitacionEfectiva: decimalOpcional(),
  etVerde: decimalOpcional(),
  rendimiento: decimalOpcional(),
  unidadRendimientoId: vine.number().positive().nullable().optional(),
  fechaInicioCiclo: fecha().nullable().optional(),
  fechaFinCiclo: fecha().nullable().optional(),
  observacion: vine.string().trim().maxLength(2000).nullable().optional(),
})

const detalleBalance = vine.object({
  cantidadCaptada: decimalOpcional(),
  cantidadEvaporada: decimalOpcional(),
  cantidadIncorporada: decimalOpcional(),
  cantidadRetornada: decimalOpcional(),
  unidadVolumenId: vine.number().positive(),
  lugarRetorno: vine.string().trim().maxLength(150).nullable().optional(),
  cuencaOrigen: vine.string().trim().maxLength(150).nullable().optional(),
  cuencaDestino: vine.string().trim().maxLength(150).nullable().optional(),
  retornoValido: vine.boolean().optional(),
  esReutilizacion: vine.boolean().optional(),
  observacion: vine.string().trim().maxLength(2000).nullable().optional(),
})

const detalleVertimiento = vine.object({
  contaminanteHidricoId: vine.number().positive(),
  criterioCalidadHidricoId: vine.number().positive().nullable().optional(),
  volumenDescarga: cantidad(),
  unidadVolumenId: vine.number().positive(),
  concentracionEfluente: vine
    .string()
    .trim()
    .regex(/^(?:0|[1-9]\d{0,11})(?:\.\d{1,12})?$/),
  concentracionNatural: vine
    .string()
    .trim()
    .regex(/^(?:0|[1-9]\d{0,11})(?:\.\d{1,12})?$/)
    .nullable()
    .optional(),
  concentracionMaxima: vine
    .string()
    .trim()
    .regex(/^(?:0|[1-9]\d{0,11})(?:\.\d{1,12})?$/)
    .nullable()
    .optional(),
  unidadConcentracionId: vine.number().positive(),
  cuerpoReceptor: vine.string().trim().maxLength(150).nullable().optional(),
  fuenteCriterio: vine.string().trim().maxLength(255).nullable().optional(),
  fechaCriterio: fecha().nullable().optional(),
  cargaContaminante: vine
    .string()
    .trim()
    .regex(/^(?:0|[1-9]\d{0,11})(?:\.\d{1,12})?$/)
    .nullable()
    .optional(),
  observacion: vine.string().trim().maxLength(2000).nullable().optional(),
})

export const createDatoHidricoValidator = vine.create({
  actividadId: vine.number().positive(),
  periodoId: vine.number().positive(),
  tipoRegistro: vine.enum(TIPOS),
  tipoAguaId: vine.number().positive().nullable().optional(),
  componenteHidricoId: vine.number().positive().nullable().optional(),
  unidadId: vine.number().positive(),
  cantidad: cantidad(),
  fechaDato: fecha().nullable().optional(),
  fuenteDato: vine.string().trim().maxLength(255).nullable().optional(),
  observacion: vine.string().trim().maxLength(2000).nullable().optional(),
  detalleCultivo: detalleCultivo.optional(),
  detalleBalance: detalleBalance.optional(),
  detalleVertimiento: detalleVertimiento.optional(),
})

export const updateDatoHidricoValidator = vine.create({
  actividadId: vine.number().positive().optional(),
  periodoId: vine.number().positive().optional(),
  tipoRegistro: vine.enum(TIPOS).optional(),
  tipoAguaId: vine.number().positive().nullable().optional(),
  componenteHidricoId: vine.number().positive().nullable().optional(),
  unidadId: vine.number().positive().optional(),
  cantidad: cantidad().optional(),
  fechaDato: fecha().nullable().optional(),
  fuenteDato: vine.string().trim().maxLength(255).nullable().optional(),
  observacion: vine.string().trim().maxLength(2000).nullable().optional(),
  estadoRegistro: vine.enum(ESTADOS).optional(),
  detalleCultivo: detalleCultivo.optional(),
  detalleBalance: detalleBalance.optional(),
  detalleVertimiento: detalleVertimiento.optional(),
})

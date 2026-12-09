import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import ResultadoHidrico from '#models/resultado_hidrico'

export default class ResultadoHidricoDetalle extends BaseModel {
  static table = 'resultado_hidrico_detalle'

  @column({ isPrimary: true, columnName: 'id_resultado_hidrico_detalle' })
  declare id: number

  @column({ columnName: 'id_resultado_hidrico' })
  declare resultadoHidricoId: number

  @column()
  declare formula: string

  @column()
  declare variables: Record<string, string | number | boolean | null>

  @column({ columnName: 'parametros_aplicados' })
  declare parametrosAplicados: Record<string, string | number | boolean | null>

  @column({ columnName: 'factor_aplicado' })
  declare factorAplicado: Record<string, string | number | boolean | null> | null

  @column()
  declare conversion: Record<string, string | number | boolean | null> | null

  @column()
  declare notas: string | null

  @belongsTo(() => ResultadoHidrico, { foreignKey: 'resultadoHidricoId' })
  declare resultado: BelongsTo<typeof ResultadoHidrico>
}

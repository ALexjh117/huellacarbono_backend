import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { DateTime } from 'luxon'
import DatoHidrico from '#models/dato_hidrico'
import UnidadMedida from '#models/unidad_medida'

export default class DetalleCultivoHidrico extends BaseModel {
  static table = 'detalle_cultivo_hidrico'

  @column({ isPrimary: true, columnName: 'id_dato_hidrico' })
  declare datoHidricoId: number

  @column()
  declare cultivo: string

  @column({ columnName: 'area_cultivada' })
  declare areaCultivada: string

  @column({ columnName: 'id_unidad_area' })
  declare unidadAreaId: number

  @column({ columnName: 'et0' })
  declare et0: string | null

  @column({ columnName: 'coeficiente_cultivo' })
  declare coeficienteCultivo: string | null

  @column({ columnName: 'precipitacion_efectiva' })
  declare precipitacionEfectiva: string | null

  @column({ columnName: 'et_verde' })
  declare etVerde: string | null

  @column()
  declare rendimiento: string | null

  @column({ columnName: 'id_unidad_rendimiento' })
  declare unidadRendimientoId: number | null

  @column.date({ columnName: 'fecha_inicio_ciclo' })
  declare fechaInicioCiclo: DateTime | null

  @column.date({ columnName: 'fecha_fin_ciclo' })
  declare fechaFinCiclo: DateTime | null

  @column()
  declare observacion: string | null

  @belongsTo(() => DatoHidrico, { foreignKey: 'datoHidricoId' })
  declare datoHidrico: BelongsTo<typeof DatoHidrico>

  @belongsTo(() => UnidadMedida, { foreignKey: 'unidadAreaId' })
  declare unidadArea: BelongsTo<typeof UnidadMedida>

  @belongsTo(() => UnidadMedida, { foreignKey: 'unidadRendimientoId' })
  declare unidadRendimiento: BelongsTo<typeof UnidadMedida>
}

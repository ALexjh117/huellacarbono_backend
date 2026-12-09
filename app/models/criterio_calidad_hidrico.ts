import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { DateTime } from 'luxon'
import ContaminanteHidrico from '#models/contaminante_hidrico'
import UnidadMedida from '#models/unidad_medida'

export default class CriterioCalidadHidrico extends BaseModel {
  static table = 'criterio_calidad_hidrico'

  @column({ isPrimary: true, columnName: 'id_criterio_calidad_hidrico' })
  declare id: number

  @column({ columnName: 'id_contaminante_hidrico' })
  declare contaminanteHidricoId: number

  @column({ columnName: 'id_unidad_concentracion' })
  declare unidadConcentracionId: number

  @column({ columnName: 'cuerpo_receptor' })
  declare cuerpoReceptor: string

  @column({ columnName: 'concentracion_maxima' })
  declare concentracionMaxima: string

  @column({ columnName: 'concentracion_natural' })
  declare concentracionNatural: string

  @column()
  declare fuente: string

  @column.date({ columnName: 'fecha_criterio' })
  declare fechaCriterio: DateTime

  @column.date({ columnName: 'fecha_inicio_vigencia' })
  declare fechaInicioVigencia: DateTime

  @column.date({ columnName: 'fecha_fin_vigencia' })
  declare fechaFinVigencia: DateTime | null

  @column()
  declare estado: boolean

  @belongsTo(() => ContaminanteHidrico, { foreignKey: 'contaminanteHidricoId' })
  declare contaminante: BelongsTo<typeof ContaminanteHidrico>

  @belongsTo(() => UnidadMedida, { foreignKey: 'unidadConcentracionId' })
  declare unidadConcentracion: BelongsTo<typeof UnidadMedida>
}

import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { DateTime } from 'luxon'
import ContaminanteHidrico from '#models/contaminante_hidrico'
import CriterioCalidadHidrico from '#models/criterio_calidad_hidrico'
import DatoHidrico from '#models/dato_hidrico'
import UnidadMedida from '#models/unidad_medida'

export default class DetalleVertimientoHidrico extends BaseModel {
  static table = 'detalle_vertimiento_hidrico'

  @column({ isPrimary: true, columnName: 'id_dato_hidrico' })
  declare datoHidricoId: number

  @column({ columnName: 'id_contaminante_hidrico' })
  declare contaminanteHidricoId: number

  @column({ columnName: 'id_criterio_calidad_hidrico' })
  declare criterioCalidadHidricoId: number | null

  @column({ columnName: 'volumen_descarga' })
  declare volumenDescarga: string

  @column({ columnName: 'id_unidad_volumen' })
  declare unidadVolumenId: number

  @column({ columnName: 'concentracion_efluente' })
  declare concentracionEfluente: string

  @column({ columnName: 'concentracion_natural' })
  declare concentracionNatural: string | null

  @column({ columnName: 'concentracion_maxima' })
  declare concentracionMaxima: string | null

  @column({ columnName: 'id_unidad_concentracion' })
  declare unidadConcentracionId: number

  @column({ columnName: 'cuerpo_receptor' })
  declare cuerpoReceptor: string | null

  @column({ columnName: 'fuente_criterio' })
  declare fuenteCriterio: string | null

  @column.date({ columnName: 'fecha_criterio' })
  declare fechaCriterio: DateTime | null

  @column({ columnName: 'carga_contaminante' })
  declare cargaContaminante: string | null

  @column()
  declare observacion: string | null

  @belongsTo(() => DatoHidrico, { foreignKey: 'datoHidricoId' })
  declare datoHidrico: BelongsTo<typeof DatoHidrico>

  @belongsTo(() => ContaminanteHidrico, { foreignKey: 'contaminanteHidricoId' })
  declare contaminante: BelongsTo<typeof ContaminanteHidrico>

  @belongsTo(() => CriterioCalidadHidrico, { foreignKey: 'criterioCalidadHidricoId' })
  declare criterio: BelongsTo<typeof CriterioCalidadHidrico>

  @belongsTo(() => UnidadMedida, { foreignKey: 'unidadVolumenId' })
  declare unidadVolumen: BelongsTo<typeof UnidadMedida>

  @belongsTo(() => UnidadMedida, { foreignKey: 'unidadConcentracionId' })
  declare unidadConcentracion: BelongsTo<typeof UnidadMedida>
}

import { BaseModel, belongsTo, column, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import { DateTime } from 'luxon'
import Actividad from '#models/actividad'
import CalculoHidrico from '#models/calculo_hidrico'
import ComponenteHidrico from '#models/componente_hidrico'
import DatoHidrico from '#models/dato_hidrico'
import DatoHidricoProducto from '#models/dato_hidrico_producto'
import ResultadoHidricoDetalle from '#models/resultado_hidrico_detalle'
import UnidadMedida from '#models/unidad_medida'

export default class ResultadoHidrico extends BaseModel {
  static table = 'resultado_hidrico'

  @column({ isPrimary: true, columnName: 'id_resultado_hidrico' })
  declare id: number

  @column({ columnName: 'id_calculo_hidrico' })
  declare calculoHidricoId: number

  @column({ columnName: 'id_actividad' })
  declare actividadId: number | null

  @column({ columnName: 'id_componente_hidrico' })
  declare componenteHidricoId: number

  @column({ columnName: 'id_unidad' })
  declare unidadId: number

  @column()
  declare valor: string

  @column()
  declare modalidad: 'DIRECTO' | 'INDIRECTO'

  @column({ columnName: 'id_dato_hidrico' })
  declare datoHidricoId: number | null

  @column({ columnName: 'id_dato_hidrico_producto' })
  declare datoHidricoProductoId: number | null

  @column()
  declare formula: string | null

  @column({ columnName: 'version_metodologica' })
  declare versionMetodologica: string | null

  @column({ columnName: 'fuente_metodologica' })
  declare fuenteMetodologica: string | null

  @column({ columnName: 'cantidad_original' })
  declare cantidadOriginal: string | null

  @column({ columnName: 'id_unidad_original' })
  declare unidadOriginalId: number | null

  @column({ columnName: 'cantidad_convertida' })
  declare cantidadConvertida: string | null

  @column({ columnName: 'id_unidad_convertida' })
  declare unidadConvertidaId: number | null

  @column.dateTime({ columnName: 'fecha_creacion' })
  declare fechaCreacion: DateTime | null

  @belongsTo(() => CalculoHidrico, { foreignKey: 'calculoHidricoId' })
  declare calculo: BelongsTo<typeof CalculoHidrico>

  @belongsTo(() => Actividad, { foreignKey: 'actividadId' })
  declare actividad: BelongsTo<typeof Actividad>

  @belongsTo(() => ComponenteHidrico, { foreignKey: 'componenteHidricoId' })
  declare componenteHidrico: BelongsTo<typeof ComponenteHidrico>

  @belongsTo(() => UnidadMedida, { foreignKey: 'unidadId' })
  declare unidad: BelongsTo<typeof UnidadMedida>

  @belongsTo(() => DatoHidrico, { foreignKey: 'datoHidricoId' })
  declare datoHidrico: BelongsTo<typeof DatoHidrico>

  @belongsTo(() => DatoHidricoProducto, { foreignKey: 'datoHidricoProductoId' })
  declare datoHidricoProducto: BelongsTo<typeof DatoHidricoProducto>

  @belongsTo(() => UnidadMedida, { foreignKey: 'unidadOriginalId' })
  declare unidadOriginal: BelongsTo<typeof UnidadMedida>

  @belongsTo(() => UnidadMedida, { foreignKey: 'unidadConvertidaId' })
  declare unidadConvertida: BelongsTo<typeof UnidadMedida>

  @hasMany(() => ResultadoHidricoDetalle, { foreignKey: 'resultadoHidricoId' })
  declare detalles: HasMany<typeof ResultadoHidricoDetalle>
}

import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { DateTime } from 'luxon'
import FactorHidricoProducto from '#models/factor_hidrico_producto'
import Organizacion from '#models/organizacion'
import PeriodoMedicion from '#models/periodo_medicion'
import ProductoHidrico from '#models/producto_hidrico'
import Sede from '#models/sede'
import UnidadMedida from '#models/unidad_medida'
import Usuario from '#models/usuario'

export default class DatoHidricoProducto extends BaseModel {
  static table = 'dato_hidrico_producto'

  @column({ isPrimary: true, columnName: 'id_dato_hidrico_producto' })
  declare id: number

  @column({ columnName: 'id_organizacion' })
  declare organizacionId: number

  @column({ columnName: 'id_sede' })
  declare sedeId: number | null

  @column({ columnName: 'id_periodo' })
  declare periodoId: number

  @column({ columnName: 'id_producto_hidrico' })
  declare productoHidricoId: number

  @column({ columnName: 'id_factor_hidrico_producto' })
  declare factorHidricoProductoId: number | null

  @column({ columnName: 'id_unidad' })
  declare unidadId: number

  @column({ columnName: 'id_unidad_normalizada' })
  declare unidadNormalizadaId: number | null

  @column({ columnName: 'id_usuario_registro' })
  declare usuarioRegistroId: number

  @column()
  declare cantidad: string

  @column({ columnName: 'cantidad_normalizada' })
  declare cantidadNormalizada: string | null

  @column({ columnName: 'pais_origen' })
  declare paisOrigen: string | null

  @column({ columnName: 'region_origen' })
  declare regionOrigen: string | null

  @column({ columnName: 'fuente_dato' })
  declare fuenteDato: string | null

  @column()
  declare observacion: string | null

  @column({ columnName: 'estado_registro' })
  declare estadoRegistro: string

  @column.date({ columnName: 'fecha_dato' })
  declare fechaDato: DateTime | null

  @column.dateTime({ columnName: 'fecha_registro' })
  declare fechaRegistro: DateTime | null

  @column.dateTime({ columnName: 'fecha_actualizacion' })
  declare fechaActualizacion: DateTime | null

  @belongsTo(() => Organizacion, { foreignKey: 'organizacionId' })
  declare organizacion: BelongsTo<typeof Organizacion>

  @belongsTo(() => Sede, { foreignKey: 'sedeId' })
  declare sede: BelongsTo<typeof Sede>

  @belongsTo(() => PeriodoMedicion, { foreignKey: 'periodoId' })
  declare periodo: BelongsTo<typeof PeriodoMedicion>

  @belongsTo(() => ProductoHidrico, { foreignKey: 'productoHidricoId' })
  declare producto: BelongsTo<typeof ProductoHidrico>

  @belongsTo(() => FactorHidricoProducto, { foreignKey: 'factorHidricoProductoId' })
  declare factor: BelongsTo<typeof FactorHidricoProducto>

  @belongsTo(() => UnidadMedida, { foreignKey: 'unidadId' })
  declare unidad: BelongsTo<typeof UnidadMedida>

  @belongsTo(() => UnidadMedida, { foreignKey: 'unidadNormalizadaId' })
  declare unidadNormalizada: BelongsTo<typeof UnidadMedida>

  @belongsTo(() => Usuario, { foreignKey: 'usuarioRegistroId' })
  declare usuarioRegistro: BelongsTo<typeof Usuario>
}

import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { DateTime } from 'luxon'
import ProductoHidrico from '#models/producto_hidrico'
import UnidadMedida from '#models/unidad_medida'

export default class FactorHidricoProducto extends BaseModel {
  static table = 'factor_hidrico_producto'

  @column({ isPrimary: true, columnName: 'id_factor_hidrico_producto' })
  declare id: number

  @column({ columnName: 'id_producto_hidrico' })
  declare productoHidricoId: number

  @column({ columnName: 'id_unidad_funcional' })
  declare unidadFuncionalId: number

  @column({ columnName: 'id_unidad_factor' })
  declare unidadFactorId: number

  /** NULL = no disponible. Nunca se interpreta como cero. */
  @column({ columnName: 'factor_verde' })
  declare factorVerde: string | null

  @column({ columnName: 'factor_azul' })
  declare factorAzul: string | null

  @column({ columnName: 'factor_gris' })
  declare factorGris: string | null

  @column({ columnName: 'factor_total' })
  declare factorTotal: string | null

  @column({ columnName: 'pais_produccion' })
  declare paisProduccion: string | null

  @column()
  declare region: string | null

  @column({ columnName: 'sistema_productivo' })
  declare sistemaProductivo: string | null

  @column({ columnName: 'anio_referencia' })
  declare anioReferencia: number | null

  @column({ columnName: 'fuente_bibliografica' })
  declare fuenteBibliografica: string

  @column()
  declare metodologia: string | null

  @column.date({ columnName: 'fecha_inicio_vigencia' })
  declare fechaInicioVigencia: DateTime

  @column.date({ columnName: 'fecha_fin_vigencia' })
  declare fechaFinVigencia: DateTime | null

  @column({ columnName: 'estado_aprobacion' })
  declare estadoAprobacion: 'BORRADOR' | 'PENDIENTE' | 'APROBADO' | 'RECHAZADO'

  @column({ columnName: 'es_referencia_global' })
  declare esReferenciaGlobal: boolean

  @column()
  declare estado: boolean

  @column.dateTime({ columnName: 'fecha_creacion' })
  declare fechaCreacion: DateTime | null

  @belongsTo(() => ProductoHidrico, { foreignKey: 'productoHidricoId' })
  declare producto: BelongsTo<typeof ProductoHidrico>

  @belongsTo(() => UnidadMedida, { foreignKey: 'unidadFuncionalId' })
  declare unidadFuncional: BelongsTo<typeof UnidadMedida>

  @belongsTo(() => UnidadMedida, { foreignKey: 'unidadFactorId' })
  declare unidadFactor: BelongsTo<typeof UnidadMedida>
}

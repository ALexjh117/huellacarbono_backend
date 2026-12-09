import { BaseModel, belongsTo, column, hasMany, manyToMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany, ManyToMany } from '@adonisjs/lucid/types/relations'
import { DateTime } from 'luxon'
import DatoHidrico from '#models/dato_hidrico'
import DatoHidricoProducto from '#models/dato_hidrico_producto'
import FactorHidricoProducto from '#models/factor_hidrico_producto'
import MetodologiaVersion from '#models/metodologia_version'
import Organizacion from '#models/organizacion'
import PeriodoMedicion from '#models/periodo_medicion'
import ResultadoHidrico from '#models/resultado_hidrico'
import Sede from '#models/sede'
import UnidadMedida from '#models/unidad_medida'
import Usuario from '#models/usuario'

export default class CalculoHidrico extends BaseModel {
  static table = 'calculo_hidrico'

  @column({ isPrimary: true, columnName: 'id_calculo_hidrico' })
  declare id: number

  @column({ columnName: 'id_organizacion' })
  declare organizacionId: number

  @column({ columnName: 'id_sede' })
  declare sedeId: number | null

  @column({ columnName: 'id_periodo' })
  declare periodoId: number

  @column({ columnName: 'id_version' })
  declare versionId: number

  @column({ columnName: 'id_usuario' })
  declare usuarioId: number

  @column()
  declare ambito: 'SEDE' | 'ORGANIZACION'

  @column.dateTime({ columnName: 'fecha_calculo' })
  declare fechaCalculo: DateTime | null

  @column()
  declare estado: string

  @column({ columnName: 'total_huella' })
  declare totalHuella: string | null

  @column({ columnName: 'total_consumo_fisico' })
  declare totalConsumoFisico: string | null

  @column({ columnName: 'total_verde' })
  declare totalVerde: string | null

  @column({ columnName: 'total_azul' })
  declare totalAzul: string | null

  @column({ columnName: 'total_gris' })
  declare totalGris: string | null

  @column({ columnName: 'total_indirecto' })
  declare totalIndirecto: string | null

  @column({ columnName: 'id_unidad_resultado' })
  declare unidadResultadoId: number | null

  @column({ columnName: 'hash_entrada' })
  declare hashEntrada: string | null

  @column({ columnName: 'version_motor' })
  declare versionMotor: string | null

  @column()
  declare observacion: string | null

  @belongsTo(() => Organizacion, { foreignKey: 'organizacionId' })
  declare organizacion: BelongsTo<typeof Organizacion>

  @belongsTo(() => Sede, { foreignKey: 'sedeId' })
  declare sede: BelongsTo<typeof Sede>

  @belongsTo(() => PeriodoMedicion, { foreignKey: 'periodoId' })
  declare periodo: BelongsTo<typeof PeriodoMedicion>

  @belongsTo(() => MetodologiaVersion, { foreignKey: 'versionId' })
  declare version: BelongsTo<typeof MetodologiaVersion>

  @belongsTo(() => Usuario, { foreignKey: 'usuarioId' })
  declare usuario: BelongsTo<typeof Usuario>

  @belongsTo(() => UnidadMedida, { foreignKey: 'unidadResultadoId' })
  declare unidadResultado: BelongsTo<typeof UnidadMedida>

  @hasMany(() => ResultadoHidrico, { foreignKey: 'calculoHidricoId' })
  declare resultados: HasMany<typeof ResultadoHidrico>

  @manyToMany(() => DatoHidrico, {
    pivotTable: 'calculo_hidrico_dato',
    localKey: 'id',
    pivotForeignKey: 'id_calculo_hidrico',
    relatedKey: 'id',
    pivotRelatedForeignKey: 'id_dato_hidrico',
  })
  declare datos: ManyToMany<typeof DatoHidrico>

  @manyToMany(() => DatoHidricoProducto, {
    pivotTable: 'calculo_hidrico_dato_producto',
    localKey: 'id',
    pivotForeignKey: 'id_calculo_hidrico',
    relatedKey: 'id',
    pivotRelatedForeignKey: 'id_dato_hidrico_producto',
  })
  declare datosProducto: ManyToMany<typeof DatoHidricoProducto>

  @manyToMany(() => FactorHidricoProducto, {
    pivotTable: 'calculo_hidrico_factor',
    localKey: 'id',
    pivotForeignKey: 'id_calculo_hidrico',
    relatedKey: 'id',
    pivotRelatedForeignKey: 'id_factor_hidrico_producto',
    pivotColumns: [
      'factor_verde_aplicado',
      'factor_azul_aplicado',
      'factor_gris_aplicado',
      'factor_total_aplicado',
      'fuente_aplicada',
    ],
  })
  declare factores: ManyToMany<typeof FactorHidricoProducto>
}

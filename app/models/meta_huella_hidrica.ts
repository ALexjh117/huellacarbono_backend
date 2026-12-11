import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { DateTime } from 'luxon'
import PeriodoMedicion from '#models/periodo_medicion'
import Sede from '#models/sede'

export default class MetaHuellaHidrica extends BaseModel {
  static table = 'meta_huella_hidrica'

  @column({ isPrimary: true, columnName: 'id_meta_huella_hidrica' })
  declare id: number

  @column({ columnName: 'id_sede' })
  declare sedeId: number

  @column({ columnName: 'id_periodo' })
  declare periodoId: number

  @column({ columnName: 'porcentaje_reduccion' })
  declare porcentajeReduccion: string

  @column()
  declare observacion: string | null

  @column({ columnName: 'id_usuario' })
  declare usuarioId: number | null

  @column()
  declare estado: boolean

  @column.dateTime({ columnName: 'fecha_creacion', autoCreate: true })
  declare fechaCreacion: DateTime

  @belongsTo(() => Sede, { foreignKey: 'sedeId' })
  declare sede: BelongsTo<typeof Sede>

  @belongsTo(() => PeriodoMedicion, { foreignKey: 'periodoId' })
  declare periodo: BelongsTo<typeof PeriodoMedicion>
}

import type { ConfianzaAsistente, FuenteAsistente, OrigenAsistente } from '#data/asistente_lexico'
import { BaseModel, column } from '@adonisjs/lucid/orm'
import { DateTime } from 'luxon'

export default class AsistenteLexico extends BaseModel {
  static table = 'asistente_lexico'

  @column({ isPrimary: true, columnName: 'id_termino' })
  declare id: number

  /** Normalizado: minúsculas, sin tildes ni espacios repetidos. */
  @column()
  declare termino: string

  @column()
  declare fuente: FuenteAsistente

  /** `todas` o tipos separados por `|` y en orden alfabético. */
  @column()
  declare entidades: string

  @column()
  declare confianza: ConfianzaAsistente

  @column()
  declare origen: OrigenAsistente

  @column({ columnName: 'id_usuario' })
  declare usuarioId: number | null

  @column()
  declare estado: boolean

  @column.dateTime({ columnName: 'fecha_creacion', autoCreate: true })
  declare fechaCreacion: DateTime

  @column.dateTime({ columnName: 'fecha_actualizacion', autoCreate: true, autoUpdate: true })
  declare fechaActualizacion: DateTime
}

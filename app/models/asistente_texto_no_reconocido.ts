import type { EntidadAsistente } from '#data/asistente_lexico'
import { BaseModel, column } from '@adonisjs/lucid/orm'
import { DateTime } from 'luxon'

export type EstadoTextoNoReconocido = 'PENDIENTE' | 'RESUELTO' | 'DESCARTADO'

export default class AsistenteTextoNoReconocido extends BaseModel {
  static table = 'asistente_texto_no_reconocido'

  @column({ isPrimary: true, columnName: 'id_texto' })
  declare id: number

  /** Normalizado y recortado a 300 caracteres. */
  @column()
  declare texto: string

  @column({ columnName: 'tipo_entidad' })
  declare tipoEntidad: EntidadAsistente

  @column()
  declare veces: number

  @column()
  declare estado: EstadoTextoNoReconocido

  /** Término del léxico que resolvió este texto, si se creó uno. */
  @column({ columnName: 'id_termino' })
  declare terminoId: number | null

  @column.dateTime({ columnName: 'fecha_creacion', autoCreate: true })
  declare fechaCreacion: DateTime

  @column.dateTime({ columnName: 'fecha_ultima' })
  declare fechaUltima: DateTime
}

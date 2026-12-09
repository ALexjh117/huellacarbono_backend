import { BaseModel, column, hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import CriterioCalidadHidrico from '#models/criterio_calidad_hidrico'

export default class ContaminanteHidrico extends BaseModel {
  static table = 'contaminante_hidrico'

  @column({ isPrimary: true, columnName: 'id_contaminante_hidrico' })
  declare id: number

  @column()
  declare codigo: string

  @column()
  declare nombre: string

  @column()
  declare descripcion: string | null

  @column()
  declare estado: boolean

  @hasMany(() => CriterioCalidadHidrico, { foreignKey: 'contaminanteHidricoId' })
  declare criterios: HasMany<typeof CriterioCalidadHidrico>
}

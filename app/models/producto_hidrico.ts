import { BaseModel, column, hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import { DateTime } from 'luxon'
import FactorHidricoProducto from '#models/factor_hidrico_producto'

export default class ProductoHidrico extends BaseModel {
  static table = 'producto_hidrico'

  @column({ isPrimary: true, columnName: 'id_producto_hidrico' })
  declare id: number

  @column()
  declare codigo: string

  @column()
  declare nombre: string

  @column()
  declare categoria: string

  @column()
  declare descripcion: string | null

  @column()
  declare estado: boolean

  @column.dateTime({ columnName: 'fecha_creacion' })
  declare fechaCreacion: DateTime | null

  @hasMany(() => FactorHidricoProducto, { foreignKey: 'productoHidricoId' })
  declare factores: HasMany<typeof FactorHidricoProducto>
}

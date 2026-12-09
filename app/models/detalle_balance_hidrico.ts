import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import DatoHidrico from '#models/dato_hidrico'
import UnidadMedida from '#models/unidad_medida'

export default class DetalleBalanceHidrico extends BaseModel {
  static table = 'detalle_balance_hidrico'

  @column({ isPrimary: true, columnName: 'id_dato_hidrico' })
  declare datoHidricoId: number

  @column({ columnName: 'cantidad_captada' })
  declare cantidadCaptada: string | null

  @column({ columnName: 'cantidad_evaporada' })
  declare cantidadEvaporada: string | null

  @column({ columnName: 'cantidad_incorporada' })
  declare cantidadIncorporada: string | null

  @column({ columnName: 'cantidad_retornada' })
  declare cantidadRetornada: string | null

  @column({ columnName: 'id_unidad_volumen' })
  declare unidadVolumenId: number

  @column({ columnName: 'lugar_retorno' })
  declare lugarRetorno: string | null

  @column({ columnName: 'cuenca_origen' })
  declare cuencaOrigen: string | null

  @column({ columnName: 'cuenca_destino' })
  declare cuencaDestino: string | null

  @column({ columnName: 'retorno_valido' })
  declare retornoValido: boolean

  @column({ columnName: 'es_reutilizacion' })
  declare esReutilizacion: boolean

  @column()
  declare observacion: string | null

  @belongsTo(() => DatoHidrico, { foreignKey: 'datoHidricoId' })
  declare datoHidrico: BelongsTo<typeof DatoHidrico>

  @belongsTo(() => UnidadMedida, { foreignKey: 'unidadVolumenId' })
  declare unidadVolumen: BelongsTo<typeof UnidadMedida>
}

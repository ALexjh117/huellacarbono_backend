import { BaseModel, belongsTo, column, hasOne } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasOne } from '@adonisjs/lucid/types/relations'
import { DateTime } from 'luxon'
import Actividad from '#models/actividad'
import ComponenteHidrico from '#models/componente_hidrico'
import DetalleBalanceHidrico from '#models/detalle_balance_hidrico'
import DetalleCultivoHidrico from '#models/detalle_cultivo_hidrico'
import DetalleVertimientoHidrico from '#models/detalle_vertimiento_hidrico'
import PeriodoMedicion from '#models/periodo_medicion'
import TipoAgua from '#models/tipo_agua'
import UnidadMedida from '#models/unidad_medida'
import Usuario from '#models/usuario'

export default class DatoHidrico extends BaseModel {
  static table = 'dato_hidrico'

  @column({ isPrimary: true, columnName: 'id_dato_hidrico' })
  declare id: number

  @column({ columnName: 'id_actividad' })
  declare actividadId: number

  @column({ columnName: 'id_periodo' })
  declare periodoId: number

  @column({ columnName: 'id_tipo_agua' })
  declare tipoAguaId: number | null

  @column({ columnName: 'id_componente_hidrico' })
  declare componenteHidricoId: number | null

  @column({ columnName: 'id_unidad' })
  declare unidadId: number

  @column({ columnName: 'id_unidad_normalizada' })
  declare unidadNormalizadaId: number | null

  @column({ columnName: 'id_usuario_registro' })
  declare usuarioRegistroId: number

  @column({ columnName: 'tipo_registro' })
  declare tipoRegistro: 'CULTIVO' | 'BALANCE' | 'VERTIMIENTO' | 'GENERICO'

  @column()
  declare cantidad: string

  @column({ columnName: 'cantidad_normalizada' })
  declare cantidadNormalizada: string | null

  @column.date({ columnName: 'fecha_dato' })
  declare fechaDato: DateTime | null

  @column({ columnName: 'fuente_dato' })
  declare fuenteDato: string | null

  @column()
  declare observacion: string | null

  @column({ columnName: 'estado_registro' })
  declare estadoRegistro: string

  @column({ columnName: 'soporte_nombre' })
  declare soporteNombre: string | null

  @column({ columnName: 'soporte_ruta' })
  declare soporteRuta: string | null

  @column({ columnName: 'soporte_mime' })
  declare soporteMime: string | null

  @column({ columnName: 'soporte_tamano' })
  declare soporteTamano: number | null

  @column.dateTime({ columnName: 'fecha_registro' })
  declare fechaRegistro: DateTime | null

  @column.dateTime({ columnName: 'fecha_actualizacion' })
  declare fechaActualizacion: DateTime | null

  @belongsTo(() => Actividad, { foreignKey: 'actividadId' })
  declare actividad: BelongsTo<typeof Actividad>

  @belongsTo(() => PeriodoMedicion, { foreignKey: 'periodoId' })
  declare periodo: BelongsTo<typeof PeriodoMedicion>

  @belongsTo(() => TipoAgua, { foreignKey: 'tipoAguaId' })
  declare tipoAgua: BelongsTo<typeof TipoAgua>

  @belongsTo(() => ComponenteHidrico, { foreignKey: 'componenteHidricoId' })
  declare componenteHidrico: BelongsTo<typeof ComponenteHidrico>

  @belongsTo(() => UnidadMedida, { foreignKey: 'unidadId' })
  declare unidad: BelongsTo<typeof UnidadMedida>

  @belongsTo(() => UnidadMedida, { foreignKey: 'unidadNormalizadaId' })
  declare unidadNormalizada: BelongsTo<typeof UnidadMedida>

  @belongsTo(() => Usuario, { foreignKey: 'usuarioRegistroId' })
  declare usuarioRegistro: BelongsTo<typeof Usuario>

  @hasOne(() => DetalleCultivoHidrico, { foreignKey: 'datoHidricoId' })
  declare detalleCultivo: HasOne<typeof DetalleCultivoHidrico>

  @hasOne(() => DetalleBalanceHidrico, { foreignKey: 'datoHidricoId' })
  declare detalleBalance: HasOne<typeof DetalleBalanceHidrico>

  @hasOne(() => DetalleVertimientoHidrico, { foreignKey: 'datoHidricoId' })
  declare detalleVertimiento: HasOne<typeof DetalleVertimientoHidrico>
}

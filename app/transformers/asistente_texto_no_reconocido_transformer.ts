import type AsistenteTextoNoReconocido from '#models/asistente_texto_no_reconocido'
import { BaseTransformer } from '@adonisjs/core/transformers'

export default class AsistenteTextoNoReconocidoTransformer extends BaseTransformer<AsistenteTextoNoReconocido> {
  toObject() {
    const item = this.resource
    return {
      id: item.id,
      texto: item.texto,
      tipoEntidad: item.tipoEntidad,
      veces: item.veces,
      estado: item.estado,
      terminoId: item.terminoId,
      fechaCreacion: item.fechaCreacion?.toISO() ?? null,
      fechaUltima: item.fechaUltima?.toISO() ?? null,
    }
  }
}

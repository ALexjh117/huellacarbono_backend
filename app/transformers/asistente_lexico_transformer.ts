import type AsistenteLexico from '#models/asistente_lexico'
import { entidadesComoLista } from '#services/asistente_lexico_csv'
import { BaseTransformer } from '@adonisjs/core/transformers'

/** Vista de administración: incluye el origen y el estado del término. */
export default class AsistenteLexicoTransformer extends BaseTransformer<AsistenteLexico> {
  toObject() {
    const item = this.resource
    return {
      id: item.id,
      termino: item.termino,
      fuente: item.fuente,
      entidades: entidadesComoLista(item.entidades),
      confianza: item.confianza,
      origen: item.origen,
      activo: item.estado,
      fechaCreacion: item.fechaCreacion?.toISO() ?? null,
      fechaActualizacion: item.fechaActualizacion?.toISO() ?? null,
    }
  }
}

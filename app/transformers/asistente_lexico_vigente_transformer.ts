import type AsistenteLexico from '#models/asistente_lexico'
import { entidadesComoLista } from '#services/asistente_lexico_csv'
import { BaseTransformer } from '@adonisjs/core/transformers'

/** Forma compacta que lee el intérprete de la guía (`TerminoLexico` del frontend). */
export default class AsistenteLexicoVigenteTransformer extends BaseTransformer<AsistenteLexico> {
  toObject() {
    return {
      termino: this.resource.termino,
      fuenteId: this.resource.fuente,
      entidades: entidadesComoLista(this.resource.entidades),
      confianza: this.resource.confianza,
    }
  }
}

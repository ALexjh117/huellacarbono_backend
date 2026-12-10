import type DatoHidrico from '#models/dato_hidrico'
import { decimalTexto, fechaTexto } from '#services/catalogo_reglas'
import { BaseTransformer } from '@adonisjs/core/transformers'

export default class DatoHidricoTransformer extends BaseTransformer<DatoHidrico> {
  toObject() {
    const actividad = this.resource.actividad
    const proceso = actividad?.proceso
    const sede = proceso?.sede
    const periodo = this.resource.periodo

    return {
      id: this.resource.id,
      actividadId: this.resource.actividadId,
      actividadNombre: actividad?.nombre ?? null,
      procesoId: proceso?.id ?? null,
      sedeId: sede?.id ?? null,
      sedeNombre: sede?.nombre ?? null,
      periodoId: this.resource.periodoId,
      periodoNombre: periodo?.nombre ?? null,
      organizacionId: periodo?.organizacionId ?? null,
      tipoRegistro: this.resource.tipoRegistro,
      tipoAguaId: this.resource.tipoAguaId,
      tipoAguaNombre: this.resource.tipoAgua?.nombre ?? null,
      componenteHidricoId: this.resource.componenteHidricoId,
      componenteCodigo: this.resource.componenteHidrico?.codigo ?? null,
      unidadId: this.resource.unidadId,
      unidadSimbolo: this.resource.unidad?.simbolo ?? null,
      cantidad: decimalTexto(this.resource.cantidad),
      cantidadNormalizada: this.resource.cantidadNormalizada
        ? decimalTexto(this.resource.cantidadNormalizada)
        : null,
      unidadNormalizadaId: this.resource.unidadNormalizadaId,
      fechaDato: fechaTexto(this.resource.fechaDato),
      fuenteDato: this.resource.fuenteDato,
      observacion: this.resource.observacion,
      estadoRegistro: this.resource.estadoRegistro,
      soporteNombre: this.resource.soporteRuta
        ? (this.resource.soporteNombre ?? 'soporte')
        : null,
      soporteDisponible: Boolean(this.resource.soporteRuta),
      detalleCultivo: this.resource.detalleCultivo
        ? {
            cultivo: this.resource.detalleCultivo.cultivo,
            areaCultivada: decimalTexto(this.resource.detalleCultivo.areaCultivada),
            unidadAreaId: this.resource.detalleCultivo.unidadAreaId,
            et0: this.resource.detalleCultivo.et0
              ? decimalTexto(this.resource.detalleCultivo.et0)
              : null,
            coeficienteCultivo: this.resource.detalleCultivo.coeficienteCultivo
              ? decimalTexto(this.resource.detalleCultivo.coeficienteCultivo)
              : null,
            precipitacionEfectiva: this.resource.detalleCultivo.precipitacionEfectiva
              ? decimalTexto(this.resource.detalleCultivo.precipitacionEfectiva)
              : null,
            etVerde: this.resource.detalleCultivo.etVerde
              ? decimalTexto(this.resource.detalleCultivo.etVerde)
              : null,
            rendimiento: this.resource.detalleCultivo.rendimiento
              ? decimalTexto(this.resource.detalleCultivo.rendimiento)
              : null,
          }
        : null,
      detalleBalance: this.resource.detalleBalance
        ? {
            cantidadCaptada: this.resource.detalleBalance.cantidadCaptada,
            cantidadEvaporada: this.resource.detalleBalance.cantidadEvaporada,
            cantidadIncorporada: this.resource.detalleBalance.cantidadIncorporada,
            cantidadRetornada: this.resource.detalleBalance.cantidadRetornada,
            unidadVolumenId: this.resource.detalleBalance.unidadVolumenId,
            cuencaOrigen: this.resource.detalleBalance.cuencaOrigen,
            cuencaDestino: this.resource.detalleBalance.cuencaDestino,
            retornoValido: this.resource.detalleBalance.retornoValido,
            esReutilizacion: this.resource.detalleBalance.esReutilizacion,
          }
        : null,
      detalleVertimiento: this.resource.detalleVertimiento
        ? {
            contaminanteHidricoId: this.resource.detalleVertimiento.contaminanteHidricoId,
            contaminanteNombre: this.resource.detalleVertimiento.contaminante?.nombre ?? null,
            volumenDescarga: this.resource.detalleVertimiento.volumenDescarga,
            concentracionEfluente: this.resource.detalleVertimiento.concentracionEfluente,
            concentracionNatural: this.resource.detalleVertimiento.concentracionNatural,
            concentracionMaxima: this.resource.detalleVertimiento.concentracionMaxima,
            cuerpoReceptor: this.resource.detalleVertimiento.cuerpoReceptor,
            criterioCalidadHidricoId: this.resource.detalleVertimiento.criterioCalidadHidricoId,
            fuenteCriterio: this.resource.detalleVertimiento.fuenteCriterio,
          }
        : null,
    }
  }
}

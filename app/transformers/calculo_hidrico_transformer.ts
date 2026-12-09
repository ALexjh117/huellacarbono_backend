import type CalculoHidrico from '#models/calculo_hidrico'
import { decimalTexto, fechaTexto } from '#services/catalogo_reglas'
import { BaseTransformer } from '@adonisjs/core/transformers'
import { DateTime } from 'luxon'

export default class CalculoHidricoTransformer extends BaseTransformer<CalculoHidrico> {
  toObject() {
    const version = this.resource.version
    const resultados = this.resource.resultados ?? []

    const consumoFisico = this.resource.totalConsumoFisico
    const verde = this.resource.totalVerde
    const azul = this.resource.totalAzul

    const porcentaje = (parte: string | null) => {
      if (!parte || !consumoFisico || consumoFisico === '0') return null
      const p = Number(parte)
      const c = Number(consumoFisico)
      if (!Number.isFinite(p) || !Number.isFinite(c) || c === 0) return null
      return Number(((p / c) * 100).toFixed(2))
    }

    return {
      id: this.resource.id,
      organizacionId: this.resource.organizacionId,
      organizacionNombre: this.resource.organizacion?.nombre ?? null,
      sedeId: this.resource.sedeId,
      sedeNombre: this.resource.sede?.nombre ?? null,
      ambito: this.resource.ambito,
      periodoId: this.resource.periodoId,
      periodoNombre: this.resource.periodo?.nombre ?? null,
      versionId: this.resource.versionId,
      metodologiaNombre: version?.metodologia?.nombre ?? null,
      numeroVersion: version?.numeroVersion ?? null,
      fechaCalculo: this.resource.fechaCalculo
        ? this.resource.fechaCalculo.toISO()
        : null,
      estado: this.resource.estado,
      unidadResultadoId: this.resource.unidadResultadoId,
      unidadResultadoSimbolo: this.resource.unidadResultado?.simbolo ?? null,
      versionMotor: this.resource.versionMotor,
      /**
       * totalHuella = consumo físico + gris directo + indirecto.
       * No presentar como consumo físico.
       */
      totalHuella: this.resource.totalHuella
        ? decimalTexto(this.resource.totalHuella)
        : null,
      totalConsumoFisico: consumoFisico ? decimalTexto(consumoFisico) : null,
      totalVerde: verde ? decimalTexto(verde) : null,
      totalAzul: azul ? decimalTexto(azul) : null,
      totalGris: this.resource.totalGris ? decimalTexto(this.resource.totalGris) : null,
      totalIndirecto: this.resource.totalIndirecto
        ? decimalTexto(this.resource.totalIndirecto)
        : null,
      porcentajeVerde: porcentaje(verde),
      porcentajeAzul: porcentaje(azul),
      observacion: this.resource.observacion,
      periodoInicio: fechaTexto(this.resource.periodo?.fechaInicio ?? null),
      periodoFin: fechaTexto(this.resource.periodo?.fechaFin ?? null),
      resultados: resultados.map((r) => ({
        id: r.id,
        modalidad: r.modalidad,
        componenteId: r.componenteHidricoId,
        componenteCodigo: r.componenteHidrico?.codigo ?? null,
        componenteNombre: r.componenteHidrico?.nombre ?? null,
        actividadId: r.actividadId,
        actividadNombre: r.actividad?.nombre ?? null,
        productoNombre: r.datoHidricoProducto?.producto?.nombre ?? null,
        valor: decimalTexto(r.valor),
        unidadSimbolo: r.unidad?.simbolo ?? null,
        formula: r.formula,
        versionMetodologica: r.versionMetodologica,
        fuenteMetodologica: r.fuenteMetodologica,
        detalles: (r.detalles ?? []).map((d) => ({
          id: d.id,
          formula: d.formula,
          variables: d.variables,
          parametrosAplicados: d.parametrosAplicados,
          factorAplicado: d.factorAplicado,
          conversion: d.conversion,
          notas: d.notas,
        })),
      })),
      generadoEn: DateTime.utc().toISO(),
    }
  }
}

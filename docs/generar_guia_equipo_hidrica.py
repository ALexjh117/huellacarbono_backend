"""Genera docs/Guia_equipo_Huella_Hidrica.docx — guía viva del módulo hídrico."""

from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

OUT = Path(__file__).with_name('Guia_equipo_Huella_Hidrica.docx')
OUT_ALT = Path(__file__).with_name('Guia_equipo_Huella_Hidrica_v2.docx')


def set_run_font(run, size=11, bold=False, color=None):
    run.font.name = 'Calibri'
    run._element.rPr.rFonts.set(qn('w:eastAsia'), 'Calibri')
    run.font.size = Pt(size)
    run.bold = bold
    if color:
        run.font.color.rgb = RGBColor(*color)


def add_heading_custom(doc, text, level=1):
    p = doc.add_heading(text, level=level)
    size = 18 if level == 1 else 14 if level == 2 else 12
    color = (11, 61, 36) if level == 1 else (18, 50, 74)
    for run in p.runs:
        set_run_font(run, size=size, bold=True, color=color)
    return p


def add_para(doc, text, bold=False, size=11, space_after=8):
    p = doc.add_paragraph()
    run = p.add_run(text)
    set_run_font(run, size=size, bold=bold, color=(18, 50, 74))
    p.paragraph_format.space_after = Pt(space_after)
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.line_spacing = 1.35
    return p


def add_bullet(doc, text):
    p = doc.add_paragraph(style='List Bullet')
    p.clear()
    run = p.add_run(text)
    set_run_font(run, size=11, color=(18, 50, 74))
    p.paragraph_format.space_after = Pt(4)
    p.paragraph_format.line_spacing = 1.3
    return p


def add_table(doc, headers, rows):
    table = doc.add_table(rows=1 + len(rows), cols=len(headers))
    table.style = 'Table Grid'
    for i, header in enumerate(headers):
        cell = table.rows[0].cells[i]
        cell.text = header
        for paragraph in cell.paragraphs:
            for run in paragraph.runs:
                set_run_font(run, size=10, bold=True, color=(11, 61, 36))
    for row_index, row in enumerate(rows, start=1):
        for col_index, value in enumerate(row):
            cell = table.rows[row_index].cells[col_index]
            cell.text = value
            for paragraph in cell.paragraphs:
                for run in paragraph.runs:
                    set_run_font(run, size=10, color=(18, 50, 74))
    doc.add_paragraph()
    return table


def build():
    doc = Document()
    for section in doc.sections:
        section.top_margin = Cm(2.2)
        section.bottom_margin = Cm(2.2)
        section.left_margin = Cm(2.4)
        section.right_margin = Cm(2.4)

    t = doc.add_paragraph()
    t.alignment = WD_ALIGN_PARAGRAPH.CENTER
    set_run_font(t.add_run('HuellaVerde'), size=28, bold=True, color=(22, 119, 242))

    st = doc.add_paragraph()
    st.alignment = WD_ALIGN_PARAGRAPH.CENTER
    set_run_font(
        st.add_run('Guía del equipo — Módulo de Huella Hídrica'),
        size=16,
        bold=True,
        color=(11, 61, 36),
    )

    meta = doc.add_paragraph()
    meta.alignment = WD_ALIGN_PARAGRAPH.CENTER
    set_run_font(
        meta.add_run(
            'Documento vivo: campos de cada formulario, fórmulas, origen de datos y ejercicios con resultado esperado.\n'
            'Versión completa · Diciembre 2026'
        ),
        size=10,
        color=(77, 106, 128),
    )

    doc.add_paragraph()

    add_heading_custom(doc, 'Cómo leer esta guía', 1)
    add_para(
        doc,
        'Este documento explica el módulo hídrico del sistema para el equipo '
        '(producto, desarrollo, ambiental y captura). No es un manual de laboratorio: '
        'es la lógica de negocio y metodología que debe entender cualquiera que opere '
        'o construya la herramienta.',
    )
    add_para(
        doc,
        'Vamos construyéndolo por capas: primero la metodología, luego el alcance '
        '(organización, sede, periodo), después cada tipo de agua (verde, azul, gris), '
        'productos indirectos y finalmente el cálculo.',
    )

    add_heading_custom(doc, '1. Metodología: Water Footprint Network (WFN)', 1)

    add_heading_custom(doc, '1.1 ¿Qué es?', 2)
    add_para(
        doc,
        'Water Footprint Network (WFN) es una metodología internacional para medir la '
        'huella hídrica: cuánta agua dulce se consume o se contamina a lo largo de un '
        'proceso, cultivo, producto u organización.',
    )
    add_para(
        doc,
        'Nace del trabajo de Arjen Hoekstra y colaboradores, y está documentada '
        'principalmente en el Water Footprint Assessment Manual. En el sistema aparece '
        'como metodología de tipo HIDRICA, con versiones (por ejemplo 1.0).',
    )

    add_heading_custom(doc, '1.2 ¿Para qué sirve?', 2)
    add_para(doc, 'Sirve para responder, con números trazables:')
    add_bullet(doc, '¿Cuánta agua de lluvia usa un cultivo? (huella verde)')
    add_bullet(
        doc,
        '¿Cuánta agua azul (río, pozo, embalse) se consume netamente? (huella azul)',
    )
    add_bullet(
        doc,
        '¿Cuánta agua se necesitaría para diluir la contaminación hasta un criterio '
        'aceptable? (huella gris)',
    )
    add_bullet(
        doc,
        '¿Cuánta agua “viene embebida” en productos comprados? (huella indirecta / de producto)',
    )
    add_para(
        doc,
        'Con eso el equipo puede comparar ciclos, sedes o productos, detectar puntos '
        'críticos y priorizar acciones (riego, vertimientos, compras).',
    )

    add_heading_custom(doc, '1.3 ¿Por qué la usamos en HuellaVerde?', 2)
    add_para(doc, 'La elegimos como metodología de referencia del módulo hídrico porque:')
    add_bullet(
        doc,
        'Es un estándar reconocido a nivel mundial para huella hídrica (no inventamos '
        'una fórmula propia sin respaldo).',
    )
    add_bullet(
        doc,
        'Separa verde, azul y gris: el equipo ve causas distintas (clima/cultivo vs '
        'extracción vs contaminación).',
    )
    add_bullet(
        doc,
        'Permite sumar el consumo físico (verde + azul) y, por separado, gris e '
        'indirecto, sin mezclar conceptos.',
    )
    add_bullet(
        doc,
        'Encaja con el diseño del sistema: catálogo de componentes (VERDE, AZUL, GRIS, '
        'TOTAL), datos de cultivo, balance hídrico, vertimiento y factores de producto.',
    )
    add_para(
        doc,
        'En carbono usamos otras metodologías (por ejemplo GHG Protocol / factores de '
        'emisión). En agua usamos WFN: son problemas distintos y no se deben confundir.',
    )

    add_heading_custom(doc, '1.4 ¿Cuándo se selecciona en la aplicación?', 2)
    add_para(
        doc,
        'En el paso 1 del asistente hídrico, el usuario elige la “Versión metodológica”. '
        'Ahí aparece, por ejemplo:',
    )
    add_para(doc, 'Water Footprint Network — 1.0', bold=True)
    add_para(doc, 'Esa elección le dice al motor:')
    add_bullet(doc, 'Qué reglas de cálculo aplicar (fórmulas WFN ya implementadas).')
    add_bullet(doc, 'Que la versión esté vigente durante el periodo de medición elegido.')
    add_bullet(
        doc,
        'Qué dejar trazado en el resultado (metodología + número de versión + motor).',
    )
    add_para(
        doc,
        'Si no hay una versión hídrica activa y vigente, el cálculo no debe arrancar: '
        'no hay “método oficial” contra el cual calcular.',
    )

    add_heading_custom(doc, '1.5 Qué NO es WFN en este sistema', 2)
    add_bullet(
        doc,
        'No es un modelo climático automático: ET0, Kc o ET verde los aporta el usuario '
        'o sus fuentes (estación, FAO, etc.).',
    )
    add_bullet(
        doc,
        'No inventa factores de producto: solo usa factores aprobados del catálogo.',
    )
    add_bullet(
        doc,
        'No sustituye normas locales de vertimiento: el criterio Cmax es del cuerpo '
        'receptor según WFN, no el permiso de descarga por sí solo.',
    )
    add_bullet(doc, 'No es la misma metodología que la huella de carbono.')

    add_heading_custom(doc, '1.6 Componentes que abre WFN (vista rápida)', 2)
    add_para(doc, 'En las siguientes secciones se detalla cada uno. Resumen:')
    add_table(
        doc,
        ['Componente', 'Pregunta que responde', 'Entrada típica en el sistema'],
        [
            (
                'Verde',
                'Agua de lluvia evaporada por el cultivo',
                'Formulario cultivo (área, ET verde, etc.)',
            ),
            (
                'Azul',
                'Agua superficial/subterránea consumida',
                'Formulario balance (captado − retorno válido)',
            ),
            (
                'Gris',
                'Agua para asimilar contaminación',
                'Formulario vertimiento (volumen, Ceff, Cnat, Cmax)',
            ),
            (
                'Indirecto / producto',
                'Agua embebida en lo comprado',
                'Producto del catálogo × factor L/kg',
            ),
        ],
    )

    add_heading_custom(doc, '1.7 Mensaje corto para el equipo', 2)
    add_para(
        doc,
        'Water Footprint Network es el “idioma” oficial con el que medimos agua en '
        'HuellaVerde. La seleccionamos en el asistente para que el cálculo quede '
        'respaldado, comparable y desglosado en verde, azul, gris e indirecto — no '
        'para decorar un campo del formulario.',
    )

    # ------------------------------------------------------------------
    # 2. Huella verde
    # ------------------------------------------------------------------
    add_heading_custom(doc, '2. Huella verde (agua de lluvia del cultivo)', 1)

    add_heading_custom(doc, '2.1 ¿Qué es la huella verde?', 2)
    add_para(
        doc,
        'Es el volumen de agua de lluvia (agua verde) que el cultivo evapotranspira '
        'durante el ciclo productivo. No es agua que sacamos del río o del pozo: es '
        'la humedad del suelo alimentada por precipitación que la planta “usa” y '
        'devuelve a la atmósfera.',
    )
    add_para(
        doc,
        'En WFN se expresa en metros cúbicos (m³). En HuellaVerde se captura con el '
        'formulario “Agua verde” y se calcula al ejecutar el cálculo hídrico.',
    )

    add_heading_custom(doc, '2.2 ¿Cuándo se usa?', 2)
    add_bullet(doc, 'Cuando hay cultivo o cobertura vegetal productiva en el alcance.')
    add_bullet(
        doc,
        'Cuando queremos medir el uso de agua de lluvia del ciclo (no el riego: eso es azul).',
    )
    add_bullet(
        doc,
        'Se puede registrar varias veces: café, frijol, otro lote, otro ciclo — cada uno '
        'es un registro verde distinto bajo la misma actividad del proceso.',
    )
    add_para(
        doc,
        'No se usa para medir agua de acueducto, pozo o canal de riego: eso va en '
        'huella azul. Tampoco para contaminación: eso es gris.',
    )

    add_heading_custom(doc, '2.3 Campos del formulario verde (lo que ves en pantalla)', 2)
    add_para(
        doc,
        'Antes del formulario, en el asistente se elige la actividad del proceso '
        '(el “cajón” organizacional, por ejemplo “Cultivo de cafe”). El campo Cultivo del '
        'formulario es el detalle agrícola (Café, Frijol, etc.): no son lo mismo.',
    )
    add_table(
        doc,
        ['Campo en pantalla', '¿Qué es?', '¿De dónde sale?', '¿Entra al cálculo?'],
        [
            (
                'Cultivo',
                'Nombre de la planta o cosecha de este registro (ej. Cafe). Distinto de la actividad del proceso de arriba.',
                'Plan de siembra / ficha del predio',
                'No (identificación)',
            ),
            (
                'Área cultivada + unidad (ha o m²)',
                'Superficie del lote o cultivo en el ciclo.',
                'Catastro interno, GPS, plano del lote',
                'Sí — multiplica el volumen',
            ),
            (
                'ET0',
                'Evapotranspiración de referencia del clima (mm/ciclo).',
                'Estación climática, IDEAM, FAO Penman-Monteith',
                'No al volumen (informativo con Kc)',
            ),
            (
                'Kc',
                'Coeficiente del cultivo (sin unidad). Con ET0 da ETc = Kc × ET0 (informativa).',
                'Tablas FAO / literatura del cultivo y etapa',
                'No al volumen (informativo)',
            ),
            (
                'Precipitación efectiva',
                'Lluvia útil del ciclo (mm). Contexto; no multiplica el volumen en este motor.',
                'Pluviómetro / estación / balance del suelo',
                'No al volumen (contexto)',
            ),
            (
                'Evapotranspiración verde',
                'ET verde documentada del ciclo (mm). Dato OBLIGATORIO. Sin esto el registro queda pendiente.',
                'Estudio agronómico respaldado del ciclo',
                'Sí — es el mm de la fórmula',
            ),
            (
                'Ciclo productivo',
                'Temporada o nombre del ciclo (ej. 2026-I).',
                'Calendario agrícola',
                'No (trazabilidad)',
            ),
            (
                'Rendimiento (opcional)',
                'Cosecha por área (kg/ha o t/ha). Si se informa, puede verse intensidad.',
                'Cosecha / estadísticas del predio',
                'No al volumen total (solo intensidad)',
            ),
        ],
    )

    add_heading_custom(doc, '2.4 Cómo se “sacan” estos números en la práctica', 2)
    add_para(doc, 'Orden recomendado para el equipo de captura:', bold=True)
    add_bullet(
        doc,
        '1) Definir el lote y el cultivo del ciclo (nombre + área en ha o m²).',
    )
    add_bullet(
        doc,
        '2) Obtener clima del periodo: ET0 acumulada o representativa del ciclo (mm).',
    )
    add_bullet(
        doc,
        '3) Elegir Kc según cultivo y etapa (tablas FAO u otra fuente citada).',
    )
    add_bullet(
        doc,
        '4) Documentar ET verde del ciclo (mm). En WFN, el volumen verde se basa en '
        'esa evapotranspiración verde sobre el área. El sistema NO inventa ET verde '
        'como Kc × ET0: Kc×ET0 solo queda como dato informativo si falta ET verde.',
    )
    add_bullet(
        doc,
        '5) Registrar precipitación efectiva y ciclo para contexto y auditoría.',
    )
    add_para(
        doc,
        'Importante para el equipo: no “inventar” ET verde sin fuente. Si solo hay '
        'Kc y ET0, el cálculo marcará el dato como pendiente hasta que exista ET verde '
        'documentada.',
    )

    add_heading_custom(doc, '2.5 Cómo se hace el cálculo (fórmula del motor)', 2)
    add_para(
        doc,
        'Contrato implementado en HuellaVerde (alineado a WFN para volumen verde):',
    )
    add_para(doc, 'V_verde (m³) = 10 × ET_verde (mm) × área (ha)', bold=True)
    add_para(
        doc,
        'El factor 10 convierte mm·ha a m³ '
        '(1 mm de lámina sobre 1 ha = 10 m³). '
        'Si el área viene en m², el motor la convierte a hectáreas antes de aplicar la fórmula.',
    )
    add_para(doc, 'Ejemplo del caso demo del sistema:', bold=True)
    add_bullet(doc, 'ET_verde = 180 mm')
    add_bullet(doc, 'Área = 4 ha')
    add_bullet(doc, 'V_verde = 10 × 180 × 4 = 7.200 m³')
    add_para(
        doc,
        'Ese 7.200 m³ es lo que debe aparecer como línea DIRECTO · VERDE al calcular, '
        'si ese registro está incluido en la sesión.',
    )
    add_para(doc, 'Datos informativos (no sustituyen la fórmula de volumen):')
    add_bullet(doc, 'ETc informativa = Kc × ET0 → en el demo: 1,2 × 5 = 6 (mismo ciclo/unidades de captura)')
    add_bullet(
        doc,
        'Si hay rendimiento, intensidad ≈ V_verde / rendimiento (m³ por unidad de rendimiento).',
    )

    add_heading_custom(doc, '2.6 Ejemplo guiado para llenar el formulario', 2)
    add_para(
        doc,
        'Caso demo “Cultivo de cafe” — valores que el equipo puede usar para probar:',
    )
    add_table(
        doc,
        ['Campo', 'Valor a escribir', 'Nota para el equipo'],
        [
            ('Actividad del proceso (arriba)', 'Cultivo de cafe', 'Cajón organizacional; no es el cultivo del lote'),
            ('Cultivo', 'Cafe', 'Detalle agrícola de este registro verde'),
            ('Área cultivada', '4', 'Unidad: ha'),
            ('ET0', '5', 'Clima / referencia'),
            ('Kc', '1.2', 'Tabla del cultivo'),
            ('Precipitación efectiva', '100', 'mm del ciclo'),
            ('Evapotranspiración verde', '180', 'mm — sin esto no hay volumen'),
            ('Ciclo productivo', '2026-I', 'Temporada'),
            ('Resultado esperado', '7.200 m³', '10 × 180 × 4'),
        ],
    )

    add_heading_custom(doc, '2.7 Errores frecuentes', 2)
    add_bullet(
        doc,
        'Confundir “actividad del proceso” con “cultivo”: una es el cajón del sistema; '
        'la otra es Café/Frijol/etc.',
    )
    add_bullet(
        doc,
        'Creer que Kc × ET0 ya calcula la huella: en este motor hace falta ET verde documentada.',
    )
    add_bullet(
        doc,
        'Poner el riego (agua de pozo/río) en verde: eso es huella azul.',
    )
    add_bullet(
        doc,
        'Duplicar el mismo cultivo varias veces “por probar” y luego sorprenderse de '
        'ver 7.200 × N en el resultado: cada registro guardado suma.',
    )

    add_heading_custom(doc, '2.8 Mensaje corto para el equipo', 2)
    add_para(
        doc,
        'Huella verde = agua de lluvia que el cultivo evapotranspiró. '
        'Se captura por lote/ciclo; el dato que mueve el número es ET verde × área. '
        'Fórmula del sistema: 10 × ET_verde(mm) × ha = m³.',
    )

    # ------------------------------------------------------------------
    # 3. Huella azul
    # ------------------------------------------------------------------
    add_heading_custom(doc, '3. Huella azul (agua de río, pozo, embalse, acueducto)', 1)

    add_heading_custom(doc, '3.1 ¿Qué es?', 2)
    add_para(
        doc,
        'Es el agua dulce “azul”: superficial o subterránea que se extrae y no vuelve '
        'disponible al mismo cuerpo de agua en el mismo periodo. Incluye riego desde '
        'canal/pozo, uso industrial o doméstico medido, etc. No es lluvia del cultivo '
        '(eso es verde) ni contaminación (eso es gris).',
    )

    add_heading_custom(doc, '3.2 ¿Cuándo se usa?', 2)
    add_bullet(doc, 'Cuando hay captación de agua de fuentes azules (río, pozo, embalse, red).')
    add_bullet(doc, 'Cuando se quiere medir el consumo neto: lo sacado menos lo que retorna válido.')
    add_bullet(
        doc,
        'Si solo hay lluvia y no riego ni extracción, puede no haber registro azul '
        '(o quedar en cero).',
    )

    add_heading_custom(doc, '3.3 Campos del formulario azul (lo que ves en pantalla)', 2)
    add_para(
        doc,
        'Cuando eliges “Agua azul” aparecen estos campos. Aquí está qué significa cada uno, '
        'de dónde sale el número y si entra o no a la fórmula.',
    )
    add_table(
        doc,
        ['Campo en pantalla', '¿Qué es?', '¿De dónde sale?', '¿Entra al cálculo?'],
        [
            (
                'Actividad',
                'Proceso al que pertenece el dato (ej. Cultivo de cafe). Debe coincidir con la actividad elegida arriba en el asistente.',
                'La misma actividad del proceso del paso de captura',
                'No (trazabilidad)',
            ),
            (
                'Origen del agua',
                'Fuente azul de donde se capta: río, pozo, embalse, acueducto, canal, etc. (texto libre, ej. “Superficial”).',
                'Bitácora de riego / ficha del predio / factura del acueducto',
                'No (trazabilidad)',
            ),
            (
                'Volumen captado + unidad (m³ o L)',
                'Cuánta agua azul se extrajo o compró en el periodo del dato.',
                'Medidor, contador, factura, registro de bombeo o riego',
                'Sí — es la extracción del balance',
            ),
            (
                'Cuenca de origen',
                'Cuenca hidrológica de donde sale el agua (ej. “Cuenca A”).',
                'Mapa hidrológico / estudio ambiental / ficha del predio',
                'Sí indirecto — sirve para saber si el retorno es válido',
            ),
            (
                'Evaporación',
                'Agua azul que se evaporó en el uso (riego, procesos, etc.). Si no la midieron, pongan 0.',
                'Estimación técnica o medición de pérdidas; si no hay, 0',
                'Sí solo si > 0 (activa camino desglose)',
            ),
            (
                'Cantidad incorporada al producto',
                'Agua azul que queda dentro del producto o biomasa (ej. jugo, humedad del producto). Si no aplica, 0.',
                'Balance de masa / ficha de proceso; si no hay, 0',
                'Sí solo si > 0 (activa camino desglose)',
            ),
            (
                'Volumen retornado',
                'Agua que vuelve al medio después del uso (drenaje, descarga).',
                'Medidor de descarga / estimación de retorno',
                'Sí — se resta si el retorno es válido',
            ),
            (
                'Lugar de descarga',
                'Dónde se descarga o retorna el agua (cuenca, quebrada, planta). Si coincide con la cuenca de origen, el retorno suele ser válido.',
                'Misma fuente que la cuenca / permiso de vertido',
                'Sí indirecto — valida el retorno',
            ),
            (
                'Fecha',
                'Fecha del dato o del cierre del balance azul.',
                'Bitácora / cierre del periodo',
                'No (auditoría)',
            ),
        ],
    )
    add_para(
        doc,
        'Regla práctica: si evaporación = 0 e incorporación = 0 (caso típico del demo), '
        'el motor NO usa esos ceros para dejar azul en 0: usa captado − retorno válido.',
        bold=True,
    )

    add_heading_custom(doc, '3.4 Cómo calcula el motor (azul)', 2)
    add_para(doc, 'Hay dos caminos (el sistema elige según los datos):', bold=True)
    add_para(
        doc,
        'A) Preferente (solo si evaporación o incorporación son > 0): '
        'HH_azul = evaporación + incorporación + retorno perdido (si el retorno no es válido).',
    )
    add_para(
        doc,
        'B) Balance (el del caso demo y el del formulario con evaporación/incorporación en 0): '
        'Consumo_azul = extracción − retornos válidos.',
    )
    add_para(doc, 'Ejemplo demo:', bold=True)
    add_bullet(doc, 'Captado = 4.000 m³')
    add_bullet(doc, 'Retornado válido = 700 m³ (misma cuenca)')
    add_bullet(doc, 'HH_azul = 4.000 − 700 = 3.300 m³')
    add_para(
        doc,
        'Nota para el equipo: si en el formulario ponen evaporación = 0 e incorporación = 0, '
        'el motor usa el balance (B), no deja el azul en cero por esos ceros.',
    )

    add_heading_custom(doc, '3.5 Ejemplo guiado (azul)', 2)
    add_table(
        doc,
        ['Campo', 'Valor', 'Nota'],
        [
            ('Actividad', 'Cultivo de cafe', 'Igual que la del proceso'),
            ('Origen del agua', 'Superficial', 'Río / canal'),
            ('Volumen captado', '4000', 'm³'),
            ('Evaporación', '0', 'Si no hay medición desglosada'),
            ('Cantidad incorporada', '0', ''),
            ('Volumen retornado', '700', 'm³'),
            ('Cuenca origen / descarga', 'Cuenca A / Cuenca A', 'Retorno válido'),
            ('Fecha', '2026-04-01', ''),
            ('Resultado esperado', '3.300 m³', '4000 − 700'),
        ],
    )

    add_heading_custom(doc, '3.6 Errores frecuentes (azul)', 2)
    add_bullet(doc, 'Poner el riego en verde: el riego de pozo/río es azul.')
    add_bullet(
        doc,
        'Marcar retorno en otra cuenca como si fuera válido: solo resta si el retorno '
        'vuelve disponible al mismo sistema de forma válida.',
    )
    add_bullet(doc, 'Olvidar la unidad (m³ vs L): el motor convierte, pero hay que ser consistentes.')

    add_heading_custom(doc, '3.7 Mensaje corto', 2)
    add_para(
        doc,
        'Huella azul = agua azul consumida. En el demo: captado − retorno válido = 3.300 m³.',
    )

    # ------------------------------------------------------------------
    # 4. Huella gris
    # ------------------------------------------------------------------
    add_heading_custom(doc, '4. Huella gris (contaminación / dilución)', 1)

    add_heading_custom(doc, '4.1 ¿Qué es?', 2)
    add_para(
        doc,
        'Es el volumen de agua dulce que haría falta, en teoría, para diluir la carga '
        'contaminante del vertimiento hasta que el cuerpo receptor quede dentro de un '
        'criterio de calidad ambiental. No mide “cuántos litros salieron sucios” solos: '
        'mide el impacto de esa contaminación en clave de volumen de agua.',
    )

    add_heading_custom(doc, '4.2 ¿Cuándo se usa?', 2)
    add_bullet(doc, 'Cuando hay vertimiento o efluente con contaminantes medidos.')
    add_bullet(doc, 'Cuando existe un criterio de calidad del río/laguna receptor (Cmax) y una Cnat.')
    add_bullet(
        doc,
        'Si no hay vertimiento contaminante, puede no aplicarse gris (o no registrar ese tipo).',
    )

    add_heading_custom(doc, '4.3 Campos del formulario gris (lo que ves en pantalla)', 2)
    add_para(
        doc,
        'Cuando eliges “Agua gris” salen otros campos (vertimiento y calidad). '
        'No son los mismos que azul: aquí medimos contaminación, no captación.',
    )
    add_table(
        doc,
        ['Campo en pantalla', '¿Qué es?', '¿De dónde sale?', '¿Entra al cálculo?'],
        [
            (
                'Actividad',
                'Proceso que genera el vertido. Debe coincidir con la actividad del proceso del asistente.',
                'Actividad del proceso seleccionada arriba',
                'No (trazabilidad)',
            ),
            (
                'Cuerpo receptor',
                'Río, quebrada, laguna o cuerpo de agua que recibe el efluente (ej. “Rio ejemplo”).',
                'Permiso ambiental / mapa / ficha del predio',
                'No (trazabilidad)',
            ),
            (
                'Volumen de vertimiento + unidad (m³ o L)',
                'Cuánto efluente se descargó en el periodo del dato.',
                'Medidor de descarga / bitácora de vertimiento',
                'Sí — arma la carga L junto con la concentración',
            ),
            (
                'Contaminante',
                'Qué parámetro se está midiendo. En el demo: DQO (Demanda Química de Oxígeno = materia orgánica). Puede ser N, P, etc. en otros casos.',
                'Catálogo del sistema + lo que midió el laboratorio',
                'Sí — identifica el parámetro; un contaminante por registro',
            ),
            (
                'Concentración',
                'Concentración del contaminante en el efluente que ustedes descargan (Ceff). Ejemplo demo: 10000 mg/L.',
                'Informe de laboratorio del efluente',
                'Sí — entra a L = volumen × concentración',
            ),
            (
                'Concentración natural',
                'Cnat: cuánto de ese contaminante ya trae el río SIN su vertido (línea base natural). Ejemplo demo: 1 mg/L.',
                'Monitoreo del receptor / literatura de la cuenca / estudio ambiental',
                'Sí — denominador: Cmax − Cnat',
            ),
            (
                'Criterio de calidad ambiental',
                'Cmax: máximo aceptable del contaminante EN EL CUERPO RECEPTOR (calidad del río), no el límite del permiso de vertido por sí solo. Ejemplo demo: 15 mg/L.',
                'Norma de calidad del agua / estudio del receptor / resolución citada',
                'Sí — denominador: Cmax − Cnat',
            ),
            (
                'Unidad de concentración',
                'mg/L o µg/L. Debe ser la misma unidad para concentración, Cnat y Cmax.',
                'La del informe analítico',
                'Sí — el motor normaliza unidades',
            ),
            (
                'Fuente documental',
                'Texto que cita de dónde salieron Cmax / el criterio (norma, URL, título del estudio).',
                'Norma, resolución, informe técnico',
                'No (auditoría); obligatorio para guardar',
            ),
            (
                'Soporte de laboratorio',
                'Archivo PDF/PNG/JPG del análisis. Opcional para guardar, pero sin evidencia el registro puede quedar pendiente.',
                'Informe del laboratorio',
                'No (evidencia); recomendado',
            ),
        ],
    )
    add_para(
        doc,
        'Nombres cortos que verán en resultados: Ceff = Concentración del efluente; '
        'Cnat = Concentración natural; Cmax = Criterio de calidad ambiental.',
        bold=True,
    )

    add_heading_custom(doc, '4.4 ¿Por qué DQO y no “otro contaminante”?', 2)
    add_para(
        doc,
        'DQO es un parámetro típico de laboratorio para materia orgánica. En el demo el '
        'catálogo trae DQO. En un caso real pueden usarse nitrógeno, fósforo, etc.: '
        'un contaminante por registro. Si hay varios, WFN toma el crítico (el mayor) '
        'por actividad al consolidar.',
    )

    add_heading_custom(doc, '4.5 Cómo se calcula (gris)', 2)
    add_para(doc, 'HH_gris = L / (Cmax − Cnat)', bold=True)
    add_para(
        doc,
        'L = carga contaminante (kg). Si no viene carga directa, el motor la arma así: '
        'L = volumen (m³) × concentración del efluente (convertida a kg/m³). '
        'Cmax y Cnat también se normalizan a kg/m³. Cmax debe ser mayor que Cnat.',
    )
    add_para(
        doc,
        'En el caso demo del sistema el resultado esperado es ≈ 714,28 m³ de huella gris.',
    )

    add_heading_custom(doc, '4.6 Ejemplo guiado (gris)', 2)
    add_table(
        doc,
        ['Campo', 'Valor orientativo demo', 'Nota'],
        [
            ('Actividad', 'Cultivo de cafe', ''),
            ('Cuerpo receptor', 'Rio ejemplo', ''),
            ('Volumen de vertimiento', '1', 'm³ (caso demo del seeder)'),
            ('Contaminante', 'DQO', 'Del catálogo'),
            ('Concentración', '10000', 'mg/L del efluente (Ceff)'),
            ('Concentración natural', '1', 'mg/L (Cnat)'),
            ('Criterio de calidad', '15', 'mg/L (Cmax)'),
            ('Fuente documental', 'Criterio de prueba', 'Citar norma real en producción'),
            ('Resultado esperado', '≈ 714,29 m³', 'L=10 kg; 10/(15−1)≈714,29'),
        ],
    )

    add_heading_custom(doc, '4.7 Errores frecuentes (gris)', 2)
    add_bullet(doc, 'Usar el límite del permiso de vertido como si fuera Cmax del río (WFN pide calidad del receptor).')
    add_bullet(doc, 'Poner Cmax ≤ Cnat: el motor rechaza (no hay “espacio” de dilución).')
    add_bullet(doc, 'Olvidar el soporte de laboratorio: la captura puede quedar pendiente de revisión.')

    add_heading_custom(doc, '4.8 Mensaje corto', 2)
    add_para(
        doc,
        'Huella gris = impacto de contaminación expresado en m³ de agua. '
        'Fórmula: carga / (Cmax − Cnat). DQO es el contaminante del demo.',
    )

    # ------------------------------------------------------------------
    # 5. Productos (indirecta) — respuesta a la duda del equipo
    # ------------------------------------------------------------------
    add_heading_custom(doc, '5. Productos: ¿para qué, si ya están verde, azul y gris?', 1)

    add_heading_custom(doc, '5.1 Lo que el equipo debe entender (sí o sí)', 2)
    add_para(
        doc,
        'Los productos NO reemplazan verde, azul ni gris.',
        bold=True,
    )
    add_para(
        doc,
        'Verde, azul y gris son el agua directa de la operación propia: lo que pasa '
        'en la sede/actividad (cultivo y lluvia, captación/riego, vertido/contaminación).',
    )
    add_para(
        doc,
        'Productos = huella indirecta: el agua que ya viene “metida” en lo que compran '
        '(insumos, materias primas, alimentos, empaques, etc.), calculada con un factor '
        'oficial del catálogo (por ejemplo litros de agua por kilogramo de producto).',
    )
    add_para(
        doc,
        'Si el estudio es solo operación propia, pueden usar solo las tres (o incluso '
        'solo una de ellas, p. ej. solo verde). Si el alcance incluye compras / cadena '
        'de suministro, agregan productos. Se suman aparte como “indirecto” en el total.',
    )

    add_heading_custom(doc, '5.2 Comparación rápida', 2)
    add_table(
        doc,
        ['Tipo', '¿Qué mira?', '¿Es obligatorio siempre?'],
        [
            (
                'Verde / Azul / Gris',
                'Operación propia (directa)',
                'No. Se cargan según lo que exista en el alcance (puede ser solo una)',
            ),
            (
                'Producto (indirecto)',
                'Cadena de suministro / compras',
                'No. Solo si quieren incluir huella de bienes comprados',
            ),
        ],
    )

    add_heading_custom(doc, '5.3 Campos del formulario de productos (lo que ves en pantalla)', 2)
    add_para(
        doc,
        'El formulario de producto es distinto: casi no se “inventan” números. '
        'Se busca en el catálogo y solo se escribe la cantidad comprada/usada.',
    )
    add_table(
        doc,
        ['Campo en pantalla', '¿Qué es?', '¿De dónde sale?', '¿Entra al cálculo?'],
        [
            (
                'Buscar producto',
                'Caja de texto para buscar por nombre o categoría en el catálogo oficial (no es un producto inventado a mano).',
                'Catálogo hídrico del sistema',
                'No — solo filtro de búsqueda',
            ),
            (
                'Producto y presentación',
                'Lista desplegable con el producto elegido (ej. “Arroz partido · a granel”).',
                'Resultado del catálogo tras buscar',
                'Sí — define qué factor se aplica',
            ),
            (
                'Categoría (solo lectura)',
                'Tipo de bien (ej. ALIMENTO). Viene del catálogo; el usuario no lo edita.',
                'Ficha del producto en catálogo',
                'No (trazabilidad)',
            ),
            (
                'Unidad (solo lectura)',
                'Unidad funcional del factor (ej. kg). La cantidad debe ir en esa unidad.',
                'Catálogo / factor aprobado',
                'Sí — la cantidad se interpreta en esa unidad',
            ),
            (
                'País de origen / Región (solo lectura)',
                'Procedencia del factor o del producto en el catálogo (ej. Global / Referencia mundial).',
                'Catálogo',
                'No (trazabilidad)',
            ),
            (
                'Factor del catálogo (solo lectura)',
                'Factor oficial aprobado, ej. 2497 L/kg. No se digita: si no hay factor completo, el registro queda pendiente y no calcula.',
                'Factor hídrico aprobado en el catálogo',
                'Sí — HH = cantidad × factor',
            ),
            (
                'Cantidad',
                'Cuánto compraron o usaron en el periodo, en la unidad del catálogo (ej. 10 kg).',
                'Factura / inventario / bitácora de compras',
                'Sí — único dato numérico que escribe el usuario',
            ),
        ],
    )

    add_heading_custom(doc, '5.4 Ejemplo y regla práctica', 2)
    add_para(doc, 'Ejemplo demo: 10 kg de Arroz partido × 2497 L/kg = 24.970 L = 24,97 m³ indirectos.')
    add_bullet(
        doc,
        'Alcance “solo finca/proceso propio” → verde y/o azul y/o gris. Productos opcional = no.',
    )
    add_bullet(
        doc,
        'Alcance “operación + compras” → las directas que apliquen + productos del catálogo.',
    )
    add_para(
        doc,
        'Mensaje corto: las 3 son el agua de “lo que hacemos aquí”; el producto es el '
        'agua de “lo que compramos hecho”. No son lo mismo y una no sustituye a la otra.',
        bold=True,
    )

    # ------------------------------------------------------------------
    # 6. Cómo calcula el sistema (resumen para todo el equipo)
    # ------------------------------------------------------------------
    add_heading_custom(doc, '6. Cómo calcula el sistema (qué datos usa y por qué)', 1)
    add_para(
        doc,
        'Esta sección resume qué entra al motor, por qué, y qué fórmula aplica. '
        'Es la hoja de referencia rápida del equipo.',
    )

    add_heading_custom(doc, '6.1 Huella verde', 2)
    add_para(doc, 'Datos que usa el cálculo:', bold=True)
    add_bullet(doc, 'ET verde (mm) — obligatorio: evapotranspiración verde documentada del ciclo.')
    add_bullet(doc, 'Área cultivada (ha o m²) — obligatorio: escala el volumen.')
    add_bullet(
        doc,
        'ET0 y Kc — informativos (ETc = Kc × ET0). No sustituyen a ET verde en este motor.',
    )
    add_bullet(doc, 'Precipitación efectiva y ciclo — contexto / auditoría.')
    add_para(doc, 'Fórmula: V_verde (m³) = 10 × ET_verde (mm) × área (ha)', bold=True)
    add_para(doc, '¿Por qué esos datos? La lluvia usada por el cultivo se expresa como lámina (mm) sobre un área; el 10 convierte mm·ha a m³.')
    add_para(doc, 'Ejemplo de prueba: ET verde 180 × 4 ha → 10 × 180 × 4 = 7.200 m³.')

    add_heading_custom(doc, '6.2 Huella azul', 2)
    add_para(doc, 'Datos que usa el cálculo:', bold=True)
    add_bullet(doc, 'Volumen captado — cuánta agua azul se extrajo.')
    add_bullet(doc, 'Volumen retornado + si el retorno es válido (misma cuenca/sistema).')
    add_bullet(
        doc,
        'Evaporación e incorporación — solo si son > 0 activan el camino “desglose”; '
        'si van en 0, el motor usa el balance captado − retorno.',
    )
    add_para(
        doc,
        'Fórmula (caso típico del formulario): Consumo_azul = extracción − retornos válidos',
        bold=True,
    )
    add_para(doc, '¿Por qué? Solo cuenta el agua azul que no vuelve disponible al sistema.')
    add_para(doc, 'Ejemplo: 4.000 − 700 = 3.300 m³.')

    add_heading_custom(doc, '6.3 Huella gris', 2)
    add_para(doc, 'Datos que usa el cálculo:', bold=True)
    add_bullet(doc, 'Volumen de vertimiento y concentración del efluente → cargan L (kg).')
    add_bullet(doc, 'Cnat (concentración natural del río) y Cmax (criterio del receptor).')
    add_bullet(doc, 'Contaminante (p. ej. DQO) — identifica qué parámetro se está midiendo.')
    add_para(doc, 'Fórmula: HH_gris = L / (Cmax − Cnat)', bold=True)
    add_para(
        doc,
        '¿Por qué? Expresa cuánta agua haría falta para diluir la contaminación hasta el criterio. '
        'Cmax debe ser mayor que Cnat.',
    )
    add_para(doc, 'Ejemplo demo: ≈ 714,28 m³.')

    add_heading_custom(doc, '6.4 Productos (indirecto)', 2)
    add_para(doc, 'Datos que usa el cálculo:', bold=True)
    add_bullet(doc, 'Producto del catálogo + factor oficial aprobado (p. ej. L/kg).')
    add_bullet(doc, 'Cantidad comprada/usada en la unidad del factor.')
    add_para(doc, 'Fórmula: HH_indirecta = cantidad × factor (y conversión a m³ si el factor viene en L)', bold=True)
    add_para(
        doc,
        '¿Por qué? No mides el proceso propio: atribuyes el agua ya embebida en lo comprado. '
        'No reemplaza verde/azul/gris.',
    )
    add_para(doc, 'Ejemplo: 10 kg × 2497 L/kg = 24.970 L = 24,97 m³.')

    add_heading_custom(doc, '6.5 Total que muestra la pantalla', 2)
    add_para(
        doc,
        'Total ≈ consumo físico (verde + azul) + gris + indirecto. '
        'Se puede calcular solo con verde (azul/gris/indirecto en 0) si ese es el alcance.',
        bold=True,
    )

    # ------------------------------------------------------------------
    # 7. Alcance
    # ------------------------------------------------------------------
    add_heading_custom(doc, '7. Alcance: organización, sede, periodo y actividad', 1)
    add_para(
        doc,
        'Antes de capturar verde/azul/gris/producto, el asistente pide el “marco” del '
        'cálculo. Sin ese marco el dato no sabe a quién pertenece ni en qué fechas aplica.',
    )

    add_heading_custom(doc, '7.1 Organización', 2)
    add_para(
        doc,
        'Es la empresa o entidad dueña del inventario (ej. SENA). Define permisos, '
        'sedes y periodos. Todo el cálculo queda ligado a ella.',
    )

    add_heading_custom(doc, '7.2 Sede', 2)
    add_para(
        doc,
        'Lugar físico o unidad operativa dentro de la organización (ej. CTPI). '
        'En el flujo actual el ámbito es SEDE: los datos y el cálculo se acotan a esa sede.',
    )

    add_heading_custom(doc, '7.3 Periodo de medición', 2)
    add_para(
        doc,
        'Ventana de tiempo del inventario (ej. 2026-Hidríca-Demo: 1 ene – 31 dic 2026). '
        'Debe estar abierto (no bloqueado). La versión metodológica WFN debe estar vigente '
        'durante ese periodo.',
    )

    add_heading_custom(doc, '7.4 Versión metodológica', 2)
    add_para(
        doc,
        'Ej.: Water Footprint Network — 1.0. Le dice al motor qué reglas usar y qué '
        'dejar trazado en el resultado. Sin versión hídrica vigente no se calcula.',
    )

    add_heading_custom(doc, '7.5 Actividad del proceso', 2)
    add_para(
        doc,
        'Es el “cajón” organizacional: sede → proceso → actividad (ej. Cultivo de cafe). '
        'Ahí se cuelgan los datos directos. No confundir con el campo Cultivo del formulario '
        'verde (Café, Frijol…), que es el detalle agrícola de cada lote.',
    )
    add_table(
        doc,
        ['Campo del paso 1 / 2', 'Ejemplo', 'Para qué sirve'],
        [
            ('Organización', 'SENA', 'Dueña del inventario'),
            ('Sede', 'CTPI', 'Alcance geográfico/operativo'),
            ('Periodo', '2026-Hidríca-Demo', 'Fechas del estudio'),
            ('Metodología', 'WFN 1.0', 'Reglas oficiales del cálculo'),
            ('Actividad del proceso', 'Cultivo de cafe', 'Proceso donde se registran los datos'),
            ('Cultivo (solo form. verde)', 'Cafe', 'Planta/lote concreto de ese registro'),
        ],
    )

    add_heading_custom(doc, '7.6 Orden recomendado en la app', 2)
    add_bullet(doc, '1) Paso 1: organización → periodo → sede → versión WFN → Siguiente.')
    add_bullet(doc, '2) Paso 2: elegir actividad del proceso.')
    add_bullet(doc, '3) Cargar solo los tipos de agua que apliquen al estudio.')
    add_bullet(doc, '4) Calcular y revisar el resultado.')

    # ------------------------------------------------------------------
    # 8. Pantalla de resultados
    # ------------------------------------------------------------------
    add_heading_custom(doc, '8. Cómo leer la pantalla de resultados', 1)
    add_para(
        doc,
        'Al calcular, el paso 3 muestra un tablero. Así lo lee el equipo:',
    )

    add_heading_custom(doc, '8.1 Cabecera y total', 2)
    add_bullet(doc, '“Resultado de tu cálculo” / “Tu huella hídrica en detalle”.')
    add_bullet(
        doc,
        'Huella hídrica total (m³) = consumo físico (verde + azul) + gris + indirecto.',
    )
    add_bullet(
        doc,
        'Tarjeta motivacional: mensaje orientativo según el tamaño de la huella '
        '(no es un juicio normativo).',
    )

    add_heading_custom(doc, '8.2 Contexto', 2)
    add_para(
        doc,
        'Tarjetas de organización, sede, periodo, actividad del proceso, metodología y motor. '
        'Sirven para auditar: ¿este número corresponde a este alcance?',
    )

    add_heading_custom(doc, '8.3 KPIs (tarjetas de color)', 2)
    add_table(
        doc,
        ['KPI', 'Qué significa'],
        [
            ('Consumo físico', 'Verde + azul (agua consumida, sin gris ni productos)'),
            ('Huella verde', 'Lluvia del cultivo; % sobre el consumo físico si aplica'),
            ('Huella azul', 'Captación − retorno válido'),
            ('Huella gris', 'Dilución de contaminación'),
            ('Indirecto', 'Productos comprados × factor del catálogo'),
        ],
    )

    add_heading_custom(doc, '8.4 Panel derecho (resumen)', 2)
    add_bullet(doc, 'Imágenes + lema “Pequeñas acciones, grandes cambios”.')
    add_bullet(doc, 'Barras de resumen: total, verde, azul, gris e indirecto.')
    add_bullet(doc, 'Pie: mensaje de sostenibilidad (comunicacional).')

    add_heading_custom(doc, '8.5 Detalle por registro', 2)
    add_para(
        doc,
        'Debajo aparecen las líneas del motor, emparejadas con lo que capturaron. Ejemplo: '
        '“Agua verde · Cultivo Cafe” con área, ET0, Kc, ET verde, ciclo y la fórmula '
        'V_verde = 10 × ET_verde × ha. Así el usuario entiende de dónde salió el número.',
    )
    add_para(
        doc,
        'Si solo cargaron verde, no deberían verse productos ni otras líneas (el cálculo '
        'usa solo los IDs de la sesión actual).',
        bold=True,
    )

    # ------------------------------------------------------------------
    # 9. Buenas prácticas
    # ------------------------------------------------------------------
    add_heading_custom(doc, '9. Buenas prácticas de captura', 1)

    add_heading_custom(doc, '9.1 Evitar duplicados', 2)
    add_bullet(
        doc,
        'Cada “Agregar” guarda un registro en servidor. Si prueban 3 veces el mismo café, '
        'al calcular mal verán 7.200 × 3.',
    )
    add_bullet(
        doc,
        'El asistente, al calcular, solo usa los registros de la sesión actual. Aun así, '
        'no dejen basura: limpien cuando terminen de probar.',
    )

    add_heading_custom(doc, '9.2 Quitar todos vs Empezar de nuevo', 2)
    add_table(
        doc,
        ['Acción', 'Qué hace', 'Cuándo usarla'],
        [
            (
                'Quitar todos',
                'Borra los registros de la captura; conserva org, sede, periodo y metodología',
                'Quieren recargar datos sin cambiar el alcance',
            ),
            (
                'Empezar de nuevo',
                'Limpia registros y vuelve al paso 1',
                'Cambio de organización, sede, periodo o metodología',
            ),
        ],
    )

    add_heading_custom(doc, '9.3 Qué es obligatorio y qué no', 2)
    add_bullet(doc, 'No hace falta cargar siempre verde + azul + gris + producto.')
    add_bullet(doc, 'Basta con al menos un dato válido del alcance del estudio (ej. solo verde).')
    add_bullet(
        doc,
        'Productos solo si el alcance incluye compras / cadena (huella indirecta).',
    )

    add_heading_custom(doc, '9.4 Checklist rápido antes de calcular', 2)
    add_bullet(doc, '¿Alcance correcto (org / sede / periodo / WFN)?')
    add_bullet(doc, '¿Actividad del proceso seleccionada?')
    add_bullet(doc, '¿Solo están en la tabla los registros que quieren incluir?')
    add_bullet(doc, '¿Verde tiene ET verde? ¿Azul tiene captado/retorno coherentes? ¿Gris tiene Cmax > Cnat?')
    add_bullet(doc, '¿Producto tiene factor oficial del catálogo?')

    add_heading_custom(doc, '9.5 Mensaje final para el equipo', 2)
    add_para(
        doc,
        'Capturen con fuente, calculen con la sesión limpia, y lean el resultado '
        'componente por componente. WFN es el idioma; la app es la herramienta; '
        'el criterio del estudio define qué tipos de agua incluir.',
        bold=True,
    )

    # ------------------------------------------------------------------
    # 10. Ejercicios de prueba (con resultado esperado)
    # ------------------------------------------------------------------
    add_heading_custom(doc, '10. Ejercicios para probar que el cálculo está bien', 1)
    add_para(
        doc,
        'Cada ejercicio dice qué llenar, qué fórmula aplicar a mano y qué número debe '
        'aparecer en la app. Si el resultado de la pantalla no coincide, hay un bug o '
        'se metió un dato distinto. Usen “Limpiar todo” / reiniciar antes de cada prueba '
        'para no mezclar registros de otro intento.',
        bold=True,
    )
    add_para(
        doc,
        'Alcance común sugerido: organización de prueba, sede CTPI (o la del demo), '
        'periodo vigente, metodología Water Footprint Network, actividad “Cultivo de cafe” '
        '(o la que tengan en el seeder).',
    )

    add_heading_custom(doc, '10.1 Ejercicio A — Solo huella verde', 2)
    add_para(doc, 'Objetivo: verificar V_verde = 10 × ET_verde × ha.')
    add_table(
        doc,
        ['Campo', 'Valor a ingresar'],
        [
            ('Cultivo', 'Cafe'),
            ('Área cultivada', '4 ha'),
            ('ET0', '5'),
            ('Kc', '1.2'),
            ('Precipitación efectiva', '100'),
            ('Evapotranspiración verde', '180'),
            ('Ciclo productivo', '2026-I'),
        ],
    )
    add_para(doc, 'Cálculo a mano: 10 × 180 × 4 = 7.200 m³')
    add_para(doc, 'Resultado esperado en la app:', bold=True)
    add_bullet(doc, 'Huella verde = 7.200 m³')
    add_bullet(doc, 'Azul = 0 · Gris = 0 · Indirecto = 0')
    add_bullet(doc, 'Consumo físico = 7.200 m³ · Total ≈ 7.200 m³')
    add_bullet(doc, 'No deben aparecer líneas de productos si no agregaron ninguno.')

    add_heading_custom(doc, '10.2 Ejercicio B — Solo huella azul (balance)', 2)
    add_para(doc, 'Objetivo: verificar consumo_azul = captado − retorno válido (con evaporación e incorporación en 0).')
    add_table(
        doc,
        ['Campo', 'Valor a ingresar'],
        [
            ('Actividad', 'Cultivo de cafe (igual que el proceso)'),
            ('Origen del agua', 'Superficial'),
            ('Volumen captado', '4000 m³'),
            ('Cuenca de origen', 'Cuenca A'),
            ('Evaporación', '0'),
            ('Cantidad incorporada al producto', '0'),
            ('Volumen retornado', '700'),
            ('Lugar de descarga', 'Cuenca A'),
            ('Fecha', '2026-04-01'),
        ],
    )
    add_para(doc, 'Cálculo a mano: 4.000 − 700 = 3.300 m³')
    add_para(doc, 'Resultado esperado en la app:', bold=True)
    add_bullet(doc, 'Huella azul = 3.300 m³')
    add_bullet(doc, 'Verde = 0 · Gris = 0 · Indirecto = 0')
    add_bullet(doc, 'Consumo físico = 3.300 m³ · Total ≈ 3.300 m³')

    add_heading_custom(doc, '10.3 Ejercicio C — Solo huella gris', 2)
    add_para(doc, 'Objetivo: verificar HH_gris = L / (Cmax − Cnat).')
    add_table(
        doc,
        ['Campo', 'Valor a ingresar'],
        [
            ('Actividad', 'Cultivo de cafe'),
            ('Cuerpo receptor', 'Rio ejemplo'),
            ('Volumen de vertimiento', '1 m³'),
            ('Contaminante', 'DQO'),
            ('Concentración (Ceff)', '10000 mg/L'),
            ('Concentración natural (Cnat)', '1 mg/L'),
            ('Criterio de calidad (Cmax)', '15 mg/L'),
            ('Unidad de concentración', 'mg/L'),
            ('Fuente documental', 'Criterio de prueba'),
        ],
    )
    add_para(
        doc,
        'Cálculo a mano: 10000 mg/L = 10 kg/m³ → L = 1 m³ × 10 = 10 kg. '
        'Cmax − Cnat = 15 − 1 = 14 mg/L = 0,014 kg/m³. '
        'HH_gris = 10 / 0,014 ≈ 714,29 m³.',
    )
    add_para(doc, 'Resultado esperado en la app:', bold=True)
    add_bullet(doc, 'Huella gris ≈ 714,29 m³ (pueden redondear a 714,28 o 714,3)')
    add_bullet(doc, 'Verde = 0 · Azul = 0 · Indirecto = 0')
    add_bullet(doc, 'Total ≈ 714,29 m³')

    add_heading_custom(doc, '10.4 Ejercicio D — Solo producto (indirecto)', 2)
    add_para(doc, 'Objetivo: verificar HH_indirecta = cantidad × factor (con conversión a m³).')
    add_table(
        doc,
        ['Campo', 'Valor a ingresar'],
        [
            ('Buscar / seleccionar', 'Arroz partido (catálogo demo ARROZ-WFN)'),
            ('Factor (solo lectura)', '2497 L/kg'),
            ('Cantidad', '10 (unidad kg)'),
        ],
    )
    add_para(doc, 'Cálculo a mano: 10 × 2497 = 24.970 L = 24,97 m³')
    add_para(doc, 'Resultado esperado en la app:', bold=True)
    add_bullet(doc, 'Indirecto = 24,97 m³')
    add_bullet(doc, 'Verde = 0 · Azul = 0 · Gris = 0')
    add_bullet(doc, 'Total ≈ 24,97 m³')

    add_heading_custom(doc, '10.5 Ejercicio E — Caso completo (demo WFN)', 2)
    add_para(
        doc,
        'Objetivo: cargar verde + azul + gris + producto (valores de los ejercicios A–D) '
        'en la misma sesión y comparar el total.',
    )
    add_para(doc, 'Resultados parciales esperados:', bold=True)
    add_bullet(doc, 'Verde = 7.200 m³')
    add_bullet(doc, 'Azul = 3.300 m³')
    add_bullet(doc, 'Consumo físico = 7.200 + 3.300 = 10.500 m³')
    add_bullet(doc, 'Gris ≈ 714,29 m³')
    add_bullet(doc, 'Indirecto = 24,97 m³')
    add_bullet(doc, 'Total ≈ 10.500 + 714,29 + 24,97 ≈ 11.239,26 m³')
    add_para(
        doc,
        'Si el total se acerca a ~11.239 m³ y cada barra/componente cuadra, el motor está bien. '
        'Si un componente sale 0 o duplicado, revisen: (1) registros incluidos en la tabla, '
        '(2) evaporación/incorporación en azul, (3) productos fantasma de otra prueba.',
    )

    add_heading_custom(doc, '10.6 Ejercicio F — Variante rápida (otro número)', 2)
    add_para(
        doc,
        'Para no memorizar solo el demo: solo verde con ET verde = 100 mm y área = 2 ha.',
    )
    add_para(doc, 'Cálculo a mano: 10 × 100 × 2 = 2.000 m³')
    add_para(doc, 'Resultado esperado: verde = 2.000 m³; total = 2.000 m³ (si no hay más tipos).')

    add_heading_custom(doc, '10.7 Cómo reportar si no cuadra', 2)
    add_bullet(doc, 'Anoten el ejercicio (A–F), captura de la tabla de registros y de la pantalla de resultados.')
    add_bullet(doc, 'Confirmen que limpiaron la sesión y que solo están los registros del ejercicio.')
    add_bullet(doc, 'Peguen los valores exactos de cada campo (no solo el total).')

    nota = doc.add_paragraph()
    set_run_font(
        nota.add_run(
            'Guía del módulo hídrico — versión completa para el equipo (campos + ejercicios). '
            'Actualizar regenerando docs/generar_guia_equipo_hidrica.py cuando cambie el flujo.'
        ),
        size=10,
        color=(77, 106, 128),
    )

    try:
        doc.save(OUT)
        print(f'Generado: {OUT}')
    except PermissionError:
        doc.save(OUT_ALT)
        print(f'Archivo en uso. Generado copia: {OUT_ALT}')


if __name__ == '__main__':
    build()

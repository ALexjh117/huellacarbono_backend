import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Módulo de huella hídrica: ámbito de cálculo, productos/factores,
 * detalles de registro (cultivo, balance, vertimiento) y trazabilidad.
 * No altera migraciones históricas; solo amplía el esquema vigente.
 */
export default class extends BaseSchema {
  async up() {
    const requiredTables = [
      'sede',
      'organizacion',
      'periodo_medicion',
      'actividad',
      'unidad_medida',
      'usuario',
      'tipo_agua',
      'componente_hidrico',
      'dato_hidrico',
      'parametro_hidrico',
      'calculo_hidrico',
      'calculo_hidrico_dato',
      'calculo_hidrico_parametro',
      'resultado_hidrico',
      'permiso',
      'rol',
      'rol_permiso',
    ]
    const tableRows = await this.db.rawQuery(`
      SELECT table_name FROM information_schema.tables
      WHERE table_schema = current_schema()
        AND table_name = ANY(ARRAY[${requiredTables.map((name) => `'${name}'`).join(',')}])
    `)
    const found = new Set((tableRows.rows as { table_name: string }[]).map((row) => row.table_name))
    const missing = requiredTables.filter((name) => !found.has(name))
    if (missing.length) {
      throw new Error(`Faltan tablas requeridas para el módulo hídrico: ${missing.join(', ')}`)
    }

    // --- Catálogos iniciales VERDE / AZUL / GRIS / TOTAL ---
    await this.schema.raw(`
      INSERT INTO componente_hidrico (codigo, nombre, descripcion, estado) VALUES
        ('VERDE', 'Huella hídrica verde', 'Agua lluvia consumida principalmente por evapotranspiración', TRUE),
        ('AZUL', 'Huella hídrica azul', 'Consumo de agua superficial o subterránea', TRUE),
        ('GRIS', 'Huella hídrica gris', 'Volumen teórico para asimilar carga contaminante', TRUE),
        ('TOTAL', 'Huella hídrica total (sin desglose)', 'Factor o resultado solo con valor total; no inventa verde/azul/gris', TRUE)
      ON CONFLICT (codigo) DO NOTHING
    `)

    // --- Ampliar calculo_hidrico: sede opcional + ámbito + trazabilidad ---
    await this.schema.raw(`
      ALTER TABLE calculo_hidrico
        ADD COLUMN IF NOT EXISTS id_sede BIGINT,
        ADD COLUMN IF NOT EXISTS ambito VARCHAR(20) NOT NULL DEFAULT 'ORGANIZACION',
        ADD COLUMN IF NOT EXISTS hash_entrada VARCHAR(64),
        ADD COLUMN IF NOT EXISTS version_motor VARCHAR(40),
        ADD COLUMN IF NOT EXISTS total_consumo_fisico DECIMAL(24, 8),
        ADD COLUMN IF NOT EXISTS total_verde DECIMAL(24, 8),
        ADD COLUMN IF NOT EXISTS total_azul DECIMAL(24, 8),
        ADD COLUMN IF NOT EXISTS total_gris DECIMAL(24, 8),
        ADD COLUMN IF NOT EXISTS total_indirecto DECIMAL(24, 8)
    `)

    await this.schema.raw(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'calculo_hidrico_ambito_check'
        ) THEN
          ALTER TABLE calculo_hidrico
            ADD CONSTRAINT calculo_hidrico_ambito_check
            CHECK (ambito IN ('SEDE', 'ORGANIZACION'));
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'calculo_hidrico_sede_ambito_check'
        ) THEN
          ALTER TABLE calculo_hidrico
            ADD CONSTRAINT calculo_hidrico_sede_ambito_check
            CHECK (
              (ambito = 'ORGANIZACION' AND id_sede IS NULL)
              OR (ambito = 'SEDE' AND id_sede IS NOT NULL)
            );
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'calculo_hidrico_id_sede_fkey'
        ) THEN
          ALTER TABLE calculo_hidrico
            ADD CONSTRAINT calculo_hidrico_id_sede_fkey
            FOREIGN KEY (id_sede) REFERENCES sede (id_sede) ON DELETE RESTRICT;
        END IF;
      END $$;
    `)

    await this.schema.raw(`
      CREATE INDEX IF NOT EXISTS idx_calculo_hidrico_org_sede_periodo
        ON calculo_hidrico (id_organizacion, id_sede, id_periodo);
      CREATE UNIQUE INDEX IF NOT EXISTS calculo_hidrico_hash_unique
        ON calculo_hidrico (id_organizacion, id_periodo, COALESCE(id_sede, 0), hash_entrada)
        WHERE hash_entrada IS NOT NULL;
    `)

    // --- Ampliar dato_hidrico: tipo de registro y cantidades normalizadas ---
    await this.schema.raw(`
      ALTER TABLE dato_hidrico
        ADD COLUMN IF NOT EXISTS tipo_registro VARCHAR(30) NOT NULL DEFAULT 'GENERICO',
        ADD COLUMN IF NOT EXISTS id_componente_hidrico INTEGER,
        ADD COLUMN IF NOT EXISTS cantidad_normalizada DECIMAL(20, 6),
        ADD COLUMN IF NOT EXISTS id_unidad_normalizada INTEGER,
        ADD COLUMN IF NOT EXISTS soporte_nombre VARCHAR(255),
        ADD COLUMN IF NOT EXISTS soporte_ruta VARCHAR(500),
        ADD COLUMN IF NOT EXISTS soporte_mime VARCHAR(100),
        ADD COLUMN IF NOT EXISTS soporte_tamano INTEGER
    `)

    await this.schema.raw(`
      ALTER TABLE dato_hidrico
        ALTER COLUMN id_tipo_agua DROP NOT NULL
    `)

    await this.schema.raw(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'dato_hidrico_tipo_registro_check'
        ) THEN
          ALTER TABLE dato_hidrico
            ADD CONSTRAINT dato_hidrico_tipo_registro_check
            CHECK (tipo_registro IN ('CULTIVO', 'BALANCE', 'VERTIMIENTO', 'GENERICO'));
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'dato_hidrico_id_componente_hidrico_fkey'
        ) THEN
          ALTER TABLE dato_hidrico
            ADD CONSTRAINT dato_hidrico_id_componente_hidrico_fkey
            FOREIGN KEY (id_componente_hidrico) REFERENCES componente_hidrico (id_componente_hidrico)
            ON DELETE RESTRICT;
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'dato_hidrico_id_unidad_normalizada_fkey'
        ) THEN
          ALTER TABLE dato_hidrico
            ADD CONSTRAINT dato_hidrico_id_unidad_normalizada_fkey
            FOREIGN KEY (id_unidad_normalizada) REFERENCES unidad_medida (id_unidad)
            ON DELETE RESTRICT;
        END IF;
      END $$;
    `)

    await this.schema.raw(`
      CREATE INDEX IF NOT EXISTS idx_dato_hidrico_periodo_actividad
        ON dato_hidrico (id_periodo, id_actividad);
      CREATE INDEX IF NOT EXISTS idx_dato_hidrico_tipo_estado
        ON dato_hidrico (tipo_registro, estado_registro);
    `)

    // --- Ampliar resultado_hidrico: directo/indirecto + trazabilidad ---
    await this.schema.raw(`
      ALTER TABLE resultado_hidrico
        ADD COLUMN IF NOT EXISTS modalidad VARCHAR(20) NOT NULL DEFAULT 'DIRECTO',
        ADD COLUMN IF NOT EXISTS id_dato_hidrico BIGINT,
        ADD COLUMN IF NOT EXISTS id_dato_hidrico_producto BIGINT,
        ADD COLUMN IF NOT EXISTS formula TEXT,
        ADD COLUMN IF NOT EXISTS version_metodologica VARCHAR(80),
        ADD COLUMN IF NOT EXISTS fuente_metodologica VARCHAR(255),
        ADD COLUMN IF NOT EXISTS cantidad_original DECIMAL(24, 8),
        ADD COLUMN IF NOT EXISTS id_unidad_original INTEGER,
        ADD COLUMN IF NOT EXISTS cantidad_convertida DECIMAL(24, 8),
        ADD COLUMN IF NOT EXISTS id_unidad_convertida INTEGER
    `)

    await this.schema.raw(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'resultado_hidrico_modalidad_check'
        ) THEN
          ALTER TABLE resultado_hidrico
            ADD CONSTRAINT resultado_hidrico_modalidad_check
            CHECK (modalidad IN ('DIRECTO', 'INDIRECTO'));
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'resultado_hidrico_id_dato_hidrico_fkey'
        ) THEN
          ALTER TABLE resultado_hidrico
            ADD CONSTRAINT resultado_hidrico_id_dato_hidrico_fkey
            FOREIGN KEY (id_dato_hidrico) REFERENCES dato_hidrico (id_dato_hidrico)
            ON DELETE RESTRICT;
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'resultado_hidrico_id_unidad_original_fkey'
        ) THEN
          ALTER TABLE resultado_hidrico
            ADD CONSTRAINT resultado_hidrico_id_unidad_original_fkey
            FOREIGN KEY (id_unidad_original) REFERENCES unidad_medida (id_unidad)
            ON DELETE RESTRICT;
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'resultado_hidrico_id_unidad_convertida_fkey'
        ) THEN
          ALTER TABLE resultado_hidrico
            ADD CONSTRAINT resultado_hidrico_id_unidad_convertida_fkey
            FOREIGN KEY (id_unidad_convertida) REFERENCES unidad_medida (id_unidad)
            ON DELETE RESTRICT;
        END IF;
      END $$;
    `)

    // --- producto_hidrico ---
    await this.schema.raw(`
      CREATE TABLE IF NOT EXISTS producto_hidrico (
        id_producto_hidrico BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
        codigo VARCHAR(50) NOT NULL UNIQUE,
        nombre VARCHAR(150) NOT NULL,
        categoria VARCHAR(80) NOT NULL,
        descripcion TEXT,
        estado BOOLEAN NOT NULL DEFAULT TRUE,
        fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CHECK (categoria IN (
          'ALIMENTO', 'AGRICOLA', 'MATERIA_PRIMA', 'PROCESADO', 'EMPAQUE', 'INSUMO', 'OTRO'
        ))
      )
    `)

    // --- factor_hidrico_producto ---
    await this.schema.raw(`
      CREATE TABLE IF NOT EXISTS factor_hidrico_producto (
        id_factor_hidrico_producto BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
        id_producto_hidrico BIGINT NOT NULL,
        id_unidad_funcional INTEGER NOT NULL,
        id_unidad_factor INTEGER NOT NULL,
        factor_verde DECIMAL(24, 10),
        factor_azul DECIMAL(24, 10),
        factor_gris DECIMAL(24, 10),
        factor_total DECIMAL(24, 10),
        pais_produccion VARCHAR(100),
        region VARCHAR(150),
        sistema_productivo VARCHAR(150),
        anio_referencia INTEGER,
        fuente_bibliografica VARCHAR(255) NOT NULL,
        metodologia VARCHAR(150),
        fecha_inicio_vigencia DATE NOT NULL,
        fecha_fin_vigencia DATE,
        estado_aprobacion VARCHAR(20) NOT NULL DEFAULT 'BORRADOR',
        es_referencia_global BOOLEAN NOT NULL DEFAULT FALSE,
        estado BOOLEAN NOT NULL DEFAULT TRUE,
        fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CHECK (
          factor_verde IS NOT NULL
          OR factor_azul IS NOT NULL
          OR factor_gris IS NOT NULL
          OR factor_total IS NOT NULL
        ),
        CHECK (factor_verde IS NULL OR factor_verde >= 0),
        CHECK (factor_azul IS NULL OR factor_azul >= 0),
        CHECK (factor_gris IS NULL OR factor_gris >= 0),
        CHECK (factor_total IS NULL OR factor_total >= 0),
        CHECK (
          fecha_fin_vigencia IS NULL OR fecha_fin_vigencia >= fecha_inicio_vigencia
        ),
        CHECK (estado_aprobacion IN ('BORRADOR', 'PENDIENTE', 'APROBADO', 'RECHAZADO')),
        FOREIGN KEY (id_producto_hidrico) REFERENCES producto_hidrico (id_producto_hidrico)
          ON DELETE RESTRICT,
        FOREIGN KEY (id_unidad_funcional) REFERENCES unidad_medida (id_unidad) ON DELETE RESTRICT,
        FOREIGN KEY (id_unidad_factor) REFERENCES unidad_medida (id_unidad) ON DELETE RESTRICT
      );
      CREATE INDEX IF NOT EXISTS idx_factor_hidrico_producto_producto_vigencia
        ON factor_hidrico_producto (id_producto_hidrico, fecha_inicio_vigencia, fecha_fin_vigencia);
      CREATE INDEX IF NOT EXISTS idx_factor_hidrico_producto_aprobacion
        ON factor_hidrico_producto (estado_aprobacion, estado);
    `)

    // --- dato_hidrico_producto ---
    await this.schema.raw(`
      CREATE TABLE IF NOT EXISTS dato_hidrico_producto (
        id_dato_hidrico_producto BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
        id_organizacion BIGINT NOT NULL,
        id_sede BIGINT,
        id_periodo BIGINT NOT NULL,
        id_producto_hidrico BIGINT NOT NULL,
        id_factor_hidrico_producto BIGINT,
        id_unidad INTEGER NOT NULL,
        id_unidad_normalizada INTEGER,
        id_usuario_registro BIGINT NOT NULL,
        cantidad DECIMAL(20, 6) NOT NULL,
        cantidad_normalizada DECIMAL(20, 6),
        pais_origen VARCHAR(100),
        region_origen VARCHAR(150),
        fuente_dato VARCHAR(255),
        observacion TEXT,
        estado_registro VARCHAR(20) NOT NULL DEFAULT 'REGISTRADO',
        fecha_dato DATE,
        fecha_registro TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CHECK (cantidad >= 0),
        CHECK (cantidad_normalizada IS NULL OR cantidad_normalizada >= 0),
        CHECK (estado_registro IN ('REGISTRADO', 'VALIDADO', 'RECHAZADO', 'PENDIENTE')),
        FOREIGN KEY (id_organizacion) REFERENCES organizacion (id_organizacion) ON DELETE RESTRICT,
        FOREIGN KEY (id_sede) REFERENCES sede (id_sede) ON DELETE RESTRICT,
        FOREIGN KEY (id_periodo) REFERENCES periodo_medicion (id_periodo) ON DELETE RESTRICT,
        FOREIGN KEY (id_producto_hidrico) REFERENCES producto_hidrico (id_producto_hidrico)
          ON DELETE RESTRICT,
        FOREIGN KEY (id_factor_hidrico_producto) REFERENCES factor_hidrico_producto
          (id_factor_hidrico_producto) ON DELETE RESTRICT,
        FOREIGN KEY (id_unidad) REFERENCES unidad_medida (id_unidad) ON DELETE RESTRICT,
        FOREIGN KEY (id_unidad_normalizada) REFERENCES unidad_medida (id_unidad) ON DELETE RESTRICT,
        FOREIGN KEY (id_usuario_registro) REFERENCES usuario (id_usuario) ON DELETE RESTRICT
      );
      CREATE INDEX IF NOT EXISTS idx_dato_hidrico_producto_org_periodo
        ON dato_hidrico_producto (id_organizacion, id_periodo);
      CREATE INDEX IF NOT EXISTS idx_dato_hidrico_producto_sede_periodo
        ON dato_hidrico_producto (id_sede, id_periodo);
    `)

    await this.schema.raw(`
      DROP TRIGGER IF EXISTS trg_dato_hidrico_producto_fecha_actualizacion
        ON dato_hidrico_producto;
      CREATE TRIGGER trg_dato_hidrico_producto_fecha_actualizacion
      BEFORE UPDATE ON dato_hidrico_producto
      FOR EACH ROW
      EXECUTE PROCEDURE set_fecha_actualizacion()
    `)

    // FK diferida de resultado → dato_hidrico_producto
    await this.schema.raw(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint
          WHERE conname = 'resultado_hidrico_id_dato_hidrico_producto_fkey'
        ) THEN
          ALTER TABLE resultado_hidrico
            ADD CONSTRAINT resultado_hidrico_id_dato_hidrico_producto_fkey
            FOREIGN KEY (id_dato_hidrico_producto) REFERENCES dato_hidrico_producto
              (id_dato_hidrico_producto) ON DELETE RESTRICT;
        END IF;
      END $$;
    `)

    // --- contaminante_hidrico ---
    await this.schema.raw(`
      CREATE TABLE IF NOT EXISTS contaminante_hidrico (
        id_contaminante_hidrico INTEGER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
        codigo VARCHAR(50) NOT NULL UNIQUE,
        nombre VARCHAR(150) NOT NULL,
        descripcion TEXT,
        estado BOOLEAN NOT NULL DEFAULT TRUE
      )
    `)

    // --- criterio_calidad_hidrico ---
    await this.schema.raw(`
      CREATE TABLE IF NOT EXISTS criterio_calidad_hidrico (
        id_criterio_calidad_hidrico BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
        id_contaminante_hidrico INTEGER NOT NULL,
        id_unidad_concentracion INTEGER NOT NULL,
        cuerpo_receptor VARCHAR(150) NOT NULL,
        concentracion_maxima DECIMAL(24, 12) NOT NULL,
        concentracion_natural DECIMAL(24, 12) NOT NULL DEFAULT 0,
        fuente VARCHAR(255) NOT NULL,
        fecha_criterio DATE NOT NULL,
        fecha_inicio_vigencia DATE NOT NULL,
        fecha_fin_vigencia DATE,
        estado BOOLEAN NOT NULL DEFAULT TRUE,
        CHECK (concentracion_maxima > concentracion_natural),
        CHECK (
          fecha_fin_vigencia IS NULL OR fecha_fin_vigencia >= fecha_inicio_vigencia
        ),
        FOREIGN KEY (id_contaminante_hidrico) REFERENCES contaminante_hidrico
          (id_contaminante_hidrico) ON DELETE RESTRICT,
        FOREIGN KEY (id_unidad_concentracion) REFERENCES unidad_medida (id_unidad)
          ON DELETE RESTRICT
      );
      CREATE INDEX IF NOT EXISTS idx_criterio_calidad_contaminante
        ON criterio_calidad_hidrico (id_contaminante_hidrico, estado);
    `)

    // --- detalle_cultivo_hidrico ---
    await this.schema.raw(`
      CREATE TABLE IF NOT EXISTS detalle_cultivo_hidrico (
        id_dato_hidrico BIGINT PRIMARY KEY,
        cultivo VARCHAR(150) NOT NULL,
        area_cultivada DECIMAL(20, 6) NOT NULL,
        id_unidad_area INTEGER NOT NULL,
        et0 DECIMAL(20, 6),
        coeficiente_cultivo DECIMAL(12, 6),
        precipitacion_efectiva DECIMAL(20, 6),
        et_verde DECIMAL(20, 6),
        rendimiento DECIMAL(20, 6),
        id_unidad_rendimiento INTEGER,
        fecha_inicio_ciclo DATE,
        fecha_fin_ciclo DATE,
        observacion TEXT,
        CHECK (area_cultivada > 0),
        CHECK (et0 IS NULL OR et0 >= 0),
        CHECK (coeficiente_cultivo IS NULL OR coeficiente_cultivo >= 0),
        CHECK (precipitacion_efectiva IS NULL OR precipitacion_efectiva >= 0),
        CHECK (et_verde IS NULL OR et_verde >= 0),
        CHECK (rendimiento IS NULL OR rendimiento >= 0),
        FOREIGN KEY (id_dato_hidrico) REFERENCES dato_hidrico (id_dato_hidrico) ON DELETE CASCADE,
        FOREIGN KEY (id_unidad_area) REFERENCES unidad_medida (id_unidad) ON DELETE RESTRICT,
        FOREIGN KEY (id_unidad_rendimiento) REFERENCES unidad_medida (id_unidad) ON DELETE RESTRICT
      )
    `)

    // --- detalle_balance_hidrico ---
    await this.schema.raw(`
      CREATE TABLE IF NOT EXISTS detalle_balance_hidrico (
        id_dato_hidrico BIGINT PRIMARY KEY,
        cantidad_captada DECIMAL(20, 6),
        cantidad_evaporada DECIMAL(20, 6),
        cantidad_incorporada DECIMAL(20, 6),
        cantidad_retornada DECIMAL(20, 6),
        id_unidad_volumen INTEGER NOT NULL,
        lugar_retorno VARCHAR(150),
        cuenca_origen VARCHAR(150),
        cuenca_destino VARCHAR(150),
        retorno_valido BOOLEAN NOT NULL DEFAULT FALSE,
        es_reutilizacion BOOLEAN NOT NULL DEFAULT FALSE,
        observacion TEXT,
        CHECK (cantidad_captada IS NULL OR cantidad_captada >= 0),
        CHECK (cantidad_evaporada IS NULL OR cantidad_evaporada >= 0),
        CHECK (cantidad_incorporada IS NULL OR cantidad_incorporada >= 0),
        CHECK (cantidad_retornada IS NULL OR cantidad_retornada >= 0),
        FOREIGN KEY (id_dato_hidrico) REFERENCES dato_hidrico (id_dato_hidrico) ON DELETE CASCADE,
        FOREIGN KEY (id_unidad_volumen) REFERENCES unidad_medida (id_unidad) ON DELETE RESTRICT
      )
    `)

    // --- detalle_vertimiento_hidrico ---
    await this.schema.raw(`
      CREATE TABLE IF NOT EXISTS detalle_vertimiento_hidrico (
        id_dato_hidrico BIGINT PRIMARY KEY,
        id_contaminante_hidrico INTEGER NOT NULL,
        id_criterio_calidad_hidrico BIGINT,
        volumen_descarga DECIMAL(20, 6) NOT NULL,
        id_unidad_volumen INTEGER NOT NULL,
        concentracion_efluente DECIMAL(24, 12) NOT NULL,
        concentracion_natural DECIMAL(24, 12),
        concentracion_maxima DECIMAL(24, 12),
        id_unidad_concentracion INTEGER NOT NULL,
        cuerpo_receptor VARCHAR(150),
        fuente_criterio VARCHAR(255),
        fecha_criterio DATE,
        carga_contaminante DECIMAL(24, 12),
        observacion TEXT,
        CHECK (volumen_descarga >= 0),
        CHECK (concentracion_efluente >= 0),
        CHECK (concentracion_natural IS NULL OR concentracion_natural >= 0),
        CHECK (concentracion_maxima IS NULL OR concentracion_maxima >= 0),
        FOREIGN KEY (id_dato_hidrico) REFERENCES dato_hidrico (id_dato_hidrico) ON DELETE CASCADE,
        FOREIGN KEY (id_contaminante_hidrico) REFERENCES contaminante_hidrico
          (id_contaminante_hidrico) ON DELETE RESTRICT,
        FOREIGN KEY (id_criterio_calidad_hidrico) REFERENCES criterio_calidad_hidrico
          (id_criterio_calidad_hidrico) ON DELETE RESTRICT,
        FOREIGN KEY (id_unidad_volumen) REFERENCES unidad_medida (id_unidad) ON DELETE RESTRICT,
        FOREIGN KEY (id_unidad_concentracion) REFERENCES unidad_medida (id_unidad)
          ON DELETE RESTRICT
      )
    `)

    // --- calculo_hidrico_factor ---
    await this.schema.raw(`
      CREATE TABLE IF NOT EXISTS calculo_hidrico_factor (
        id_calculo_hidrico BIGINT NOT NULL,
        id_factor_hidrico_producto BIGINT NOT NULL,
        factor_verde_aplicado DECIMAL(24, 10),
        factor_azul_aplicado DECIMAL(24, 10),
        factor_gris_aplicado DECIMAL(24, 10),
        factor_total_aplicado DECIMAL(24, 10),
        fuente_aplicada VARCHAR(255),
        PRIMARY KEY (id_calculo_hidrico, id_factor_hidrico_producto),
        FOREIGN KEY (id_calculo_hidrico) REFERENCES calculo_hidrico (id_calculo_hidrico)
          ON DELETE CASCADE,
        FOREIGN KEY (id_factor_hidrico_producto) REFERENCES factor_hidrico_producto
          (id_factor_hidrico_producto) ON DELETE RESTRICT
      )
    `)

    // --- calculo_hidrico_dato_producto ---
    await this.schema.raw(`
      CREATE TABLE IF NOT EXISTS calculo_hidrico_dato_producto (
        id_calculo_hidrico BIGINT NOT NULL,
        id_dato_hidrico_producto BIGINT NOT NULL,
        PRIMARY KEY (id_calculo_hidrico, id_dato_hidrico_producto),
        FOREIGN KEY (id_calculo_hidrico) REFERENCES calculo_hidrico (id_calculo_hidrico)
          ON DELETE CASCADE,
        FOREIGN KEY (id_dato_hidrico_producto) REFERENCES dato_hidrico_producto
          (id_dato_hidrico_producto) ON DELETE RESTRICT
      )
    `)

    // --- resultado_hidrico_detalle ---
    await this.schema.raw(`
      CREATE TABLE IF NOT EXISTS resultado_hidrico_detalle (
        id_resultado_hidrico_detalle BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
        id_resultado_hidrico BIGINT NOT NULL,
        formula TEXT NOT NULL,
        variables JSONB NOT NULL DEFAULT '{}'::jsonb,
        parametros_aplicados JSONB NOT NULL DEFAULT '{}'::jsonb,
        factor_aplicado JSONB,
        conversion JSONB,
        notas TEXT,
        FOREIGN KEY (id_resultado_hidrico) REFERENCES resultado_hidrico (id_resultado_hidrico)
          ON DELETE CASCADE
      );
      CREATE INDEX IF NOT EXISTS idx_resultado_hidrico_detalle_resultado
        ON resultado_hidrico_detalle (id_resultado_hidrico);
    `)

    // --- Permisos del módulo ---
    await this.schema.raw(`
      INSERT INTO permiso (codigo, nombre) VALUES
        ('dato_hidrico.ver', 'Ver datos hídricos'),
        ('dato_hidrico.crear', 'Registrar datos hídricos'),
        ('dato_hidrico.editar', 'Actualizar datos hídricos'),
        ('producto_hidrico.ver', 'Ver productos hídricos'),
        ('producto_hidrico.crear', 'Crear productos hídricos'),
        ('producto_hidrico.editar', 'Actualizar productos hídricos'),
        ('factor_hidrico_producto.ver', 'Ver factores hídricos de producto'),
        ('factor_hidrico_producto.crear', 'Crear factores hídricos de producto'),
        ('factor_hidrico_producto.editar', 'Actualizar factores hídricos de producto'),
        ('calculo_hidrico.ver', 'Ver cálculos hídricos'),
        ('calculo_hidrico.crear', 'Ejecutar cálculos de huella hídrica')
      ON CONFLICT (codigo) DO NOTHING
    `)

    await this.schema.raw(`
      INSERT INTO rol_permiso (id_rol, id_permiso)
      SELECT r.id_rol, p.id_permiso
      FROM rol r
      JOIN permiso p ON p.codigo IN (
        'dato_hidrico.ver', 'dato_hidrico.crear', 'dato_hidrico.editar',
        'producto_hidrico.ver', 'producto_hidrico.crear', 'producto_hidrico.editar',
        'factor_hidrico_producto.ver', 'factor_hidrico_producto.crear',
        'factor_hidrico_producto.editar',
        'calculo_hidrico.ver', 'calculo_hidrico.crear'
      )
      WHERE r.nombre = 'ADMINISTRADOR'
      ON CONFLICT (id_rol, id_permiso) DO NOTHING
    `)
  }

  async down() {
    const permisos = [
      'dato_hidrico.ver',
      'dato_hidrico.crear',
      'dato_hidrico.editar',
      'producto_hidrico.ver',
      'producto_hidrico.crear',
      'producto_hidrico.editar',
      'factor_hidrico_producto.ver',
      'factor_hidrico_producto.crear',
      'factor_hidrico_producto.editar',
      'calculo_hidrico.ver',
      'calculo_hidrico.crear',
    ]
    const list = permisos.map((codigo) => `'${codigo}'`).join(', ')

    await this.schema.raw(`
      DELETE FROM rol_permiso
      USING permiso p
      WHERE rol_permiso.id_permiso = p.id_permiso
        AND p.codigo IN (${list})
    `)
    await this.schema.raw(`DELETE FROM permiso WHERE codigo IN (${list})`)

    await this.schema.raw('DROP TABLE IF EXISTS resultado_hidrico_detalle')
    await this.schema.raw('DROP TABLE IF EXISTS calculo_hidrico_dato_producto')
    await this.schema.raw('DROP TABLE IF EXISTS calculo_hidrico_factor')
    await this.schema.raw('DROP TABLE IF EXISTS detalle_vertimiento_hidrico')
    await this.schema.raw('DROP TABLE IF EXISTS detalle_balance_hidrico')
    await this.schema.raw('DROP TABLE IF EXISTS detalle_cultivo_hidrico')
    await this.schema.raw('DROP TABLE IF EXISTS criterio_calidad_hidrico')
    await this.schema.raw('DROP TABLE IF EXISTS contaminante_hidrico')

    await this.schema.raw(`
      ALTER TABLE resultado_hidrico
        DROP CONSTRAINT IF EXISTS resultado_hidrico_id_dato_hidrico_producto_fkey,
        DROP CONSTRAINT IF EXISTS resultado_hidrico_id_dato_hidrico_fkey,
        DROP CONSTRAINT IF EXISTS resultado_hidrico_id_unidad_original_fkey,
        DROP CONSTRAINT IF EXISTS resultado_hidrico_id_unidad_convertida_fkey,
        DROP CONSTRAINT IF EXISTS resultado_hidrico_modalidad_check
    `)
    await this.schema.raw(`
      ALTER TABLE resultado_hidrico
        DROP COLUMN IF EXISTS modalidad,
        DROP COLUMN IF EXISTS id_dato_hidrico,
        DROP COLUMN IF EXISTS id_dato_hidrico_producto,
        DROP COLUMN IF EXISTS formula,
        DROP COLUMN IF EXISTS version_metodologica,
        DROP COLUMN IF EXISTS fuente_metodologica,
        DROP COLUMN IF EXISTS cantidad_original,
        DROP COLUMN IF EXISTS id_unidad_original,
        DROP COLUMN IF EXISTS cantidad_convertida,
        DROP COLUMN IF EXISTS id_unidad_convertida
    `)

    await this.schema.raw('DROP TRIGGER IF EXISTS trg_dato_hidrico_producto_fecha_actualizacion ON dato_hidrico_producto')
    await this.schema.raw('DROP TABLE IF EXISTS dato_hidrico_producto')
    await this.schema.raw('DROP TABLE IF EXISTS factor_hidrico_producto')
    await this.schema.raw('DROP TABLE IF EXISTS producto_hidrico')

    await this.schema.raw(`
      ALTER TABLE dato_hidrico
        DROP CONSTRAINT IF EXISTS dato_hidrico_tipo_registro_check,
        DROP CONSTRAINT IF EXISTS dato_hidrico_id_componente_hidrico_fkey,
        DROP CONSTRAINT IF EXISTS dato_hidrico_id_unidad_normalizada_fkey
    `)
    await this.schema.raw('DROP INDEX IF EXISTS idx_dato_hidrico_periodo_actividad')
    await this.schema.raw('DROP INDEX IF EXISTS idx_dato_hidrico_tipo_estado')
    await this.schema.raw(`
      ALTER TABLE dato_hidrico
        DROP COLUMN IF EXISTS tipo_registro,
        DROP COLUMN IF EXISTS id_componente_hidrico,
        DROP COLUMN IF EXISTS cantidad_normalizada,
        DROP COLUMN IF EXISTS id_unidad_normalizada,
        DROP COLUMN IF EXISTS soporte_nombre,
        DROP COLUMN IF EXISTS soporte_ruta,
        DROP COLUMN IF EXISTS soporte_mime,
        DROP COLUMN IF EXISTS soporte_tamano
    `)

    await this.schema.raw('DROP INDEX IF EXISTS calculo_hidrico_hash_unique')
    await this.schema.raw('DROP INDEX IF EXISTS idx_calculo_hidrico_org_sede_periodo')
    await this.schema.raw(`
      ALTER TABLE calculo_hidrico
        DROP CONSTRAINT IF EXISTS calculo_hidrico_ambito_check,
        DROP CONSTRAINT IF EXISTS calculo_hidrico_sede_ambito_check,
        DROP CONSTRAINT IF EXISTS calculo_hidrico_id_sede_fkey
    `)
    await this.schema.raw(`
      ALTER TABLE calculo_hidrico
        DROP COLUMN IF EXISTS id_sede,
        DROP COLUMN IF EXISTS ambito,
        DROP COLUMN IF EXISTS hash_entrada,
        DROP COLUMN IF EXISTS version_motor,
        DROP COLUMN IF EXISTS total_consumo_fisico,
        DROP COLUMN IF EXISTS total_verde,
        DROP COLUMN IF EXISTS total_azul,
        DROP COLUMN IF EXISTS total_gris,
        DROP COLUMN IF EXISTS total_indirecto
    `)
  }
}

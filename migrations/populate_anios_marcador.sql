-- Migración de datos: Poblar campo anios en marcadores existentes
-- Base de datos: mapa-referencias_pruebas
-- Fecha: 2026-07-11
--
-- Lógica:
--   - Cada marcador recibe el año de creación + los años en que fue editado
--     (según marcador_historial.fecha_modificacion).
--   - Si nunca fue editado, queda solo con su año de creación.
--
-- Prerequisito: ejecutar primero add_anios_to_marcador.sql

UPDATE marcador m
JOIN (
  SELECT
    base.id,
    JSON_ARRAYAGG(DISTINCT base.anio ORDER BY base.anio) AS anios_calc
  FROM (
    -- Año de creación
    SELECT id, YEAR(fechaCreacion) AS anio FROM marcador
    UNION
    -- Años en que fue editado
    SELECT marcador_id, YEAR(fecha_modificacion) FROM marcador_historial
  ) base
  GROUP BY base.id
) calc ON m.id = calc.id
SET m.anios = calc.anios_calc
WHERE m.anios IS NULL;

-- Verificación: ver cuántos marcadores se actualizaron y con qué valores
SELECT id, nombre, YEAR(fechaCreacion) AS anio_creacion, anios
FROM marcador
ORDER BY fechaCreacion;

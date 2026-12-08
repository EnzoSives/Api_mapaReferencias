-- Script de prueba: insertar un marcador con fechaCreacion en 2025
-- Propósito: verificar que anios incluye el año de creación (2025) y el año actual (2026)

INSERT INTO marcador (
  nombre,
  apellido,
  direccion,
  telefono,
  dni,
  barrio,
  tiempo_residencia,
  notas,
  latitud,
  longitud,
  icono,
  fechaCreacion,
  anios
) VALUES (
  'Juan',
  'Pérez',
  'Calle Falsa 123',
  '2994000000',
  '12345678',
  'Centro',
  '5 años',
  'Marcador de prueba año 2025',
  -38.9516,
  -68.0591,
  'default',
  '2025-06-15 10:00:00',
  JSON_ARRAY(2025, 2026)
);

-- Verificar el marcador insertado
SELECT id, nombre, apellido, YEAR(fechaCreacion) AS anio_creacion, anios
FROM marcador
WHERE nombre = 'Juan' AND apellido = 'Pérez'
ORDER BY id DESC
LIMIT 1;

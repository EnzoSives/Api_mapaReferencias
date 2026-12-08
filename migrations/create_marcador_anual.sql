-- Migración: Crear tabla marcador_anual
-- Base de datos: mapa-referencias_pruebas
-- Fecha: 2026-06-01

CREATE TABLE `marcador_anual` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `marcador_id` INT NOT NULL,
  `anio` INT NOT NULL,
  `nombre` VARCHAR(255) NULL,
  `apellido` VARCHAR(255) NULL,
  `direccion` VARCHAR(255) NULL,
  `telefono` VARCHAR(255) NULL,
  `dni` VARCHAR(255) NULL,
  `barrio` VARCHAR(255) NULL,
  `tiempo_residencia` VARCHAR(255) NULL,
  `notas` VARCHAR(1000) NULL,
  `latitud` DOUBLE NULL,
  `longitud` DOUBLE NULL,
  `icono` VARCHAR(255) NULL,
  `integrantes_snapshot` JSON NULL,
  `programas_snapshot` JSON NULL,
  `estudios_snapshot` JSON NULL,
  `ocupaciones_snapshot` JSON NULL,
  `viviendas_snapshot` JSON NULL,
  `servicios_snapshot` JSON NULL,
  `salud_snapshot` JSON NULL,
  `fechaCreacion` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `fechaCierre` TIMESTAMP NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UQ_marcador_anual_marcador_anio` (`marcador_id`, `anio`),
  CONSTRAINT `FK_marcador_anual_marcador` FOREIGN KEY (`marcador_id`) REFERENCES `marcador` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Migración: Agregar columna anios a la tabla marcador
-- Base de datos: mapa-referencias_pruebas
-- Fecha: 2026-07-04

ALTER TABLE `marcador`
  ADD COLUMN `anios` JSON NULL COMMENT 'Lista de años en que el marcador está activo (además de su año de creación)';

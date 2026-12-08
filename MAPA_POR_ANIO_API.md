# Marcadores por Año - Documentación para Frontend

## Concepto

Los marcadores **siempre aparecen en el mapa**. El año seleccionado solo cambia la información que se muestra de cada pin.

- Si un marcador fue modificado en 2026, sus datos de 2025 se guardan automáticamente.
- Si nunca fue modificado, siempre muestra sus datos actuales.
- Se puede cargar todo el mapa con los datos de cualquier año pasado.

---

## Cómo funciona el snapshot automático

No requiere ninguna acción manual. La primera vez que se edita un marcador en un año nuevo, el sistema guarda automáticamente el estado anterior como snapshot del año previo.

```
Marcador creado en 2024, nunca editado
  → GET /marcador/por-anio/2025 → muestra datos vivos

Marcador editado por primera vez en 2026
  → Se guarda automáticamente snapshot de 2025
  → GET /marcador/por-anio/2025 → muestra snapshot congelado de 2025
  → GET /marcador/por-anio/2026 → muestra datos vivos actuales
```

---

## Endpoint principal

### Obtener todos los marcadores de un año

```
GET /marcador/por-anio/:anio
```

**Ejemplo año actual:** `GET /marcador/por-anio/2026`

**Ejemplo año pasado:** `GET /marcador/por-anio/2025`

**Response:**
```json
[
  {
    "id": 5,
    "anio_dato": 2025,
    "esDatoVivo": false,
    "nombre": "Juan",
    "apellido": "Pérez",
    "direccion": "Calle Vieja 456",
    "telefono": "3519876543",
    "dni": "12345678",
    "barrio": "Alberdi",
    "tiempo_residencia": "3 años",
    "notas": null,
    "latitud": -31.4167,
    "longitud": -64.1833,
    "icono": "casa",
    "fechaCreacion": "2024-03-15T10:30:00.000Z",
    "integrantes": [...],
    "programas": [...],
    "estudios": [...],
    "ocupaciones": [...],
    "viviendas": [...],
    "servicios": [...],
    "salud": [...]
  },
  {
    "id": 8,
    "anio_dato": 2026,
    "esDatoVivo": true,
    "nombre": "María",
    ...
  }
]
```

### Campos importantes de la respuesta

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `esDatoVivo` | boolean | `true` = datos actuales editables. `false` = snapshot histórico, solo lectura |
| `anio_dato` | number | Año real del que provienen los datos. Puede ser menor al año pedido si no hay snapshot exacto |

---

## Implementación en el frontend

### 1. Reemplazar la carga inicial del mapa

```javascript
// ANTES
const marcadores = await fetch('/marcador').then(r => r.json());

// AHORA (usando año actual por defecto)
const anio = new Date().getFullYear(); // 2026
const marcadores = await fetch(`/marcador/por-anio/${anio}`).then(r => r.json());

// Pintar pines igual que antes
marcadores.forEach(m => {
  agregarPin(m.latitud, m.longitud, m.icono, m);
});
```

### 2. Selector de año global en el mapa

```javascript
// Al cambiar el año en el selector, recargar todos los pines
selectorAnio.addEventListener('change', async (e) => {
  const anio = e.target.value;
  const marcadores = await fetch(`/marcador/por-anio/${anio}`).then(r => r.json());
  limpiarMapa();
  marcadores.forEach(m => agregarPin(m.latitud, m.longitud, m.icono, m));
});
```

### 3. Popup del marcador — modo lectura vs edición

```javascript
function abrirPopup(marcador) {
  if (marcador.esDatoVivo) {
    // Año actual → mostrar formulario editable
    mostrarFormularioEditable(marcador);
  } else {
    // Año pasado → solo lectura
    mostrarVistaLectura(marcador);
    mostrarBadge(`Datos del año ${marcador.anio_dato}`);
  }
}
```

---

## Notas importantes

1. **Todos los marcadores siempre aparecen** en el mapa, sin importar el año. El año no filtra pines, solo cambia su información.

2. **El snapshot es automático**: no hace falta ninguna acción para preservar los datos del año anterior. Se guarda solo al hacer el primer `PUT /marcador/:id` del año nuevo.

3. **Si un marcador nunca fue editado**, `esDatoVivo` siempre será `true` independientemente del año pedido.

4. **`anio_dato` puede diferir del año pedido**: si se pide 2024 pero el snapshot más antiguo es de 2025, no habrá dato. Si se pide 2025 pero el marcador nunca fue editado hasta 2026, devolverá `esDatoVivo: true` con `anio_dato: 2026`.

5. **Editar siempre modifica los datos vivos** (`PUT /marcador/:id`). Los snapshots históricos no se tocan nunca.

# Historial Anual de Marcadores - Documentación para Frontend

## Concepto

Los marcadores siempre aparecen en el mapa. Lo que cambia según el año es la **información** que se muestra de cada uno:

- Al cargar el mapa se pueden pedir los marcadores de un año específico.
- Si un marcador fue modificado en 2026, sus datos de 2025 quedan guardados automáticamente como snapshot.
- Si un marcador nunca fue modificado, siempre se muestran sus datos vivos.
- Se puede consultar el estado de un marcador en cualquier año pasado de forma individual.
- Se puede comparar un marcador entre dos años para ver qué cambió.

---

## Cómo se generan los snapshots

**Automático:** Cada vez que se edita un marcador (`PUT /marcador/:id`), el sistema verifica si ya existe un snapshot del año anterior. Si no existe, lo crea con el estado pre-edición. No requiere ninguna acción manual.

**Manual / Masivo:** También se puede forzar el cierre de un año para todos los marcadores a la vez (útil a fin de año).

---

## Flujo de Uso

```
1. Durante 2025 → Se cargan/modifican marcadores normalmente (CRUD existente)
2. Primera edición en 2026 → Se guarda automáticamente el snapshot de 2025
3. Durante 2026 → Se siguen modificando los marcadores (datos vivos)
4. Mapa filtrado → GET /marcador/por-anio/2025 devuelve todos los pines con info de 2025
```

---

## Endpoints

### Base URL: `/marcador`

---

### 1. Obtener todos los marcadores por año (para el mapa)

```
GET /marcador/por-anio/:anio
```

**Ejemplo:** `GET /marcador/por-anio/2025`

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

> - **`esDatoVivo: false`** → los datos vienen de un snapshot del año indicado en `anio_dato`
> - **`esDatoVivo: true`** → el marcador nunca tuvo modificaciones, se muestran datos vivos
> - Si se pide `por-anio/2026` (año actual), todos los marcadores devuelven `esDatoVivo: true`
> - `anio_dato` indica de qué año viene realmente el dato (puede ser menor al año pedido si el snapshot más cercano es de antes)

---

### 2. Obtener años disponibles de un marcador

```
GET /marcador/:id/anual/anios
```

**Ejemplo:** `GET /marcador/5/anual/anios`

**Response:**
```json
[2026, 2025]
```

> Retorna un array de años ordenados de más reciente a más antiguo. Siempre incluye el año actual aunque no tenga snapshot cerrado.

---

### 3. Obtener datos de un marcador en un año específico

```
GET /marcador/:id/anual/:anio
```

**Ejemplo (año actual):** `GET /marcador/5/anual/2026`

**Response (datos vivos - año actual):**
```json
{
  "anio": 2026,
  "esDatoVivo": true,
  "marcador": {
    "id": 5,
    "nombre": "Juan",
    "apellido": "Pérez",
    "direccion": "Calle 123",
    "telefono": "3511234567",
    "dni": "12345678",
    "barrio": "Centro",
    "tiempo_residencia": "5 años",
    "notas": "Alguna nota",
    "latitud": -31.4167,
    "longitud": -64.1833,
    "icono": "casa",
    "fechaCreacion": "2025-03-15T10:30:00.000Z",
    "integrantes": [...],
    "programas": [...],
    "estudios": [...],
    "ocupaciones": [...],
    "viviendas": [...],
    "servicios": [...],
    "salud": [...]
  }
}
```

**Ejemplo (año cerrado):** `GET /marcador/5/anual/2025`

**Response (snapshot congelado):**
```json
{
  "anio": 2025,
  "esDatoVivo": false,
  "marcador": {
    "id": 5,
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
    "integrantes": [...],
    "programas": [...],
    "estudios": [...],
    "ocupaciones": [...],
    "viviendas": [...],
    "servicios": [...],
    "salud": [...]
  },
  "fechaCierre": "2025-12-31T23:59:00.000Z"
}
```

**Errores:**
- `404` - Marcador no encontrado o no hay datos para ese año

> **Importante:** El campo `esDatoVivo` indica si son datos actuales (editables) o un snapshot histórico (solo lectura). Usar esto en el front para habilitar/deshabilitar la edición.

---

### 4. Cerrar/Congelar un año para un marcador (manual)

```
POST /marcador/:id/anual/:anio/cerrar
```

**Ejemplo:** `POST /marcador/5/anual/2025/cerrar`

**Body:** No requiere body

**Response:** el objeto `MarcadorAnual` guardado (mismo esquema que la tabla)

> Si se llama más de una vez para el mismo año, **actualiza** el snapshot con los datos actuales del marcador.

---

### 5. Cerrar/Congelar un año para TODOS los marcadores (masivo)

```
POST /marcador/anual/:anio/cerrar-masivo
```

**Ejemplo:** `POST /marcador/anual/2025/cerrar-masivo`

**Body:** No requiere body

**Response:**
```json
{
  "total": 150,
  "procesados": 148
}
```

> - `total`: cantidad total de marcadores en el sistema
> - `procesados`: cantidad que se congelaron (los que ya tenían snapshot para ese año se saltean)

---

### 6. Comparar un marcador entre dos años

```
GET /marcador/:id/anual/comparar?anio1=2025&anio2=2026
```

**Ejemplo:** `GET /marcador/5/anual/comparar?anio1=2025&anio2=2026`

**Response:**
```json
{
  "marcadorId": 5,
  "anio1": 2025,
  "anio2": 2026,
  "diferencias": {
    "direccion": {
      "anio_2025": "Calle Vieja 456",
      "anio_2026": "Calle Nueva 789"
    },
    "barrio": {
      "anio_2025": "Alberdi",
      "anio_2026": "Centro"
    }
  },
  "datos_anio1": { ... },
  "datos_anio2": { ... }
}
```

> El objeto `diferencias` solo incluye los campos que cambiaron. Si está vacío, no hubo cambios entre esos años.

---

## Guía de Implementación en el Frontend

### 1. Cargar el mapa con filtro de año

El endpoint principal para el mapa es `GET /marcador/por-anio/:anio`. Reemplaza o complementa al `GET /marcador` original.

```javascript
// Año actual (comportamiento igual al anterior)
const marcadores = await fetch('/marcador/por-anio/2026').then(r => r.json());

// Año pasado (datos históricos)
const marcadores2025 = await fetch('/marcador/por-anio/2025').then(r => r.json());

// Pintar en el mapa
marcadores.forEach(m => {
  agregarPin(m.latitud, m.longitud, m.icono, m);
});
```

### 2. Selector de año global en el mapa

Agregar un **selector de año** en la interfaz del mapa que recargue todos los marcadores:

```javascript
selectorAnio.addEventListener('change', async (e) => {
  const anio = e.target.value;
  const marcadores = await fetch(`/marcador/por-anio/${anio}`).then(r => r.json());
  limpiarMapa();
  marcadores.forEach(m => agregarPin(m.latitud, m.longitud, m.icono, m));
});
```

### 3. Popup del marcador — modo lectura vs edición

Usar `esDatoVivo` para decidir si el popup permite editar:

```javascript
function abrirPopup(marcador) {
  if (marcador.esDatoVivo) {
    // Habilitar edición (es el año actual)
    mostrarFormularioEditable(marcador);
  } else {
    // Solo lectura (es un año cerrado)
    mostrarVistaLectura(marcador);
    mostrarBadge(`Datos del año ${marcador.anio_dato}`);
  }
}
```

### 4. Ver historial individual desde el popup

```javascript
// Al abrir el popup de un marcador, cargar sus años disponibles
const anios = await fetch(`/marcador/${id}/anual/anios`).then(r => r.json());
// [2026, 2025, 2024]

// Al seleccionar un año en el popup
const datos = await fetch(`/marcador/${id}/anual/${anioSeleccionado}`).then(r => r.json());
mostrarDatosMarcador(datos.marcador, datos.esDatoVivo);
```

### 5. Botón "Cerrar Año" (panel de administración)

```javascript
// Cerrar año masivo (todos los marcadores) — ejecutar a fin de año
async function cerrarAnioTodos(anio) {
  const res = await fetch(`/marcador/anual/${anio}/cerrar-masivo`, { method: 'POST' });
  return res.json(); // { total: 150, procesados: 148 }
}
```

---

## Notas importantes

1. **Los snapshots se crean automáticamente** la primera vez que se edita un marcador en un año nuevo. No hace falta ninguna acción manual para preservar los datos del año anterior.

2. **Todos los marcadores siempre aparecen en el mapa**, sin importar el año seleccionado. El año solo cambia la información que se muestra.

3. **Si un marcador nunca fue editado**, `esDatoVivo` siempre será `true` y `anio_dato` será el año actual — sus datos son los mismos para todos los años.

4. **La edición normal (`PUT /marcador/:id`) solo afecta los datos vivos**. Los snapshots de años cerrados no se modifican nunca.

5. **Las relaciones (integrantes, programas, etc.) también se guardan** en el snapshot como JSON. Al consultar un año pasado, las relaciones vienen como arrays planos.

6. **Recomendación para el cierre masivo**: ejecutarlo a principio del año nuevo como respaldo, antes de que se empiecen a modificar datos (aunque el cierre automático ya protege cada marcador individualmente).


---

## Endpoints

### Base URL: `/marcador`

---

### 1. Obtener años disponibles de un marcador

```
GET /marcador/:id/anual/anios
```

**Ejemplo:** `GET /marcador/5/anual/anios`

**Response:**
```json
[2026, 2025]
```

> Retorna un array de años ordenados de más reciente a más antiguo. Siempre incluye el año actual aunque no tenga snapshot cerrado.

---

### 2. Obtener datos de un marcador en un año específico

```
GET /marcador/:id/anual/:anio
```

**Ejemplo (año actual):** `GET /marcador/5/anual/2026`

**Response (datos vivos - año actual):**
```json
{
  "anio": 2026,
  "esDatoVivo": true,
  "marcador": {
    "id": 5,
    "nombre": "Juan",
    "apellido": "Pérez",
    "direccion": "Calle 123",
    "telefono": "3511234567",
    "dni": "12345678",
    "barrio": "Centro",
    "tiempo_residencia": "5 años",
    "notas": "Alguna nota",
    "latitud": -31.4167,
    "longitud": -64.1833,
    "icono": "casa",
    "fechaCreacion": "2025-03-15T10:30:00.000Z",
    "integrantes": [...],
    "programas": [...],
    "estudios": [...],
    "ocupaciones": [...],
    "viviendas": [...],
    "servicios": [...],
    "salud": [...]
  }
}
```

**Ejemplo (año cerrado):** `GET /marcador/5/anual/2025`

**Response (snapshot congelado):**
```json
{
  "anio": 2025,
  "esDatoVivo": false,
  "marcador": {
    "id": 5,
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
    "integrantes": [...],
    "programas": [...],
    "estudios": [...],
    "ocupaciones": [...],
    "viviendas": [...],
    "servicios": [...],
    "salud": [...]
  },
  "fechaCierre": "2025-12-31T23:59:00.000Z"
}
```

**Errores:**
- `404` - Marcador no encontrado o no hay datos para ese año

> **Importante:** El campo `esDatoVivo` indica si son datos actuales (editables) o un snapshot histórico (solo lectura). Usar esto en el front para habilitar/deshabilitar la edición.

---

### 3. Cerrar/Congelar un año para un marcador

```
POST /marcador/:id/anual/:anio/cerrar
```

**Ejemplo:** `POST /marcador/5/anual/2025/cerrar`

**Body:** No requiere body

**Response:**
```json
{
  "id": 1,
  "marcador_id": 5,
  "anio": 2025,
  "nombre": "Juan",
  "apellido": "Pérez",
  "direccion": "Calle 123",
  "telefono": "3511234567",
  "dni": "12345678",
  "barrio": "Centro",
  "tiempo_residencia": "5 años",
  "notas": null,
  "latitud": -31.4167,
  "longitud": -64.1833,
  "icono": "casa",
  "integrantes_snapshot": [...],
  "programas_snapshot": [...],
  "estudios_snapshot": [...],
  "ocupaciones_snapshot": [...],
  "viviendas_snapshot": [...],
  "servicios_snapshot": [...],
  "salud_snapshot": [...],
  "fechaCreacion": "2025-12-31T20:00:00.000Z",
  "fechaCierre": "2025-12-31T23:59:00.000Z"
}
```

> Si se llama más de una vez para el mismo año, **actualiza** el snapshot con los datos actuales del marcador.

---

### 4. Cerrar/Congelar un año para TODOS los marcadores (masivo)

```
POST /marcador/anual/:anio/cerrar-masivo
```

**Ejemplo:** `POST /marcador/anual/2025/cerrar-masivo`

**Body:** No requiere body

**Response:**
```json
{
  "total": 150,
  "procesados": 148
}
```

> - `total`: cantidad total de marcadores en el sistema
> - `procesados`: cantidad que se congelaron (los que ya tenían snapshot para ese año se saltean)

---

### 5. Comparar un marcador entre dos años

```
GET /marcador/:id/anual/comparar?anio1=2025&anio2=2026
```

**Ejemplo:** `GET /marcador/5/anual/comparar?anio1=2025&anio2=2026`

**Response:**
```json
{
  "marcadorId": 5,
  "anio1": 2025,
  "anio2": 2026,
  "diferencias": {
    "direccion": {
      "anio_2025": "Calle Vieja 456",
      "anio_2026": "Calle Nueva 789"
    },
    "barrio": {
      "anio_2025": "Alberdi",
      "anio_2026": "Centro"
    },
    "tiempo_residencia": {
      "anio_2025": "3 años",
      "anio_2026": "4 años"
    }
  },
  "datos_anio1": { ... },
  "datos_anio2": { ... }
}
```

> El objeto `diferencias` solo incluye los campos que cambiaron. Si está vacío, no hubo cambios entre esos años.

---

## Guía de Implementación en el Frontend

### 1. Selector de Año

Agregar un **selector/dropdown de año** en la vista del marcador:

```
┌─────────────────────────────────┐
│  Marcador: Juan Pérez           │
│  Año: [2026 ▼]                  │
│         2026 (actual)           │
│         2025                    │
│         2024                    │
└─────────────────────────────────┘
```

- Al cargar un marcador, llamar a `GET /marcador/:id/anual/anios` para llenar el dropdown.
- Cuando se selecciona un año, llamar a `GET /marcador/:id/anual/:anio`.

### 2. Modo lectura vs edición

Usar el campo `esDatoVivo` de la respuesta:

```javascript
const response = await fetch(`/marcador/${id}/anual/${anioSeleccionado}`);
const data = await response.json();

if (data.esDatoVivo) {
  // Habilitar edición (es el año actual)
  mostrarFormularioEditable(data.marcador);
} else {
  // Solo lectura (es un año cerrado)
  mostrarVistaLectura(data.marcador);
  mostrarBadge(`Datos cerrados el ${data.fechaCierre}`);
}
```

### 3. Botón "Cerrar Año"

En un panel de administración, agregar un botón para cerrar el año:

```javascript
// Cerrar año individual
async function cerrarAnioMarcador(marcadorId, anio) {
  const res = await fetch(`/marcador/${marcadorId}/anual/${anio}/cerrar`, {
    method: 'POST'
  });
  return res.json();
}

// Cerrar año masivo (todos los marcadores)
async function cerrarAnioTodos(anio) {
  const res = await fetch(`/marcador/anual/${anio}/cerrar-masivo`, {
    method: 'POST'
  });
  return res.json(); // { total: 150, procesados: 148 }
}
```

### 4. Vista de comparación entre años

```javascript
async function compararAnios(marcadorId, anio1, anio2) {
  const res = await fetch(
    `/marcador/${marcadorId}/anual/comparar?anio1=${anio1}&anio2=${anio2}`
  );
  const data = await res.json();
  
  // Mostrar diferencias resaltadas
  Object.entries(data.diferencias).forEach(([campo, valores]) => {
    console.log(`${campo}: ${valores[`anio_${anio1}`]} → ${valores[`anio_${anio2}`]}`);
  });
}
```

---

## Notas importantes

1. **Los datos del año actual siempre son "vivos"** (se leen directo del marcador). No es necesario cerrar el año actual.

2. **Cerrar un año es idempotente**: si se llama dos veces, la segunda actualiza el snapshot.

3. **La edición normal (PUT /marcador/:id) solo afecta los datos vivos** (año actual). Los snapshots de años cerrados no se modifican.

4. **Las relaciones (integrantes, programas, etc.) también se guardan** en el snapshot como JSON. Al consultar un año pasado, las relaciones vienen como arrays planos (no como entidades con IDs activos en la BD).

5. **Recomendación para el cierre masivo**: ejecutarlo una vez a fin de año (31 de diciembre) o a principio del año siguiente, antes de que se empiecen a modificar los datos para el nuevo año.

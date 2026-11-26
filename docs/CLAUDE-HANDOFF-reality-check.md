# Handoff para Claude — ¿La app “sabe” sismos y profesionales de verdad?

**Fecha:** 2026-03-25  
**Contexto:** Usuario en Lima (PE) obtuvo resultado **rojo**. Pregunta clave: *¿cómo sabe la probabilidad de un sismo estos días?* y *¿quién es Ana Quispe / el profesional que “evalúa” la casa?*

---

## 1. Veredicto corto (léelo primero)

| Afirmación que el usuario podría creer | ¿Es verdad hoy? |
| --- | --- |
| La app predice si va a temblar estos días en Lima | **No.** Está prohibido en copy y no hay modelo de predicción. |
| “Peligro muy alto (4/4)” = probabilidad de sismo pronto | **No.** Es una **zona sísmica / hazard de largo plazo** (placeholder de tabla por ciudad), no un forecast. |
| El índice de riesgo 99 es una probabilidad de colapso | **No.** Es un puntaje interno del screening (0–100), no una probabilidad calibrada. |
| Ana Quispe (u otro nombre del directorio) es un ingeniero real | **No.** Son **ficticios de muestra** (`isSample: true`). |
| Pedir revisión a Quispe envía el informe a un profesional verificado | **No de forma fiable hoy.** El lead intenta crear un share de informe; sin Supabase falla (503). No hay verificación CIP/colegio. |

**Lo que sí hace bien el rojo del usuario (con inputs URM + 3 pisos + peligro 4 + suelo ladera + flags):**  
es un **screening conservador de vulnerabilidad de la vivienda**, no un pronóstico sísmico.

---

## 2. Cómo se calcula el “peligro sísmico del área” (Lima)

### Cadena real en código (`src/lib/seismic/hazard.ts`)

1. **Grid PGA / hazard raster** (`config/hazard-grid/*.json`) — si existe y hay celda cerca.  
2. Si no → **tabla de ciudades** `config/countries/pe.json` (radio ~35 km).  
3. Si no → **default conservador = nivel 4**.

### Qué hay hoy para Lima

En `config/countries/pe.json`:

```json
"Lima": { "hazardLevel": 4, "lat": -12.046, "lng": -77.043 }
```

- `sources`: *"Peru national seismic zoning (placeholder mapping — pending engineer review)"*  
- `verified: false`, `reviewedBy: null`  
- **No** hay PGA numérico con 10% en 50 años en el resultado del usuario (eso es Epic 19.3, aún no cableado al UI de este flujo).  
- La atribución que vio el usuario viene de esa nota placeholder.

### Qué NO hace

- No consulta un feed de “sismos esperados esta semana”.  
- No usa períodos de retorno en el texto del resultado (aún).  
- Los sismos cercanos (`/api/quakes`) son **catálogo histórico USGS local + fallback live** para contexto (“hubo sismos fuertes cerca”), con copy de que **no indican inminencia**.

### Cómo debería comprobarse (recomendación a Claude)

1. Exigir que el nivel 4 de Lima cite una fuente **verificable** (norma/mapa de zonificación o modelo PGA publicado) o marcar UI como **“no verificado”**.  
2. Separar en el producto tres conceptos con copy distinto:  
   - **Hazard de sitio (largo plazo)**  
   - **Actividad reciente (histórico, no predicción)**  
   - **Vulnerabilidad de la casa (cuestionario + grietas)**  
3. Nunca mostrar “qué tan probable es un sismo estos días” — no hay base científica operativa en la app ni debe inventarse.

---

## 3. Cómo se arma el rojo del reporte del usuario

Inputs reportados por el usuario:

- Tipología: **unreinforced_masonry**  
- Pisos: **3**  
- Peligro: **4/4** (city_table Lima)  
- Suelo: **ladera**  
- Rayos X: planta baja abierta, piso agregado, tanque/techo  

Motor (`diagnose`):

1. Vulnerabilidad (tipología + pisos + modificadores + edad)  
2. Contexto (hazard × suelo)  
3. Daño por grietas (si hubo)  
4. **Red flags de combinación** — el usuario vio:  
   - `open_ground_plus_added_floors`  
   - `urm_tall_high_hazard` (URM + ≥3 pisos + hazard ≥3 → al menos amarillo/rojo según card)  
5. Nivel final = max(umbral de índice, minLevels de flags)  
6. Confianza (calidad de datos, no del sismo)

**Rojo aquí significa:** “esta configuración de casa + zona pide evaluación profesional pronto”, **no** “va a temblar”.

Bug corregido en esta sesión: modificadores **no preguntados** se rellenaban como `"unknown"` y generaban tip “responde No sé” con confianza 100%. Ahora los no visibles van como `"no"`.

---

## 4. Profesionales (“Ana Quispe”) — la pieza clave

### Qué es hoy

Archivo: `src/lib/pros/sample.ts`

```ts
{ id: "pro-lima-1", name: "Ana Quispe", city: "Lima", specialty: "structural", isSample: true }
```

- Lista hardcodeada (Lima + Cochabamba).  
- UI muestra badge **“Muestra”** / sample.  
- Copy: directorio de muestra; profesionales de muestra son **ficticios**; no se venden datos personales.  
- “Solicitar revisión” pide consentimiento y guarda un **lead local** + intenta share de informe (`/api/report/share`).  
- En el terminal del usuario el share devolvió **503** (`STORE_UNAVAILABLE`) → sin DB no hay envío real a nadie.

### Qué NO hay

- Verificación de título / CIP / colegiatura  
- Onboarding de ingenieros reales  
- SLA de respuesta  
- Matching geográfico fino (solo ciudad demo)  
- Auditoría de quién abrió el informe

### Pregunta para Claude (decisión de producto)

¿El directorio debe:

**A)** Quedarse claramente como **demo/mock** hasta post-hackathon (recomendado para honestidad), o  

**B)** Pasar a “encuentra un profesional” solo con links a colegios / directorios oficiales (CIP, etc.) sin nombres inventados, o  

**C)** Pipeline real de leads con verificación humana?

Si se deja A, el video y Devpost deben decir en una frase: *“el directorio es de muestra; el valor es el screening + el informe compartible”*.

---

## 5. Qué copy está bien / mal respecto al reporte pegado

| Texto en UI | Evaluación |
| --- | --- |
| “No predecimos terremotos…” | Correcto y necesario |
| “Índice de riesgo (no es una probabilidad)” | Correcto |
| “Peligro sísmico del área · Muy alto (4/4)” + fuente placeholder | Honesto en la fuente, **fácil de malinterpretar** como riesgo inmediato |
| “Reglas pendientes de revisión profesional” | Correcto — coeficientes aún no firmados por ingeniero |
| “Garantías del motor” (propiedades en CI) | Correcto como garantías de **lógica**, no de seguridad estructural |
| Reasons en inglés crudo (`open ground plus added floors`) | Bug de i18n de presentación — el motor sí disparó, el texto no está pulido |
| Tip “Responde No sé…” con confianza Alta 100% | Bug (corregido): modificadores ocultos contaban como unknown |

---

## 6. Preguntas concretas para que Claude valide

1. ¿Es aceptable en hackathon mostrar hazard 4/4 de Lima con `verified: false` si el disclaimer es claro, o hay que ocultar el número hasta citar norma/mapa?  
2. ¿El escenario “próximo sismo” en marketing vs “no predecimos” está bien delimitado?  
3. ¿Directorio sample con nombres peruanos inventados es riesgo reputacional / ético aunque diga “Muestra”?  
4. ¿El rojo por URM 3 pisos + hazard 4 + open ground + added floors es la severidad correcta para un screening familiar (sin foto de grieta ancha)?  
5. Prioridad post-demo: ¿PGA real (19.3), ShakeMap histórico (20.2), o profesionales verificados?

---

## 7. Archivos de referencia

- Hazard: `src/lib/seismic/hazard.ts`, `config/countries/pe.json`  
- Motor: `src/domain/scoring/diagnose.ts`  
- Quakes: `src/lib/seismic/usgs.ts`, `data/quake-history/usgs-m5-pe-bo.json`  
- Pros: `src/lib/pros/sample.ts`, `src/components/pros/pros-directory.tsx`  
- No predicción: `scripts/copy-check.ts`, `.kiro/steering/product.md`  
- Epic accuracy: `docs/epics/epic-19-seismic-accuracy.md`

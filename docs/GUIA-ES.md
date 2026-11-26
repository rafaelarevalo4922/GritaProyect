# Guía del proyecto Grieta (en español)

Los archivos del repositorio están en inglés porque las reglas de Kiroween piden todo el material en inglés y los jueces leen el repositorio. Esta guía explica cómo está armado y cómo usarlo.

## Equivalencia BMAD ↔ Kiro

| Documento BMAD | Dónde está | Qué contiene |
|---|---|---|
| Brief / visión | `.kiro/steering/product.md` | Problema, usuarios, modelo de negocio, niveles de resultado, categoría |
| PRD | `.kiro/specs/grieta/requirements.md` | 15 requisitos con criterios de aceptación (formato EARS, el que usa Kiro) |
| Arquitectura | `.kiro/specs/grieta/design.md` | Diagramas, modelo de puntaje, datos sísmicos, flujo de IA, base de datos, API, seguridad, pruebas, plan de uso de Kiro |
| Especificación de UX | `docs/ux/front-end-spec.md` | Estilo visual, cada pantalla, componentes, tono, accesibilidad |
| Épicas e historias | `docs/epics/epic-01 … epic-10` | 10 épicas, 37 historias; cada historia es un prompt |
| Plan de sprint | `.kiro/specs/grieta/tasks.md` | Lista de historias en orden con prioridad |
| Reglas | `.kiro/steering/hackathon-rules.md`, `tech.md`, `structure.md` | Reglas del hackathon y técnicas que el agente no puede romper |

## Las 10 épicas en una línea

1. **Base:** repo, base de datos segura, sistema de diseño, idiomas y filtro de palabras prohibidas.
2. **Motor de evaluación (el corazón):** puntaje por tipo de casa, factores de riesgo, zona sísmica, grietas, alertas rojas y pruebas basadas en propiedades.
3. **Ubicación y contexto sísmico:** mapa de OpenStreetMap, búsqueda de direcciones, nivel de peligro sísmico y sismos cercanos de USGS.
4. **Cuestionario de la casa:** preguntas con tarjetas ilustradas y autoguardado.
5. **Fotos de grietas e IA:** cámara guiada con moneda de referencia, limpieza de metadatos GPS, descripción por IA y confirmación del usuario.
6. **Diagnóstico y reporte:** pantalla de resultado (semáforo, razones, acciones) y reporte para compartir y bajar en PDF.
7. **Seguimiento de grietas (P1):** volver a fotografiar y ver si la grieta crece.
8. **Mapa comunitario y profesionales:** mapa anónimo de vulnerabilidad por barrio y directorio de ingenieros.
9. **Landing y demo:** página principal vendible, demo de un clic para los jueces, control de datos.
10. **Calidad y entrega:** publicación, pruebas de punta a punta, evidencia de Kiro, README, video y textos de Devpost.

## Decisiones que tomé por ti (puedes cambiarlas)

- **Países:** Perú y Bolivia; ciudades de la demo: Lima (resultado rojo) y Cochabamba (amarillo, con una grieta que crece).
- **Categoría:** Frankenstein. Encaja mejor que Costume Contest porque junta ciencia sísmica, visión por IA, un modelo de evaluación tipo ingeniería y un mapa cívico. Una app de seguridad con estética muy terrorífica perdería credibilidad, así que el toque de Halloween es ligero: el gancho "¿tu casa está embrujada por el próximo sismo?", un fantasmita en la landing y animaciones de carga.
- **Seguimiento de grietas:** entra como P1 (si hay tiempo). En el video se puede mostrar con datos de la demo.
- **Ingeniero civil:** todos los puntajes están en archivos de configuración marcados como "pendiente de revisión". Si consigues un ingeniero, solo cambia esos números y su nombre, sin tocar código.

## Cómo funciona el puntaje (resumen)

1. **Vulnerabilidad:** puntos base según el material de la casa, más puntos por pisos y por cada factor de riesgo (pisos agregados, primer piso abierto, columnas delgadas, etc.). Responder "no sé" suma puntos de forma prudente.
2. **Contexto:** se multiplica por la zona sísmica (1 a 4) y el tipo de suelo.
3. **Daño:** cada grieta confirmada tiene un nivel de daño según dónde está, su forma y su ancho.
4. **Índice de riesgo de 0 a 100** → verde, amarillo o rojo.
5. **Alertas rojas:** ciertas señales (por ejemplo, una grieta diagonal ancha en un muro portante) obligan a un nivel mínimo, sin importar el puntaje. Nunca puede salir verde si hay una alerta roja.

## Datos y licencias (importante)

- **OpenStreetMap:** gratis, con atribución obligatoria y límites de uso (la búsqueda de direcciones pasa por nuestro servidor con caché, máximo 1 búsqueda por segundo).
- **USGS:** catálogo de sismos de dominio público, solo para contexto.
- **Mapa de peligro sísmico de GEM:** licencia no comercial (CC BY-NC-SA). Sirve para el hackathon; para vender el producto hay que pedir licencia o usar la zonificación sísmica de la norma de cada país.

## Cómo trabajar con el agente

Prompt base (solo cambias el número de historia):

```
Lee AGENTS.md y sigue su flujo.
Historia a implementar: 2.4 (docs/epics/epic-02-screening-engine.md).
Implementa solo esta historia. Al terminar corre lint, typecheck y tests,
marca la casilla en .kiro/specs/grieta/tasks.md y agrega la entrada en docs/DEVLOG.md
indicando qué herramienta usaste.
```

Recomendación por las reglas: usa Cursor solo para la Épica 1 si todavía no tienes Kiro. Las épicas 2 a 6 (las que más pesan para los jueces) conviene hacerlas en Kiro, con los hooks activos.

## Plan de días sugerido (cierre: 4 dic, 6:00 pm hora de Bolivia)

| Fecha | Épicas / historias |
|---|---|
| 24–25 nov | Épica 1 completa |
| 26–27 nov | Épica 2 completa (motor + pruebas) |
| 28 nov | Épica 3 |
| 29 nov | Épica 4 (4.1, 4.2) |
| 30 nov – 1 dic | Épica 5 y 6.1 |
| 2 dic | 6.2, 6.3, 8.1, 9.1 |
| 3 dic | 9.2, 10.1, 10.3 (+ 7.x si sobra tiempo) |
| 4 dic (mañana) | 10.2 rápido, 10.4, grabar video, enviar antes de las 6:00 pm |

Si falta tiempo, recorta en este orden: 8.3, 7.3, 4.3, 8.2, 7.2, 7.1, 10.2.

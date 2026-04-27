# PRD: Locitos Marketing OS

## 1. Resumen

`Locitos Marketing OS` es una aplicación interna con UI moderna, intuitiva y chat-first para operar marketing de marca usando una capa visual sobre [`squads/marketing-opes`](/Users/albertoyantorno/locitos/squads/marketing-opes).

No es solo un generador de piezas.

Es una interfaz diaria para pedir trabajo a agentes especializados, generar campañas y piezas por canal, mantener coherencia visual/verbal y acumular memoria operativa de marca con el tiempo.

## 2. Problema

Hoy crear campañas y piezas para Locitos depende de:

- memoria humana
- improvisación
- referencias dispersas
- rehacer criterio visual y textual cada vez
- adaptar manualmente una misma promo a varios canales

Eso produce:

- inconsistencia entre piezas
- pérdida de tiempo
- decisiones visuales repetidas
- poca reutilización del conocimiento de marca
- dificultad para construir una “inteligencia” acumulativa sobre qué sí representa a Locitos y qué no

## 3. Visión del producto

Construir una UI moderna y fácil de usar donde viva el sistema de marketing de Locitos.

La app debe permitir conversar con agentes, dar instrucciones en lenguaje natural y obtener campañas, piezas y adaptaciones siempre basadas en la identidad de marca.

La app debe aprender con el tiempo.

## 4. Objetivo principal

Permitir que Locitos opere marketing de forma diaria desde una sola interfaz, con:

- chat multiagente
- Brand Brain
- memoria acumulativa de marca
- campañas
- piezas por canal
- aprobaciones y aprendizaje

## 5. Principio rector

Todos los agentes deben basarse siempre en la identidad visual y verbal de la marca.

Ningún agente debe generar respuestas “libres” ignorando:

- Brand Brain
- historial de aprobaciones
- activos existentes
- campañas previas
- reglas visuales
- tono de voz

## 6. Usuario principal

### Usuario primario

- dueña/operator de Locitos

### Perfil

- necesita pedir cosas rápido
- prefiere chat y operación visual simple
- necesita campañas y piezas listas para trabajar
- no quiere reconstruir el criterio de marca en cada pedido
- quiere que el sistema aprenda su estilo con el tiempo

## 7. Jobs To Be Done

### Job principal

“Cuando necesito lanzar una promo o campaña, quiero pedírselo al sistema por chat y recibir piezas y adaptaciones que ya respeten la marca, para no improvisar ni empezar de cero.”

### Jobs secundarios

- “Quiero que la app recuerde cómo se ve y cómo habla Locitos.”
- “Quiero corregir una vez y que el sistema aprenda.”
- “Quiero usar distintos agentes sin perder coherencia.”
- “Quiero adaptar una misma campaña a Instagram, TV y otros formatos.”

## 8. Base operativa existente

La app debe vivir sobre el squad [`marketing-opes`](/Users/albertoyantorno/locitos/squads/marketing-opes), que ya tiene:

- agentes de estrategia, ideación, producción, diseño, distribución y métricas
- tasks y workflows de contenido
- data de brand guide, platform specs y content map
- scripts de generación/publicación

La UI no reemplaza ese cerebro.

La UI es la capa de uso diario sobre ese cerebro.

## 9. Concepto de producto

La categoría correcta del producto es:

**plataforma de chat multiagente para operar marketing de marca con memoria acumulativa**

No:

- “editor gráfico”
- “generador suelto de posts”
- “pantalla para lanzar prompts”

Sí:

- chat-first
- agent-first
- brand-memory-first
- campaign-oriented
- identity-locked

## 10. Alcance de la v1

### Incluye

- app independiente en `locitos-brand-os/`
- UI moderna y usable en desktop/mobile
- chat como interfaz principal
- panel lateral o sección visible de agentes
- Brand Brain inicial de Locitos
- memoria básica de marca
- flujo de campañas
- flujo de creación de piezas por canal
- outputs estructurados
- adaptación multicanal inicial
- provider adapter desacoplado
- configuración inicial con `Grok`

### Canales iniciales de la v1

- Instagram post
- Instagram story
- TV vertical de la loja
- Impreso A4

### Casos de uso v1

1. “Quiero campaña de Día de la Madre”
2. “Necesito una pieza para la TV vertical”
3. “Adaptá esta promo a Instagram Story”
4. “Dame 3 versiones más cálidas”
5. “Usá el estilo de las últimas piezas aprobadas”

## 11. Fuera de alcance en la v1

- publicación automática end-to-end
- analytics avanzados
- aprobación multiusuario compleja
- editor gráfico tipo Canva/Figma
- entrenamiento fino del modelo
- memoria totalmente autónoma sin curación
- soporte multimarca
- calendario editorial completo

## 12. Experiencia de usuario deseada

La app debe sentirse:

- moderna
- clara
- directa
- muy fácil de usar
- más cercana a una herramienta creativa operativa que a un panel técnico

La UI no debe exigir entender archivos, prompts ni arquitectura interna.

## 13. Modelo de interacción principal

## 13.1 Chat

El chat es la entrada principal.

El usuario escribe pedidos como:

- “haceme una campaña para Día de la Madre”
- “necesito una promo de brownie + café”
- “creá una versión para la TV”
- “esto quedó muy frío, hacelo más cálido”

La app decide qué agentes intervienen.

## 13.2 Orquestación

El sistema debe:

1. leer el pedido
2. consultar Brand Brain
3. consultar memoria de marca
4. determinar qué agentes participan
5. generar resultado estructurado
6. mostrar respuesta en UI
7. permitir aprobar, corregir o rechazar
8. registrar aprendizaje

## 14. Agentes de la v1

La UI debe exponer agentes claros y comprensibles.

### Agentes iniciales

- `Brand Guardian`
  valida consistencia con la marca
- `Campaign Strategist`
  arma conceptos y familias de campaña
- `Copy Agent`
  genera texto y tono
- `Visual Direction Agent`
  define composición, jerarquía y estilo visual
- `Channel Adapter`
  adapta por canal/formato
- `Memory Curator`
  registra correcciones, aprobaciones y patrones aprendidos

## 15. Relación con marketing-opes

La implementación debe mapear esta UI al ecosistema de `marketing-opes`.

Referencias claras dentro del squad:

- `marketing-brand`
- `marketing-cmo`
- `marketing-production`
- `marketing-designer`
- `marketing-distribution`
- `marketing-metrics`
- workflows como `daily-content-pipeline`

La UI puede presentar nombres más amables para el usuario, pero por debajo debe respetar esta base operativa.

## 16. Brand Brain

El `Brand Brain` es la fuente principal de identidad.

Debe incluir:

- posicionamiento de marca
- tono de voz
- reglas visuales
- colores y activos
- frases preferidas
- frases a evitar
- productos
- promos
- campañas
- formatos por canal
- referencias aprobadas
- referencias a evitar

## 17. Memoria de marca

La app debe tener memoria real, no solo historial.

Debe distinguir entre:

- `reglas fijas de marca`
- `preferencias aprendidas`
- `campañas temporales`
- `piezas aprobadas`
- `piezas rechazadas`
- `inferencias pendientes de confirmar`

## 17.1 Regla crítica

La memoria no debe aprender automáticamente cualquier cosa.

Debe haber mecanismos de curación para no contaminar el estilo de marca con ruido.

## 18. Flujos principales

## 18.1 Crear campaña

1. usuario pide campaña en chat
2. system identifica objetivo, promo, ocasión y canales
3. agentes relevantes colaboran
4. se genera una campaña base
5. usuario revisa
6. campaña se guarda como referencia

## 18.2 Crear pieza puntual

1. usuario pide pieza puntual
2. system consulta Brand Brain + memoria
3. Channel Adapter aplica template/canal
4. se devuelve:
   - título
   - copy principal
   - copy secundario
   - CTA
   - dirección visual
   - notas de exportación
   - variantes

## 18.3 Aprendizaje

1. usuario aprueba/corrige/rechaza
2. Memory Curator clasifica feedback
3. system actualiza memoria sin alterar reglas fijas

## 19. Pantallas de la v1

### 19.1 Home / Dashboard

Debe mostrar:

- estado general
- campañas recientes
- piezas recientes
- accesos rápidos
- agentes disponibles
- memoria activa destacada

### 19.2 Chat

Pantalla principal.

Debe mostrar:

- conversación
- agentes involucrados
- contexto de marca aplicado
- outputs generados
- acciones de aprobar/corregir/rechazar

### 19.3 Brand Brain

Debe mostrar y permitir revisar:

- identidad visual
- tono
- productos
- campañas
- activos
- referencias

### 19.4 Campaigns

Debe listar:

- borradores
- activas
- aprobadas
- campañas reutilizables

### 19.5 Pieces Library

Debe listar:

- piezas generadas
- canal
- estado
- campaña asociada
- referencias favoritas

### 19.6 Memory

Debe mostrar:

- aprendizajes confirmados
- piezas que alimentaron memoria
- reglas sugeridas
- feedback reciente

## 20. Requisitos funcionales

### RF-01

El sistema debe permitir pedir trabajo vía chat.

### RF-02

El sistema debe enrutar internamente el pedido a uno o más agentes.

### RF-03

El sistema debe basar toda respuesta en Brand Brain + memoria.

### RF-04

El sistema debe soportar campañas y piezas puntuales.

### RF-05

El sistema debe adaptar contenido a canales soportados.

### RF-06

El sistema debe registrar feedback del usuario.

### RF-07

El sistema debe convertir feedback en memoria curada.

### RF-08

El sistema debe abstraer el provider LLM detrás de una interfaz única.

### RF-09

El sistema debe poder iniciar con `Grok` como provider principal.

### RF-10

El sistema debe seguir funcionando en modo básico si faltan credenciales del provider.

## 21. Requisitos no funcionales

### RNF-01

La UI debe ser moderna e intuitiva.

### RNF-02

La app debe ser usable en desktop y mobile.

### RNF-03

La arquitectura no debe acoplar negocio ni memoria a un provider específico.

### RNF-04

Los outputs deben poder consumirse como JSON estructurado.

### RNF-05

La app debe ejecutarse localmente en su primera versión.

### RNF-06

La memoria debe ser auditable y distinguible de las reglas fijas.

## 22. Arquitectura funcional

Capas mínimas:

- `UI Layer`
  chat, dashboard, librería, pantallas
- `Agent Orchestrator`
  decide qué agentes participan
- `Brand Brain`
  conocimiento estable de la marca
- `Memory Layer`
  aprendizajes y feedback
- `Template / Channel Layer`
  formatos y restricciones por canal
- `Provider Adapter`
  `grok`, futuro `openai`, futuro `gemini`

## 23. Decisión de LLM

### Decisión

La v1 empieza con `Grok`.

### Justificación

- permite empezar rápido
- deja avanzar producto y UX
- no bloquea la arquitectura futura

### Regla técnica

No construir “la app de Grok”.

Construir:

- provider adapter
- prompts versionados
- outputs estructurados
- config por env vars

## 24. Configuración inicial esperada

```bash
LLM_PROVIDER=grok
GROK_API_KEY=
GROK_MODEL=grok-2-latest
```

## 25. Riesgos

### Riesgo 1

Que el chat se vuelva una caja negra poco controlable.

Mitigación:

- mostrar agentes activos
- mostrar contexto aplicado
- usar salidas estructuradas

### Riesgo 2

Que la memoria aprenda ruido y contradicciones.

Mitigación:

- separar reglas fijas de preferencias aprendidas
- introducir curación explícita

### Riesgo 3

Que la app derive a un editor visual complejo demasiado pronto.

Mitigación:

- foco en operación, campañas y outputs estructurados

### Riesgo 4

Que la UI no represente bien `marketing-opes` y termine duplicando lógica.

Mitigación:

- tratar `marketing-opes` como base operativa real
- mapear agentes/workflows existentes

## 26. Criterios de éxito de la v1

- el usuario puede pedir campañas y piezas desde chat sin aprender prompts
- las respuestas mantienen coherencia con la marca
- el sistema muestra qué agentes participaron
- el sistema aprende de aprobaciones y correcciones
- la app se siente fácil de usar todos los días
- la arquitectura permite cambiar provider sin reescribir el producto

## 27. Roadmap propuesto

### Fase 1

- chat principal
- Brand Brain inicial
- agents panel
- outputs estructurados
- provider adapter con Grok

### Fase 2

- memory layer persistente
- campaigns
- pieces library
- approvals

### Fase 3

- generación visual avanzada
- publicación
- métricas
- multi-provider real

## 28. Instrucciones para desarrollo

Claude debería usar este PRD para:

- priorizar chat-first
- respetar brand-memory-first
- no inventar features fuera de alcance
- usar `marketing-opes` como base operativa
- mantener la app simple para el usuario final

## 29. Referencias del workspace

- PRD: [locitos-brand-os-prd.md](/Users/albertoyantorno/locitos/docs/prd/locitos-brand-os-prd.md)
- story base: [3.2.locitos-brand-os-v1.story.md](/Users/albertoyantorno/locitos/docs/stories/3.2.locitos-brand-os-v1.story.md)
- squad operativo: [marketing-opes](/Users/albertoyantorno/locitos/squads/marketing-opes)
- configuración del squad: [config.yaml](/Users/albertoyantorno/locitos/squads/marketing-opes/config.yaml:1)
- activos de marca: [locitos-identidad](/Users/albertoyantorno/locitos/locitos-identidad)

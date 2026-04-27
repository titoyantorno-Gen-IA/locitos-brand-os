# Claude Handoff: Locitos Marketing OS

Usá este proyecto como base:

- PRD: [docs/prd/locitos-brand-os-prd.md](/Users/albertoyantorno/locitos/docs/prd/locitos-brand-os-prd.md)
- Story activa: [docs/stories/3.2.locitos-brand-os-v1.story.md](/Users/albertoyantorno/locitos/docs/stories/3.2.locitos-brand-os-v1.story.md)
- App actual: [locitos-brand-os](/Users/albertoyantorno/locitos/locitos-brand-os)
- Squad base: [squads/marketing-opes](/Users/albertoyantorno/locitos/squads/marketing-opes)

## Qué es el producto

No es solo un generador de piezas.

Es una UI moderna, intuitiva y chat-first para operar `marketing-opes` en el contexto de Locitos, con memoria de marca y agentes especializados.

## Qué hay que hacer ahora

1. Convertir la UI actual en una interfaz principal de chat
2. Mostrar agentes relevantes de forma clara en la UI
3. Mantener toda respuesta bloqueada por:
   - Brand Brain
   - memoria de marca
   - identidad visual/verbal
4. Preparar la arquitectura para que la memoria aprenda de aprobaciones y correcciones
5. Mantener `grok` como provider inicial, desacoplado del resto

## Reglas no negociables

- No acoplar la lógica del producto al provider
- No generar respuestas “libres” fuera de la marca
- No mezclar memoria aprendida con reglas fijas
- No convertir la v1 en editor visual complejo
- Tratar `marketing-opes` como base operativa, no como inspiración vaga

## Prioridad de implementación

1. chat shell
2. panel de agentes
3. memoria básica
4. dashboard/home alineado al nuevo modelo
5. refactor de la generación actual para pasar por la orquestación de chat

## Resultado esperado de esta fase

Una v1 donde yo pueda entrar, escribir algo como:

`Quiero una campaña para Día de la Madre con foco en brownie + café y versión para TV vertical e Instagram story`

y la app:

- muestre qué agentes trabajan
- use el contexto de marca
- devuelva salida estructurada coherente
- deje claro que está aprendiendo del feedback

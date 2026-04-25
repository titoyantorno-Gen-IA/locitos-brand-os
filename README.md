# Locitos Brand OS

App interna para operar campañas visuales de Locitos día a día.

## V1 actual

- Brand Brain local con productos, campañas, voz y activos base
- Flujo `Crear pieza` para Instagram, TV vertical y print A4
- Templates bloqueados por canal
- API interna con provider adapter desacoplado
- Configuración inicial pensada para `grok`

## Objetivo

Generar piezas consistentes sin arrancar de cero:

- publicaciones de Instagram
- stories
- TV vertical de la loja
- carteles simples
- campañas estacionales como Día de la Madre o Pascua

## Provider

La app arranca con `LLM_PROVIDER=grok` como configuración por defecto.
Si no hay credenciales aún, la generación usa fallback local determinístico para no bloquear la v1.

## Variables

```bash
LLM_PROVIDER=grok
GROK_API_KEY=
GROK_MODEL=grok-2-latest
```

## Comandos

```bash
npm install
npm run dev
npm run lint
npm run typecheck
```

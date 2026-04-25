import type { BrandBrain } from '@/types'

export const brandBrain: BrandBrain = {
  name: 'Locitos',
  positioning: {
    tagline: 'dulce, cálido y reconocible en cualquier canal',
    summary:
      'Marca visual de pastelería/snack con activos ya existentes para cajas, Pascua, iFood, adhesivos y TV de tienda.',
  },
  llm: {
    provider: 'grok',
    fallbackMode: 'local-deterministic',
  },
  voice: {
    summary:
      'Habla cercana, antojadiza y comercial. Debe sonar cálida, simple y apetitosa, evitando lenguaje corporativo frío.',
    doSay: ['recién hecho', 'para compartir', 'promo del día', 'hecho para regalar'],
    avoid: ['copy genérico', 'jerga demasiado técnica', 'promesas grandilocuentes'],
  },
  channels: [
    'instagram_post',
    'instagram_story',
    'tv_vertical',
    'print_a4',
  ],
  products: [
    { name: 'Brownie', category: 'dulce' },
    { name: 'Cookies', category: 'snack' },
    { name: 'Caja regalo', category: 'campaña' },
    { name: 'Café', category: 'bebida' },
  ],
  campaigns: ['Pascua', 'Día de la Madre', 'Invierno', 'Fin de semana', 'Combo merienda'],
  assets: [
    { label: 'Logo principal', file: 'locitos-identidad/locitos-logo.png' },
    { label: 'Logo PDF', file: 'locitos-identidad/Logo Locitos.pdf' },
    { label: 'Pieza Pascua 2026', file: 'locitos-identidad/LOCITOS-Pascoa-2026.html' },
    { label: 'Folder iFood', file: 'locitos-identidad/Folder Ifood - Locitos.pdf' },
    { label: 'Caja Locitos', file: 'locitos-identidad/Locitos - Caixa.pdf' },
    { label: 'Fondo/ambientación', file: 'locitos-identidad/locitosfondo.png' },
  ],
}

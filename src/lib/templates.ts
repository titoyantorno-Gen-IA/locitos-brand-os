import type { Channel, TemplateDefinition } from '@/types'

export const templatesByChannel: Record<Channel, TemplateDefinition[]> = {
  instagram_post: [
    {
      id: 'ig-post-promo',
      name: 'Promo del día',
      description: 'Post cuadrado para promo o producto destacado.',
      dimensions: '1080x1080',
      audienceFit: 'feed de Instagram',
      cta: 'Pídelo hoy o pasa por la tienda.',
      visualDirection: 'Foto protagonista del producto, titular corto y acento visual de oferta.',
      variants: ['versión más promo', 'versión más cálida', 'versión más producto'],
    },
  ],
  instagram_story: [
    {
      id: 'ig-story-campaign',
      name: 'Story rápida',
      description: 'Formato ágil para fecha especial, combo o urgencia.',
      dimensions: '1080x1920',
      audienceFit: 'consumo móvil rápido',
      cta: 'Responde o ven hoy.',
      visualDirection: 'Lectura vertical inmediata, copy corto arriba y CTA fuerte al final.',
      variants: ['con sticker promo', 'con precio visible', 'con foco emocional'],
    },
  ],
  tv_vertical: [
    {
      id: 'tv-vertical-store',
      name: 'Pantalla de loja',
      description: 'Pieza vertical para TV interna con promo y lectura a distancia.',
      dimensions: '1080x1920',
      audienceFit: 'cliente en tienda física',
      cta: 'Pídelo en caja.',
      visualDirection: 'Jerarquía grande, contraste alto y producto dominante para lectura a varios metros.',
      variants: ['mensaje Día de la Madre', 'combo merienda', 'nuevo sabor'],
    },
  ],
  print_a4: [
    {
      id: 'print-a4-counter',
      name: 'Cartel de mostrador',
      description: 'Cartel simple para promo del día o campaña estacional.',
      dimensions: 'A4 vertical',
      audienceFit: 'mostrador e interior de tienda',
      cta: 'Consulta disponibilidad en caja.',
      visualDirection: 'Titular claro, precio o promo central y marca bien visible.',
      variants: ['solo texto', 'texto + producto', 'campaña estacional'],
    },
  ],
}

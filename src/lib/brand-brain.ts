import type { BrandBrain } from '@/types'

/**
 * Brand Brain — Locitos
 *
 * Fonte de verdade da identidade da marca.
 * Estrutura de agentes inspirada em squads/marketing-opes (marketing-brand,
 * marketing-cmo, marketing-production, marketing-designer).
 * Regras visuais/verbais são específicas de Locitos — não OPES.
 *
 * REGRA: Este arquivo é imutável em runtime.
 * Memória aprendida vive em brand-memory.ts + persistence.ts.
 */
export const brandBrain: BrandBrain = {
  name: 'Locitos',

  positioning: {
    tagline: 'dulce, cálido y reconocible en cualquier canal',
    summary:
      'Pastelería artesanal argentina con foco en brownies, cookies y combos regalo. ' +
      'Presencia en local físico, iFood y canales visuales (TV, Instagram, impreso). ' +
      'Identidad cálida y apetitosa — siempre cercana, nunca corporativa.',
  },

  llm: {
    provider: 'grok',
    fallbackMode: 'local-deterministic',
  },

  // ─── Identidad visual ────────────────────────────────────────────────────
  // Paleta Locitos: cálida, chocolateada, artesanal.
  // NUNCA usar la paleta tech/dark de OPES (esa es para José Amorim).
  visualIdentity: {
    palette: {
      primary: '#281c16',      // chocolate oscuro — fondo y textos principales
      accent: '#ef7d21',       // naranja Locitos — CTAs, highlights
      cream: '#fdf6ec',        // crema — fondos claros, backgrounds
      caramel: '#c8882b',      // caramelo — detalles y bordes
      warmWhite: '#fffaf4',    // blanco cálido — fondo base
    },
    typography: {
      headline: 'bold, directo, máx 8 palabras',
      body: 'cercano, simple, sin tecnicismos',
      cta: 'accionable, cálido, apetitoso',
    },
    mood: 'artesanal, cálido, apetitoso — como una vidriera de pastelería bien cuidada',
    never: [
      'fondos negros / dark mode (eso es OPES, no Locitos)',
      'tipografías tech o monospace',
      'estética minimalista fría',
      'stock photos genéricas',
      'jerga corporativa',
    ],
  },

  // ─── Voz de marca ────────────────────────────────────────────────────────
  voice: {
    summary:
      'Habla cercana, antojadiza y comercial. Cálida, simple y apetitosa. ' +
      'Como el olor a recién horneado — invita, no vende a presión.',
    doSay: [
      'recién hecho',
      'para compartir',
      'promo del día',
      'hecho para regalar',
      'dulce como debe ser',
      'directo de la pastelería',
      'combo especial',
      'edición limitada',
    ],
    avoid: [
      'copy genérico sin identidad',
      'promesas grandilocuentes',
      'jerga demasiado técnica',
      'urgencia artificial ("¡últimas unidades!")',
      'lenguaje de infoproducto ("descubrí el método")',
      'comparaciones con otras marcas',
    ],
  },

  // ─── Canales v1 ──────────────────────────────────────────────────────────
  channels: [
    'instagram_post',
    'instagram_story',
    'tv_vertical',
    'print_a4',
  ],

  // ─── Specs de canal (inspirados en marketing-opes/data/platform-specs.yaml) ──
  // Adaptados para los canales reales de Locitos (no OPES/José).
  channelSpecs: {
    instagram_post: {
      dimensions: '1080×1350px (4:5) — preferido / 1080×1080px (1:1)',
      maxCopy: '2200 chars, óptimo 150-300 chars en cuerpo visible',
      visualPriority: 'alta — imagen es protagonista',
      copyRules: [
        'Hook visual en primera línea',
        'Párrafos cortos (1-2 líneas)',
        '1-3 emojis estratégicos',
        'CTA al final',
      ],
      ctaOptions: [
        'Pedí en el local 🍫',
        'Mandanos mensaje 🤎',
        'Disponible hoy →',
        'Pedir por iFood 🛵',
      ],
    },
    instagram_story: {
      dimensions: '1080×1920px (9:16)',
      maxCopy: 'máx 80 chars visibles — texto corto y grande',
      visualPriority: 'muy alta — ocupa pantalla completa',
      copyRules: [
        'Texto grande y legible',
        'Máx 1 idea por story',
        'Sticker/CTA en zona inferior',
      ],
      ctaOptions: [
        'Swipe up para pedir',
        'Mandanos mensaje',
        'Ver menú →',
      ],
    },
    tv_vertical: {
      dimensions: '1080×1920px (9:16) o resolución del display local',
      maxCopy: 'máx 6 palabras — lectura a distancia de 2-3 metros',
      visualPriority: 'muy alta — impacto en local físico',
      copyRules: [
        'Texto masivo — mínimo 80px equivalente',
        'Foto de producto como protagonista',
        'CTA simple y directo',
      ],
      ctaOptions: [
        'Preguntá en caja',
        'Disponible hoy',
        'Pedí ahora',
      ],
    },
    print_a4: {
      dimensions: '210×297mm — 300dpi para impresión',
      maxCopy: 'óptimo 50-120 chars — espacio para respirar',
      visualPriority: 'media — balance texto/imagen',
      copyRules: [
        'Jerarquía clara: título → producto → precio → CTA',
        'Espacio negativo generoso',
        'Logo Locitos visible',
      ],
      ctaOptions: [
        'Disponible en mostrador',
        'Consultá precio',
        'Pedí al local',
      ],
    },
  },

  // ─── Productos ──────────────────────────────────────────────────────────
  products: [
    { name: 'Brownie', category: 'dulce', description: 'clásico de Locitos, húmedo y chocolateado' },
    { name: 'Cookies', category: 'snack', description: 'variedad del día — choco chips, doble crema, etc.' },
    { name: 'Macaron', category: 'delicatessen', description: 'colores según temporada' },
    { name: 'Caja regalo', category: 'combo', description: 'combinación personalizable de dulces' },
    { name: 'Café', category: 'bebida', description: 'espresso, latte — combo con dulce' },
    { name: 'Combo merienda', category: 'combo', description: 'dulce + bebida, precio especial' },
    { name: 'Alfajor', category: 'dulce', description: 'artesanal, relleno de dulce de leche' },
    { name: 'Torta por encargo', category: 'especial', description: 'pedido con anticipación' },
  ],

  // ─── Campañas / fechas ──────────────────────────────────────────────────
  campaigns: [
    'Pascua',
    'Día de la Madre',
    'Día del Padre',
    'Invierno',
    'San Valentín',
    'Navidad',
    'Fin de semana',
    'Combo merienda',
    'Lanzamiento del día',
    'Temporada cookies',
  ],

  // ─── Tono por tipo de campaña ───────────────────────────────────────────
  toneGuide: {
    festivo: 'cálido, celebratorio, emotivo — ideal para fechas especiales',
    promocional: 'directo, claro, apetitoso — sin urgencia artificial',
    calido: 'cercano, artesanal, invitador — tono cotidiano de Locitos',
    urgente: 'claro y accionable — solo para promos de tiempo real',
    delicado: 'suave, elegante — para regalos y ocasiones especiales',
  },

  // ─── Assets de marca ─────────────────────────────────────────────────────
  assets: [
    { label: 'Logo principal', file: 'locitos-identidad/locitos-logo.png' },
    { label: 'Logo PNG amarillo', file: 'locitos-identidad/locitosamarillo.jpg' },
    { label: 'Logotipo oficial', file: 'locitos-identidad/Logo Locitos.pdf' },
    { label: 'Pieza Pascua 2026', file: 'locitos-identidad/LOCITOS-Pascoa-2026.html' },
    { label: 'Folder iFood', file: 'locitos-identidad/Folder Ifood - Locitos.pdf' },
    { label: 'Caja Locitos', file: 'locitos-identidad/Locitos - Caixa.pdf' },
    { label: 'Fondo/ambientación', file: 'locitos-identidad/locitosfondo.png' },
    { label: 'Cookie vertical TV', file: 'locitos-identidad/locitos_cookie_vertical_1350x2400.jpg' },
    { label: 'Cookie design IG', file: 'locitos-identidad/locitos_cookie_design_1350x2400.jpg' },
    { label: 'Ícono marca (marrón)', file: 'locitos-identidad/locitos-icon-m.png' },
    { label: 'Ícono marca (amarillo)', file: 'locitos-identidad/locitos-icon-y.png' },
  ],
}

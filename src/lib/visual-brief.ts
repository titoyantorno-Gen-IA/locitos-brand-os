/**
 * visual-brief.ts
 *
 * Gera um brief visual em HTML para uma peça gerada por canal.
 * O HTML é auto-contido (inline CSS), com as cores e specs de Locitos,
 * pronto para abrir no browser e capturar screenshot ou imprimir.
 *
 * Não é um editor visual — é um brief de produção.
 */

import type { GeneratedPiece } from '@/types'

const PALETTE = {
  chocolate: '#281c16',
  accent: '#ef7d21',
  cream: '#fdf6ec',
  caramel: '#c8882b',
  warmWhite: '#fffaf4',
}

const CHANNEL_SPECS: Record<
  GeneratedPiece['channel'],
  { label: string; dims: string; ratio: string; previewW: number; previewH: number }
> = {
  instagram_post:  { label: 'Instagram Post',   dims: '1080×1350px',   ratio: '4:5',  previewW: 270, previewH: 338 },
  instagram_story: { label: 'Instagram Story',  dims: '1080×1920px',   ratio: '9:16', previewW: 216, previewH: 384 },
  tv_vertical:     { label: 'TV Vertical',       dims: '1080×1920px',   ratio: '9:16', previewW: 216, previewH: 384 },
  print_a4:        { label: 'Impreso A4',        dims: '210×297mm 300dpi', ratio: 'A4', previewW: 270, previewH: 382 },
}

export function generateVisualBrief(piece: GeneratedPiece): string {
  const spec = CHANNEL_SPECS[piece.channel]
  const now = new Date().toLocaleDateString('es-AR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
  })

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Locitos Brief — ${spec.label} — ${now}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    background: ${PALETTE.warmWhite};
    color: ${PALETTE.chocolate};
    padding: 32px 24px;
    max-width: 900px;
    margin: 0 auto;
  }
  .brand-header {
    display: flex;
    align-items: center;
    gap: 12px;
    border-bottom: 2px solid ${PALETTE.accent};
    padding-bottom: 12px;
    margin-bottom: 28px;
  }
  .brand-dot {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: ${PALETTE.accent};
  }
  .brand-name {
    font-size: 22px;
    font-weight: 700;
    letter-spacing: -0.5px;
    color: ${PALETTE.chocolate};
  }
  .brand-sub {
    font-size: 13px;
    color: ${PALETTE.caramel};
    margin-left: auto;
  }
  .layout {
    display: grid;
    grid-template-columns: ${spec.previewW}px 1fr;
    gap: 28px;
    align-items: start;
  }
  .preview {
    width: ${spec.previewW}px;
    height: ${spec.previewH}px;
    background: ${PALETTE.chocolate};
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 20px 16px;
    color: ${PALETTE.cream};
    position: relative;
    overflow: hidden;
  }
  .preview::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0; bottom: 0;
    background: linear-gradient(180deg, transparent 40%, rgba(40,28,22,0.85) 100%);
  }
  .preview-content { position: relative; z-index: 1; }
  .preview-top { align-self: flex-start; }
  .preview-channel-pill {
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 1px;
    text-transform: uppercase;
    background: ${PALETTE.accent};
    color: white;
    padding: 3px 8px;
    border-radius: 4px;
    display: inline-block;
  }
  .preview-bottom { position: relative; z-index: 1; }
  .preview-title {
    font-size: ${spec.previewW < 240 ? '14px' : '16px'};
    font-weight: 700;
    line-height: 1.2;
    margin-bottom: 6px;
    color: ${PALETTE.cream};
  }
  .preview-copy {
    font-size: 11px;
    line-height: 1.5;
    color: rgba(253,246,236,0.85);
    margin-bottom: 10px;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .preview-cta {
    display: inline-block;
    background: ${PALETTE.accent};
    color: white;
    font-size: 11px;
    font-weight: 700;
    padding: 5px 12px;
    border-radius: 4px;
  }
  .info-section { }
  .info-row {
    margin-bottom: 20px;
  }
  .info-label {
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.8px;
    text-transform: uppercase;
    color: ${PALETTE.caramel};
    margin-bottom: 4px;
  }
  .info-value {
    font-size: 15px;
    line-height: 1.5;
    color: ${PALETTE.chocolate};
  }
  .info-value.title {
    font-size: 20px;
    font-weight: 700;
  }
  .copy-block {
    background: ${PALETTE.cream};
    border-left: 3px solid ${PALETTE.accent};
    padding: 10px 14px;
    border-radius: 0 6px 6px 0;
    font-size: 14px;
    line-height: 1.6;
    color: ${PALETTE.chocolate};
  }
  .variants-row {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 4px;
  }
  .variant-chip {
    font-size: 12px;
    background: ${PALETTE.chocolate};
    color: ${PALETTE.cream};
    padding: 3px 10px;
    border-radius: 100px;
  }
  .specs-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    font-size: 12px;
  }
  .spec-item {
    background: ${PALETTE.cream};
    padding: 6px 10px;
    border-radius: 6px;
  }
  .spec-key { color: ${PALETTE.caramel}; font-size: 10px; font-weight: 700; text-transform: uppercase; }
  .footer {
    margin-top: 32px;
    padding-top: 12px;
    border-top: 1px solid rgba(40,28,22,0.1);
    font-size: 11px;
    color: ${PALETTE.caramel};
    display: flex;
    justify-content: space-between;
  }
  @media print {
    body { padding: 16px; }
    .layout { grid-template-columns: 200px 1fr; }
  }
</style>
</head>
<body>

<div class="brand-header">
  <div class="brand-dot"></div>
  <span class="brand-name">Locitos</span>
  <span class="brand-sub">Brief de producción · ${spec.label} · ${now}</span>
</div>

<div class="layout">
  <div class="preview">
    <div class="preview-top">
      <span class="preview-channel-pill">${spec.label}</span>
    </div>
    <div class="preview-bottom">
      <div class="preview-title">${escHtml(piece.title)}</div>
      <div class="preview-copy">${escHtml(piece.primaryCopy)}</div>
      <span class="preview-cta">${escHtml(piece.cta)}</span>
    </div>
  </div>

  <div class="info-section">
    <div class="info-row">
      <div class="info-label">Título</div>
      <div class="info-value title">${escHtml(piece.title)}</div>
    </div>

    <div class="info-row">
      <div class="info-label">Copy principal</div>
      <div class="copy-block">${escHtml(piece.primaryCopy)}</div>
    </div>

    ${piece.secondaryCopy ? `
    <div class="info-row">
      <div class="info-label">Copy secundario</div>
      <div class="copy-block">${escHtml(piece.secondaryCopy)}</div>
    </div>` : ''}

    <div class="info-row">
      <div class="info-label">CTA</div>
      <div class="info-value">${escHtml(piece.cta)}</div>
    </div>

    <div class="info-row">
      <div class="info-label">Dirección visual</div>
      <div class="info-value">${escHtml(piece.visualDirection)}</div>
    </div>

    ${piece.variants.length > 0 ? `
    <div class="info-row">
      <div class="info-label">Variantes</div>
      <div class="variants-row">
        ${piece.variants.map((v) => `<span class="variant-chip">${escHtml(v)}</span>`).join('')}
      </div>
    </div>` : ''}

    <div class="info-row">
      <div class="info-label">Especificaciones técnicas</div>
      <div class="specs-grid">
        <div class="spec-item"><div class="spec-key">Dimensiones</div>${spec.dims}</div>
        <div class="spec-item"><div class="spec-key">Proporción</div>${spec.ratio}</div>
        <div class="spec-item"><div class="spec-key">Canal</div>${spec.label}</div>
        <div class="spec-item"><div class="spec-key">Generado por</div>${escHtml(piece.provider)}</div>
      </div>
    </div>

    ${piece.exportNotes ? `
    <div class="info-row">
      <div class="info-label">Notas de exportación</div>
      <div class="info-value">${escHtml(piece.exportNotes)}</div>
    </div>` : ''}
  </div>
</div>

<div class="footer">
  <span>Locitos Brand OS</span>
  <span>${spec.dims} · ${piece.provider}</span>
</div>

</body>
</html>`
}

function escHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/\n/g, '<br>')
}

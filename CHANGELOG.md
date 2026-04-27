# Changelog — Locitos Brand OS

## v2.0 — Squad integration, visual briefs, auth, approval workflow

**Status:** Completo

### O que mudou

**Squad marketing-opes (Stories 4.2)**
- `src/lib/squad-loader.ts`: lê `squads/marketing-opes/data/platform-specs.yaml` e `brand-guide.yaml` em runtime com cache de módulo e fallback seguro
- Constraints de plataforma Instagram (chars, hashtags, dimensões) + anti-padrões de design injetados no contexto do LLM com prefixos `[squad:platform]` / `[squad:design]`
- 5 novos testes em `__tests__/squad-loader.test.ts`

**Visual Brief export (Story 4.3)**
- `src/lib/visual-brief.ts`: geração de HTML auto-contido com preview proporcional por canal, specs técnicas, identidade Locitos
- OutputCard: botão "↓ Brief HTML" sempre visível

**Approval workflow (Story 4.4)**
- `DraftStatus` extendido para `'draft' | 'approved' | 'rejected'`
- OutputCard: botões Aprobar/Rechazar por peça, badges de status, classes CSS de estado
- `chat-shell.tsx`: passa `draftStatus` e callbacks; chama `PATCH /api/drafts/[id]` ao aprovar/rejeitar
- `drafts-panel.tsx`: badge para status `rejected`

**Auth interna (Story 4.5)**
- `src/middleware.ts`: protege todas as rotas com cookie `brand-os-session`
- `src/app/login/page.tsx`: página de login com senha
- `src/app/api/auth/route.ts`: POST (login) + DELETE (logout)
- `.env.example`: variável `BRAND_OS_PASSWORD`

**UI hardening (Story 4.6)**
- `src/components/error-boundary.tsx`: Error Boundary React com UI de recovery
- `app/page.tsx`: ChatShell envolvido em ErrorBoundary
- Version bump: `0.1.0` → `2.0.0` em `package.json` e UI header

### Validações

- `npm test` — 40/40 ✓
- `npm run lint` — 0 erros ✓
- `npm run typecheck` — OK ✓

---

## v1.2 — Grok real + testes + Brand Brain enriquecido

**Status:** Completo

### O que mudou

**Provider adapter — Grok real**
- `src/lib/providers/index.ts` reescrito com chamada real à API xAI (`https://api.x.ai/v1/chat/completions`) via `fetch` nativo
- Sem novas dependências — zero npm packages adicionais
- Prompt de sistema encapsula Brand Brain completo + memória aprendida
- Fallback automático em 3 cenários: sem API key, HTTP error, JSON inválido ou timeout (25s)
- `response_format: { type: 'json_object' }` garante saída estruturada
- Provider name no output: `'grok'` (real) ou `'mock-no-key'` / `'mock'` (fallback)

**Brand Brain enriquecido**
- `src/lib/brand-brain.ts`: identidade visual completa (paleta, tipografia, never-list visual)
- Voz ampliada: doSay/avoid expandidos, toneGuide por situação (festivo, promocional, cálido, urgente, delicado)
- Produtos: Brownie, Muffin, Cookie, Macaron, Alfajor, Combo merienda, Torta por encargo
- `channelSpecs` por canal: dimensões, regras de copy, limites, CTAs sugeridos
- Tipos: `ChannelSpec` adicionado, `BrandBrain` com campos opcionais de identidade visual

**Contexto de memória no provider**
- `src/lib/chat-orchestrator.ts`: passa `memorySummary: memoryUsed` ao provider
- `src/lib/providers/types.ts`: `GenerationContext` inclui `memorySummary?: string[]`
- Grok recebe regras fixas + memória aprendida no prompt de sistema

**Testes (suite completa)**
- `vitest` + `@vitest/coverage-v8` adicionados como devDependencies
- `vitest.config.ts` criado com alias `@/*` → `./src/*`
- 31 testes em 3 arquivos: `orchestrator.test.ts`, `persistence.test.ts`, `brand-memory.test.ts`
- Fix vitest 4.x: `vi.resetAllMocks()` em vez de `vi.clearAllMocks()` nos `beforeEach`
- `tsconfig.json`: `src/__tests__` excluído do typecheck (evita erros de tipos vitest no build Next.js)

**Limpeza de legacy**
- Removido: `src/components/brand-os-app.tsx` (UI form-based, substituída por ChatShell)
- Removido: `src/app/api/generate-piece/route.ts` (endpoint legado fora do fluxo chat)
- Removido: `src/lib/generation.ts` (usado apenas pelo endpoint removido)

**Documentação**
- `README.md` atualizado: versão, arquitetura real, testes, quirk do vitest 4.x, squad base
- `.env.example` criado com todas as variáveis suportadas
- `CHANGELOG.md` criado

### Arquivos tocados

| Arquivo | Ação |
|---------|------|
| `src/lib/brand-brain.ts` | Reescrito |
| `src/lib/providers/index.ts` | Reescrito |
| `src/lib/providers/types.ts` | Modificado |
| `src/lib/chat-orchestrator.ts` | Modificado (1 linha) |
| `src/types/index.ts` | Modificado (ChannelSpec, opcionais) |
| `src/components/brand-os-app.tsx` | **Removido** |
| `src/app/api/generate-piece/route.ts` | **Removido** |
| `src/lib/generation.ts` | **Removido** |
| `src/__tests__/orchestrator.test.ts` | Criado |
| `src/__tests__/persistence.test.ts` | Criado |
| `src/__tests__/brand-memory.test.ts` | Criado |
| `vitest.config.ts` | Criado |
| `tsconfig.json` | Modificado (exclude __tests__) |
| `package.json` | Modificado (vitest, scripts test/test:watch) |
| `README.md` | Reescrito |
| `.env.example` | Criado |
| `CHANGELOG.md` | Criado |

### Validações finais

- `npm test` — 31/31 ✓
- `npm run lint` — 0 erros, 0 warnings ✓
- `npm run typecheck` — OK ✓
- `npx next build --webpack` — build limpo, 4 rotas dinâmicas ✓

---

## v1.1 — Chat-first UI + memória persistida + drafts

**Status:** Completo

### O que foi entregue

- Interface ChatShell (chat-first, painel lateral)
- Agentes: Brand Guardian, Campaign Strategist, Copy Agent, Channel Adapter
- Memória persistida: 4 buckets separados, proteção de `fixedRules` em 3 camadas
- Campaign drafts: salvamento automático, reabertura, atualização de status
- API routes: `/api/chat`, `/api/memory`, `/api/drafts`, `/api/drafts/[id]`
- Provider adapter desacoplado (preparado para Grok real — ativado em v1.2)

---

## v1.0 — Scaffold inicial

**Status:** Completo

- Setup Next.js 16 + React 19 + TypeScript
- Brand Brain base (identidade Locitos)
- Estrutura de agentes e templates por canal
- Provider mock determinístico

# Checklist do projeto final de Acessibilidade

> Data da verificação: 01/12/2026
> Versão: preview (experiência imersiva em `/preview/`)

## Requisitos obrigatórios

| # | Item | Status | Observação |
|---|---|---|---|
| 1 | Fluxo completo (caminho feliz) implementado | ✅ | Home → Escolha do valor → Revisão → Comprovante (4 etapas) |
| 2 | Conteúdo com texto e imagem reais (sem Lorem ipsum) | ✅ | Valores reais (R$ 1.500, R$ 300), foto do Pexels |
| 3 | Imagens de banco público/IA com crédito | ✅ | Foto Yan Krukau (Pexels), creditada no rodapé |
| 4 | Imagens com bom contraste e paleta de cores | ✅ | Teste realizado com `wcag-contrast-ratio`. Todos os pares passam AA (≥ 4.5:1). Borda (3.74:1) passa AA large text. Alto contraste passa AAA (≥ 7:1) |
| 5 | Seguir identidade visual do Figma | ⚠️ Parcial | Marca CLARO, paleta lilás mantidas. **Diferenças:** tela de entrada com digital (nova), navegação por caso substituída pelo banco imersivo, chave de comparação no lugar da alternância Problema/Solução. Documentado em `preview/docs/entrega.html` |
| 6 | Responsivo (smartphone, tablet, desktop) | ✅ | `@media (max-width: 30em)` para mobile, `(min-width: 48em)` tablet, `(min-width: 64em)` desktop sem mockup |
| 7 | Aumento de fonte funcional | ✅ | 6 níveis (100%-200%), `aria-disabled` nos limites, `role="status"` para anúncio |
| 8 | Mudança de contraste funcional | ✅ | Toggle com `aria-pressed`, classe `.high-contrast` no `:root` |
| 9 | VLibras | ✅ | Plugin oficial do governo, script na página |
| 10 | Padronização cabeçalho, menu e rodapé | ✅ | Cabeçalho, `.a11y-bar` e rodapé compartilhados em todas as páginas |
| 11 | Link aberto para avaliação (GitHub Pages) | ✅ | `miguel-calhabeu.github.io/accessible-internet-banking` |
| 12 | Seguir WCAG (alt text, lang, navegação tab, placeholders, mensagens de erro, contraste) | ✅ | ✅ `lang="pt-BR"`, ✅ alt text descritivo, ✅ navegação por Tab/Enter, ✅ placeholders em inputs, ✅ mensagens de erro com `aria-invalid`, ✅ contraste testado com `wcag-contrast-ratio` — todos os pares da versão acessível passam AA |
| 13 | WAI-ARIA em pelo menos 2 elementos | ✅ | `role="switch"`, `aria-checked`, `aria-pressed`, `role="status"`, `aria-disabled`, `aria-expanded` |
| 14 | Declaração de que público-alvo consegue usar | ✅ Feito | Declaração em `preview/docs/entrega.html`, baseada no projeto e nas verificações do grupo; sem teste com o público-alvo até a entrega |
| 15 | Link do Figma no PDF | ✅ Feito | Link público do Figma no fim de `preview/docs/entrega.pdf` |
| 16 | Avaliação com público-alvo até 08/12 | ❌ **Pendente** | Contatar ao menos 1 usuário, registrar feedback + foto |

## Itens de responsividade adicionados

- `@media (max-width: 30em)` — mobile pequeno: empilha brand-row, botões ocupam largura total
- `@media (min-width: 48em)` — tablet: `.phone` mais largo (36rem)
- `@media (min-width: 64em)` — desktop: `.phone` sem borda, sem mockup, ocupa 100% da largura
- Versão desktop adapta header e footer com mais espaçamento

## WAI-ARIA utilizados

| Elemento | ARIA | Função |
|---|---|---|
| `#mode-switch` | `role="switch"`, `aria-checked` | Alterna entre modo acessível e não acessível |
| `#contrast` | `aria-pressed` | Estado do alto contraste |
| `#font-smaller` / `#font-larger` | `aria-disabled` | Limites do tamanho da fonte |
| `#font-status` | `role="status"` | Anuncia o percentual da fonte |
| `.a11y-bar` | `role="group"`, `aria-label` | Agrupa controles de acessibilidade |
| `#settings-toggle` | `aria-expanded`, `aria-controls` | Abre/fecha painel de configurações |

## Critérios WCAG 2.2 aplicados

- **1.1.1** — Texto alternativo na fotografia
- **1.3.1** — Títulos semânticos (`h1`, `h2`)
- **1.4.1** — Uso de cor + borda/barra lateral (`card::before`)
- **1.4.3** — Contraste mínimo ✅ testado (versão acessível: todos os pares passam AA; versão não acessível falha propositalmente)
- **1.4.4** — Redimensionamento de texto até 200%
- **1.4.10** — Reorganização do conteúdo (responsive)
- **1.4.11** — Contraste de componentes não textuais
- **2.1.1** — Teclado: Tab, Enter, Espaço
- **2.2.2** — Ofertas com pausa/controle
- **2.4.3** — Ordem de foco
- **2.4.7** — Foco visível
- **3.3.1** — Identificação de erro (input de valor)
- **3.3.2** — Labels e instruções
- **3.3.4** — Revisão antes da confirmação
- **4.1.2** — Nomes, funções e estados (ARIA)
- **4.1.3** — Mensagens de status

## Tecnologias utilizadas

HTML, CSS, JavaScript, Figma, VLibras, GitHub Actions (GitHub Pages), OpenAI Codex.
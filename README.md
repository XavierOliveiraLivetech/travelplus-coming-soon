# Travel Plus — Coming Soon

Página Coming Soon da Travel Plus, pensada como o primeiro capítulo da landing page.

- **Tokens** (cores, escala de texto, raios, espaçamentos das secções, motion) copiados de `Landing Page/app/globals.css` e `site.module.css`.
- **Componentes partilhados com a landing:** `ScrollReveal`, `GrowBand`, `MotionToggle`, a moldura `FlowDemo` das demos e os botões.
- **Formulário** (`SignupForm.tsx`): mesmas validações e o mesmo webhook n8n da página atual (`NEXT_PUBLIC_GHL_WEBHOOK_URL` em `.env.local`).

## Estrutura

```
app/                  layout, página (page.tsx + page.module.css) e estilos globais
components/
  BookingJourney      "Soa familiar?": os 4 passos de hoje até uma reserva
  SneakPeek           bloco escuro: lista de funcionalidades + janela com a demo
  SignupForm          formulário "Reserva o teu lugar"
  GrowBand            fundo do bloco escuro que cresce até à largura total
  ScrollReveal        fade-in dos elementos com data-reveal
  HashlessAnchors     links #id sem escrever o hash no URL
  MotionToggle        botão pausar / retomar das animações
  flow/               demos animadas da plataforma
    FlowDemo          moldura (barra da app, passos, cenas)
    kit               peças partilhadas (logo de operador, cursor, texto digitado…)
    *Flow             demos: Platform (orçamento), Pesquisa, Operadores, Proposta
lib/                  hooks e utilitários (operadores, media queries, basePath…)
public/               imagens, fontes e logos servidos tal como estão
```

## Comandos

```powershell
npm install
```

```powershell
npm run dev
```

```powershell
npm run build
```

O build estático fica em `out/`. Cada push para `main` no GitHub publica a página no GitHub Pages (`.github/workflows/deploy-github-pages.yml`).

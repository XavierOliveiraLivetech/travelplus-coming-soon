# Travel Plus — Coming Soon

Site estático (Next.js `output: "export"`) publicado no [GitHub Pages](https://pages.github.com/).
Não há backend: o formulário envia os dados para um webhook do n8n (workflow
"TravelPlus To GoHighLevel"), que procura o contacto pelo email, cria-o se não existir
e adiciona uma oportunidade na pipeline "TravelPlus - Coming Soon" do GoHighLevel.

## Estrutura

```
app/          layout, página e estilos globais
components/   componentes da página (form, galeria, fundo, logos…)
  flow/       demos animadas da galeria
lib/          hooks e utilitários (motion, basePath, vídeos da galeria…)
public/       imagens, fontes, vídeos e PDF servidos tal como estão
scripts/      utilitários de assets (otimizar imagens, remux/gravação de vídeos)
```

## Desenvolvimento

```bash
cp .env.example .env.local
npm install
npm run dev
```

Variáveis em `.env.local`:

- `NEXT_PUBLIC_GHL_WEBHOOK_URL` — URL de produção do webhook do n8n que recebe o formulário.
  O corpo enviado é JSON: `{ name, phone, email, source: "Coming Soon" }`.
  O workflow responde `200` em caso de sucesso, `400` se os dados forem inválidos e `500` se falhar.
- `NEXT_PUBLIC_BASE_PATH` — vazio em local; no Pages de projeto fica `/nome-do-repo`

## Build local

```bash
npm run build
npm start
```

O site estático fica em `out/`.

## GitHub Pages

O workflow [`.github/workflows/deploy-github-pages.yml`](.github/workflows/deploy-github-pages.yml) faz build e deploy em push para `main`/`master`.

1. No repositório: **Settings → Pages → Source → GitHub Actions**
2. **Settings → Secrets and variables → Actions → Variables**: `NEXT_PUBLIC_GHL_WEBHOOK_URL` com a URL de produção do webhook do n8n
3. Push para `main` — o `basePath` é calculado automaticamente (`/` ou `/repo-name`)

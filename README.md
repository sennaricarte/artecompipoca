# Arte Com Pipoca

Portal de cultura nerd/pop (cinema, séries, HQ - quadrinhos e música) em
https://artecompipoca.net — Astro estático publicado na Vercel, com acervo
recuperado de 2013–2016 e conteúdo novo desde 2026.

## Medição (GTM/GA4) — ativação

A medição é opcional e só carrega após o consentimento do visitante
(Consent Mode v2, apenas `analytics_storage`). Sem a variável abaixo, o site
não carrega nenhum script de terceiro, não mostra banner e não usa cookies
de medição.

Para ativar:

1. Na Vercel (Project → Settings → Environment Variables), crie
   `PUBLIC_GTM_ID` com o ID do contêiner do Google Tag Manager
   (formato `GTM-XXXXXXX`) e faça um novo deploy.
2. No GTM, crie a tag do Google Analytics 4 (GA4) com o ID de medição da
   propriedade e os acionadores de evento personalizado que quiser medir:
   `click_compartilhar` (parâmetros `rede`, `pagina`), `click_social`
   (`rede`, `pagina`) e `click_whatsapp` (`pagina`) — esses eventos só são
   enviados após o aceite no banner.
3. Publique o contêiner do GTM.

Quem recusar (ou revogar em “Preferências de cookies”, no rodapé) não é
medido: os cookies `_ga*`/`_gid` são apagados e o GTM não carrega nas
páginas seguintes sem um novo aceite.

## Redirects e legado WordPress

- `redirects-manuais.json` guarda os redirects permanentes mantidos à mão;
  `pnpm redirects:gerar` regenera o `vercel.json` (o `prebuild` confere com
  `--check` e falha na Vercel se estiver desatualizado).
- `middleware.ts` (borda da Vercel) responde **410 Gone** para o legado
  WordPress (`/wp-admin/*`, `/wp-content/*`, `/wp-login.php`, `xmlrpc.php`
  etc.), para o Google parar de gastar crawl nessas URLs. Se houver regra de
  firewall na Vercel negando esses padrões com 403, remova/ajuste a regra —
  ela pode interceptar antes do middleware.

---

# Astro Starter Kit: Minimal

```sh
pnpm create astro@latest -- --template minimal
```

> 🧑‍🚀 **Seasoned astronaut?** Delete this file. Have fun!

## 🚀 Project Structure

Inside of your Astro project, you'll see the following folders and files:

```text
/
├── public/
├── src/
│   └── pages/
│       └── index.astro
└── package.json
```

Astro looks for `.astro` or `.md` files in the `src/pages/` directory. Each page is exposed as a route based on its file name.

There's nothing special about `src/components/`, but that's where we like to put any Astro/React/Vue/Svelte/Preact components.

Any static assets, like images, can be placed in the `public/` directory.

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `pnpm install`             | Installs dependencies                            |
| `pnpm dev`             | Starts local dev server at `localhost:4321`      |
| `pnpm build`           | Build your production site to `./dist/`          |
| `pnpm preview`         | Preview your build locally, before deploying     |
| `pnpm astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `pnpm astro -- --help` | Get help using the Astro CLI                     |

## 👀 Want to learn more?

Feel free to check [our documentation](https://docs.astro.build) or jump into our [Discord server](https://astro.build/chat).

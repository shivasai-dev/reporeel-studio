# RepoReel Studio

RepoReel Studio turns GitHub repositories into swipe carousel slides, YouTube Shorts scripts, captions, and launch checklists. It is built for developers who want to explain open-source tools clearly without spending hours formatting posts.

[Live demo](https://shivasai-dev.github.io/reporeel-studio/)

![RepoReel Studio preview](docs/assets/reporeel-studio.png)

## Why It Exists

Great open-source projects often spread because somebody explains the value in one sharp post. RepoReel Studio packages that workflow:

- Paste a list of repos and one-line benefits.
- Generate a mobile carousel deck.
- Export a caption, Shorts script, shot list, and verification checklist.
- Keep every price or savings claim visible before posting.

The sample data is inspired by popular "open-source alternative to paid SaaS" posts. Verify pricing, licensing, and platform rules before publishing any claim.

## Quick Start

```bash
npm install
npm start
```

Open `http://localhost:4177`.

Run checks:

```bash
npm run ci
```

## Product Shape

- `public/index.html` - local-first browser app
- `public/generator.mjs` - reusable content generator
- `public/examples.json` - editable seed projects
- `tests/generator.test.mjs` - generator coverage
- `docs/CONTENT_PLAYBOOK.md` - launch workflow for Instagram and YouTube

## Roadmap

- PNG export for every slide
- GitHub URL importer
- Star/history snapshot cards
- Multiple carousel themes
- Canva and Figma export presets
- Voiceover timing helper

## License

MIT

# RuneDPS

Phone-friendly Old School RuneScape DPS calculator.

- Tap gear slots like the in-game Worn Equipment screen
- Pick weapons, armour, and jewellery from a curated list
- Set levels, prayer, potion, style, and Slayer task
- Compare DPS / accuracy / TTK against bosses and monsters

Combat math follows the OSRS Wiki melee, ranged, and powered-staff formulas (including Twisted bow scaling, salve/slayer bonuses, fang accuracy, and scythe multi-hit approximations).

## Local

```bash
npm install
npm run dev
```

For a local production build that matches GitHub Pages:

```bash
VITE_BASE=/runedps/ npm run build
npx vite preview --base /runedps/
```

## Deploy

Pushes to `main` run `.github/workflows/pages.yml`, which builds with `base: /runedps/` and deploys to GitHub Pages.

Live URL (once Pages is enabled): https://gitgudacxyo.github.io/runedps/

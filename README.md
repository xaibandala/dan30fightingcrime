# Officer: Zombie Mayhem

An original, fictional Filipino-themed browser arcade shooter. React runs the menus and HUD; an HTML5 Canvas game loop runs the action. The playable officer and final Zombie King sprites are cartoon adaptations of user-provided image references. Other game art and sound effects are created in code.

## Run locally

```bash
npm install
npm run dev
```

Open the URL printed by Vite. Build with `npm run build` and preview the production build with `npm run preview`.

## Play

- A / D or Left / Right: move
- Space / J: shoot
- Q: switch owned weapons
- G: grenade
- E: summon Captain Bayani after buying the ability
- Escape / P: pause

The Settings screen also offers H / L movement and K shooting. On touch devices, use the on-screen controls. Move and fire can be held together with multiple fingers.

Story Mode has three missions. Finish each mission to unlock the next. Survival Mode continues through increasingly difficult waves. Enemies award badges, which can be spent in Weapons & Upgrades. Progress, settings, and high scores are saved locally in your browser.

## Deploy to Vercel

Import this repository into Vercel. The included `vercel.json` runs `npm run build` and serves `dist`. No environment variables, backend, or external asset hosting are needed.

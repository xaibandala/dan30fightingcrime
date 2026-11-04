# Officer: Zombie Mayhem

An original, fictional Filipino-themed browser arcade shooter. React runs the menus and HUD; an HTML5 Canvas game loop runs the action. All playable and enemy characters now use illustrated game sprites. The officer, Justin Biboy, Zombie King, Muscle Mutants, and Gi Kumot Kumot e-bike rider use illustrated assets based on user-provided references. Justin Biboy's supplied portrait remains as a small reference on the selection screen. Sound effects are synthesized in the browser.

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
- E: summon Flying Chris to drop bombs after buying the ability
- Escape / P: pause

The Settings screen also offers H / L movement and K shooting. On touch devices, use the on-screen controls. Move and fire can be held together with multiple fingers.

Story Mode has three missions. Finish each mission to unlock the next. Survival Mode continues through increasingly difficult waves. Enemies award badges, which can be spent in Weapons & Upgrades. Progress, settings, and high scores are saved locally in your browser.

Select a hero from the **HERO** button in the top bar. The officer fires weapons; Justin Biboy fires musical notes with matching attack patterns. The choice is saved locally and applies to both game modes. Gi Kumot Kumot and the two Muscle Mutants appear in later waves.

Choose **ENEMY GALLERY** on the menu to preview the animated mutants and e-bike rider. The gallery is also available at `/mutants-preview.html` in development and production builds.

The selectable singer's animated model can be viewed at `/justin-preview.html` or via **VIEW ANIMATED MODEL** on his hero card.

Flying Chris is an unlockable ally. Press **E** after buying him to call in a flying bomb run. His animation can be previewed at `/flying-chris-preview.html`.

## Deploy to Vercel

Import this repository into Vercel. The included `vercel.json` runs `npm run build` and serves `dist`. No environment variables, backend, or external asset hosting are needed.

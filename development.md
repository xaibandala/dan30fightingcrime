# Project: Duterte Fighting Crime — Custom React Browser Game

## Your Role

Act as a senior React developer, HTML5 Canvas game developer, pixel-art game designer, and game UI/UX specialist.

Build a complete, visually polished, playable 2D arcade action game inspired by "Duterte Fighting Crime 2."

**IMPORTANT: Do not just create a landing page, static mockup, or game prototype. Build an actual playable game with movement, shooting, enemies, collision detection, animations, sound effects, missions, and progression.**

## 1. Technology Requirements

Use only:

- React with JavaScript (JSX)
- Vite
- HTML5 Canvas for game rendering
- Vanilla CSS for styling and animations
- Native browser APIs
- localStorage for game progress
- Web Audio API for sound effects

Restrictions:

- No Next.js
- No Phaser, Unity, PixiJS, Three.js, or other game engines
- No backend, database, server, or authentication
- No paid services or external API dependencies
- No required external image or audio hosting

The project must run locally with `npm install` and `npm run dev`, build using `npm run build`, and deploy to Vercel as a static application.

## 2. Game Concept

**Working title:** DUTERTE: ZOMBIE MAYHEM

**Genre:** 2D side-scrolling arcade shooter

**Theme:** Filipino-inspired zombie apocalypse with cartoon action, humorous dialogue, and retro arcade aesthetics.

**Main Character:** A stylized cartoon parody of Rodrigo Duterte, with original artwork and exaggerated comic-style animation.

The player navigates streets inspired by the Philippines while fighting fictional zombies, earning badges, collecting power-ups, upgrading weapons, and defeating bosses.

Make the game clearly fictional, humorous, and independently created. Do not use original game sprites, copyrighted sound clips, or copied assets.

## 3. Visual Design

Create a visually appealing 2D pixel-art or clean cartoon game featuring:

- Smooth player and zombie animations
- Layered parallax backgrounds
- Filipino-style streets, jeepneys, sari-sari stores, streetlights, and buildings
- Day/night atmosphere and atmospheric lighting
- Animated muzzle flashes
- Projectile effects and explosions
- Hit reactions and damage indicators
- Screen shake when firing powerful weapons
- Particle effects when enemies are defeated
- Smooth menu transitions
- Floating score and damage indicators

Create original visuals using Canvas drawing, procedural sprites, SVG, or locally stored original assets.

Avoid placeholder emoji for the main characters.

## 4. Gameplay Mechanics

### Player Movement

- Move left and right
- Turn based on movement direction
- Shoot toward the direction the player faces
- Smooth animation with idle, running, shooting, hurt, and death states
- Health system with temporary invulnerability after taking damage

### Combat

Implement at least four weapons:

1. Pistol — unlimited starting weapon
2. Shotgun — multiple projectiles and high close-range damage
3. Assault Rifle — fast automatic firing
4. Rocket Launcher — splash damage and explosive effects

Each weapon must have distinct damage, fire rate, projectile speed, and visual effects.

### Enemies

Create at least four enemy types:

1. Normal Zombie — standard movement and health
2. Runner Zombie — fast but weak
3. Tank Zombie — slow with high HP
4. Special Zombie — dangerous ranged or special attack

Enemies must spawn dynamically, approach the player, attack, take damage, and be defeated.

Difficulty should increase progressively.

### Game Physics

Implement:

- RequestAnimationFrame game loop
- Delta-time-based movement
- Accurate collision detection
- Projectile and enemy hitboxes
- Enemy spawning system
- Object pooling where useful
- Smooth scrolling and camera movement

Do not run the entire game loop through React state updates. Use refs and Canvas for high-frequency rendering. React should manage menus, HUD, overlays, and settings.

## 5. Game Modes

### Story Mode

Create three playable levels:

**Level 1 — Barangay Outbreak**

- Introductory level
- Basic zombie waves
- Simple objectives

**Level 2 — City Under Siege**

- Higher enemy density
- Faster zombies
- Weapon drops
- More challenging encounters

**Level 3 — Final Showdown**

- Stronger enemies
- Multiple combat waves
- Final Zombie King boss with unique attacks and a health bar

### Survival Mode

- Endless waves
- Difficulty increases over time
- Score multiplier system
- High score tracking
- Survival timer

## 6. Progression and Upgrades

Players earn badges when defeating enemies and completing missions.

Create an in-game shop where players can spend badges to:

- Unlock weapons
- Upgrade weapon damage
- Increase maximum health
- Improve fire rate
- Unlock special abilities

Include collectible health packs, ammo, and temporary power-ups.

Save unlocked content, upgrades, completed levels, and high scores using localStorage.

## 7. Special Abilities

Implement:

- Grenade attack with cooldown
- Temporary rapid-fire power-up
- A summonable fictional ally who assists in combat for a limited duration

Display ability cooldowns in the game HUD.

## 8. User Interface

Create a premium-looking arcade interface.

### Main Menu

- Play Game
- Story Mode
- Survival Mode
- Weapons & Upgrades
- Settings
- How to Play

### In-Game HUD

Show:

- Player health
- Current weapon
- Ammo count
- Badge count
- Current score
- Wave or mission number
- Special ability cooldown
- Pause button

### Other Screens

- Pause menu
- Game Over screen
- Victory screen
- Level selection
- Upgrade shop
- Settings for sound, music, and controls

Ensure menus work properly and are not merely decorative.

## 9. Controls

### Desktop

- A / Left Arrow — Move left
- D / Right Arrow — Move right
- Space / J — Shoot
- Q — Switch weapons
- E — Special ability
- G — Grenade
- Escape / P — Pause

### Mobile

Create responsive touchscreen controls:

- Left movement button
- Right movement button
- Large shoot button
- Ability button
- Grenade button
- Pause button

Use pointer events so multitouch movement and shooting work simultaneously.

The game should support mobile landscape mode and desktop screens.

## 10. Sound and Animation

Include original or procedurally generated sound effects for:

- Shooting
- Zombie damage
- Player damage
- Weapon switching
- Explosion
- Badge collection
- Victory and defeat
- Menu interactions

Provide mute and volume settings.

Respect browser autoplay restrictions. Audio should initialize after the first user interaction.

## 11. Architecture and Code Quality

Organize the project into maintainable components and modules.

Suggested structure:

- `src/components/` — React menus, HUD, buttons, overlays
- `src/game/` — game loop, Canvas renderer, camera, collision, input
- `src/entities/` — player, enemies, projectiles, pickups
- `src/systems/` — spawning, weapons, progression, audio
- `src/data/` — levels, enemy stats, weapons
- `src/styles/` — global styles and responsive layouts

Requirements:

- Use reusable functions and components.
- Separate game simulation from UI rendering.
- Clean up event listeners and animation frames.
- Handle window resizing and device pixel ratio.
- Prevent memory leaks and unnecessary re-renders.
- Ensure keyboard controls do not scroll the page.
- Avoid rendering bugs when switching screens.
- Keep code readable and maintainable.

## 12. Performance

Target smooth 60 FPS gameplay on modern desktop and mobile browsers.

Use:

- requestAnimationFrame
- Time-based simulation
- Efficient collision detection
- Sprite or entity culling
- Cached static background layers where beneficial
- Limited particle counts
- Proper resource cleanup

The game must stay responsive during large enemy waves.

## 13. Vercel Deployment

Configure the application for static deployment to Vercel.

Requirements:

- Working Vite production build
- Correct asset paths
- No backend dependency
- No environment variables required
- SPA routing configuration if needed
- Compatible with Vercel's default Vite deployment settings
- Include an easy-to-follow README with local and Vercel deployment instructions

## 14. Development Instructions

Build the game in functional stages:

**Phase 1:** Set up React and Vite, main menu, and Canvas game screen.

**Phase 2:** Implement player movement, shooting, animations, and collision detection.

**Phase 3:** Add enemy AI, enemy spawning, combat, and damage.

**Phase 4:** Add weapons, badges, shop, upgrades, and saved progression.

**Phase 5:** Add story levels, survival mode, special abilities, and boss fight.

**Phase 6:** Polish the graphics, effects, audio, mobile controls, and performance.

**Phase 7:** Test all gameplay flows and verify that the production build succeeds.

Do not stop after writing a plan. Create and modify the necessary project files.

Every feature must be playable, not just visually represented.

Prioritize a fully working game over overly complicated visual effects.

## 15. Expected Final Result

The final application should feel like a complete, enjoyable Filipino-themed arcade shooter rather than a standard React website.

It should include:

- Fully playable combat
- Animated characters and zombies
- Multiple weapons
- Progression and upgrades
- Three story levels and endless survival
- Boss encounter
- Desktop and mobile controls
- Working game menus
- Persistent local progress
- Smooth animations and sound
- Vercel-ready production build

**Start implementing the actual application now. Do not provide only explanations or pseudocode.**

/*
 * NEXUS BREACH: GALACTIC WARFARE — authored campaign content.
 *
 * This module intentionally contains no rendering or DOM work. Keeping mission,
 * ship and enemy data here lets the engine and interface evolve independently.
 */
const NexusContent = (() => {
  'use strict';

  const missions = [
    { id: 1, name: 'NOVA FRONTIER', waves: [1, 1], desc: 'A distress signal burns through the frontier. Learn the flight systems and clear the reconnaissance screen.', col: '#38DDF8', bgGrid: 'rgba(56,221,248,.06)', reward: 250, environment: 'blue giant orbit', enemies: ['drone'], boss: null },
    { id: 2, name: 'VOID SECTOR', waves: [2, 2], desc: 'Navigate a fractured asteroid corridor while interceptor squadrons probe your formation.', col: '#8474FF', bgGrid: 'rgba(132,116,255,.06)', reward: 350, environment: 'asteroid field', enemies: ['drone', 'speeder'], boss: 'IRON COLOSSUS' },
    { id: 3, name: 'INFERNO COLONY', waves: [3, 3], desc: 'Plasma storms above a collapsing colony conceal heavy assault craft and missile locks.', col: '#FF7A45', bgGrid: 'rgba(255,122,69,.06)', reward: 500, environment: 'volcanic atmosphere', enemies: ['drone', 'tank'], boss: null },
    { id: 4, name: 'FROZEN ORBIT', waves: [4, 4], desc: 'Ice debris distorts targeting. Hold the line against fast flanking fighters.', col: '#A5E9FF', bgGrid: 'rgba(165,233,255,.07)', reward: 650, environment: 'ice moon orbit', enemies: ['speeder', 'tank'], boss: 'VOID REAPER' },
    { id: 5, name: 'TITAN FORTRESS', waves: [5, 5], desc: 'Breach the outer defenses of a captured fortress and survive its guardian fleet.', col: '#F6B84B', bgGrid: 'rgba(246,184,75,.06)', reward: 850, environment: 'enemy fortress', enemies: ['drone', 'tank'], boss: null },
    { id: 6, name: 'NEBULA STORM', waves: [6, 6], desc: 'Charged nebula currents scramble sensors and empower hostile formations.', col: '#E968FF', bgGrid: 'rgba(233,104,255,.06)', reward: 1050, environment: 'ionized nebula', enemies: ['speeder', 'tank'], boss: 'OMEGA DESTROYER' },
    { id: 7, name: 'SHADOW GALAXY', waves: [7, 7], desc: 'A silent arm of the galaxy shelters ambush signals and elite hunter craft.', col: '#6B6F9E', bgGrid: 'rgba(107,111,158,.06)', reward: 1300, environment: 'dark galaxy', enemies: ['drone', 'speeder', 'tank'], boss: null },
    { id: 8, name: 'ORBITAL WARZONE', waves: [8, 8], desc: 'Cross an active battlefield where assault wings arrive from every vector.', col: '#EF5A62', bgGrid: 'rgba(239,90,98,.06)', reward: 1600, environment: 'fleet engagement', enemies: ['speeder', 'tank'], boss: 'NEBULA DEVOURER' },
    { id: 9, name: 'VOID DIMENSION', waves: [9, 9], desc: 'Space folds around the breach. Expect erratic movement and no safe rhythm.', col: '#8B5CF6', bgGrid: 'rgba(139,92,246,.08)', reward: 2000, environment: 'dimensional rift', enemies: ['drone', 'speeder', 'tank'], boss: null },
    { id: 10, name: 'NEXUS COLLAPSE', waves: [10, 10], desc: 'Destroy the command nexus before its collapse consumes the entire sector.', col: '#FF3B73', bgGrid: 'rgba(255,59,115,.08)', reward: 3000, environment: 'nexus core', enemies: ['drone', 'speeder', 'tank'], boss: 'NEXUS OVERLORD' },
  ];

  const ships = [
    { id: 'nova-striker', name: 'NOVA STRIKER', role: 'Balanced starter', unlock: 0, health: 3, speed: 1, damage: 1 },
    { id: 'phantom-x', name: 'PHANTOM X', role: 'High-speed interceptor', unlock: 2500, health: 2, speed: 1.2, damage: 1 },
    { id: 'titan-guard', name: 'TITAN GUARD', role: 'Heavy armored ship', unlock: 5000, health: 5, speed: .82, damage: 1.1 },
    { id: 'storm-breaker', name: 'STORM BREAKER', role: 'Attack platform', unlock: 9000, health: 3, speed: 1, damage: 1.3 },
    { id: 'void-hunter', name: 'VOID HUNTER', role: 'Assault specialist', unlock: 14000, health: 3, speed: 1.08, damage: 1.5 },
    { id: 'aether-prime', name: 'AETHER PRIME', role: 'Legendary flagship', unlock: 22000, health: 4, speed: 1.15, damage: 1.65 },
  ];

  /* Weapon modifiers are intentionally small and composable: ship stats and
     permanent upgrades still matter, while each selection changes the firing
     rhythm in a readable way. */
  const weapons = [
    { id: 'plasma-cannon', name: 'PLASMA CANNON', role: 'Balanced energy weapon', unlock: 0, damage: 1, cooldown: 1, projectiles: 1, speed: 1 },
    { id: 'twin-laser', name: 'TWIN LASERS', role: 'Fast dual-beam array', unlock: 1800, damage: .8, cooldown: .72, projectiles: 2, speed: 1.12 },
    { id: 'heavy-pulse', name: 'HEAVY PULSE', role: 'Slow, high-impact cannon', unlock: 4200, damage: 1.75, cooldown: 1.35, projectiles: 1, speed: .92 },
    { id: 'plasma-spread', name: 'PLASMA SPREAD', role: 'Wide close-range burst', unlock: 7500, damage: .72, cooldown: 1.08, projectiles: 3, speed: .95 },
  ];

  const difficulties = {
    easy: { enemyHealth: .75, enemySpeed: .82, reward: .75 },
    normal: { enemyHealth: 1, enemySpeed: 1, reward: 1 },
    hard: { enemyHealth: 1.4, enemySpeed: 1.15, reward: 1.25 },
    nightmare: { enemyHealth: 2, enemySpeed: 1.3, reward: 1.6 },
  };

  return Object.freeze({ missions, ships, weapons, difficulties });
})();

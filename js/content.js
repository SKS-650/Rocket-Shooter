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
    { id: 'nova-striker', name: 'NOVA STRIKER', role: 'Balanced starter', unlock: 0, health: 3, speed: 1, damage: 1, fireRate: 1, projectiles: 1, acceleration: 1, style: 'balanced', color: '#38DDF8' },
    { id: 'phantom-x', name: 'PHANTOM X', role: 'High-speed interceptor', unlock: 2500, health: 2, speed: 1.2, damage: 1, fireRate: .88, projectiles: 1, acceleration: 1.16, style: 'interceptor', color: '#A78BFA' },
    { id: 'titan-guard', name: 'TITAN GUARD', role: 'Heavy armored ship', unlock: 5000, health: 5, speed: .82, damage: 1.1, fireRate: 1.18, projectiles: 1, acceleration: .82, style: 'heavy', color: '#F6B84B' },
    { id: 'storm-breaker', name: 'STORM BREAKER', role: 'Attack platform', unlock: 9000, health: 3, speed: 1, damage: 1.3, fireRate: 1.06, projectiles: 2, acceleration: 1, style: 'attack', color: '#FF8066' },
    { id: 'void-hunter', name: 'VOID HUNTER', role: 'Assault specialist', unlock: 14000, health: 3, speed: 1.08, damage: 1.5, fireRate: .96, projectiles: 1, acceleration: 1.12, style: 'stealth', color: '#E968FF' },
    { id: 'aether-prime', name: 'AETHER PRIME', role: 'Legendary flagship', unlock: 22000, health: 4, speed: 1.15, damage: 1.65, fireRate: .9, projectiles: 2, acceleration: 1.1, style: 'experimental', color: '#43E0E7' },
    { id: 'thunderbolt', name: 'THUNDERBOLT', role: 'Extreme-speed craft', unlock: 7500, health: 2, speed: 1.35, damage: .9, fireRate: .8, projectiles: 1, acceleration: 1.28, style: 'swift', color: '#FDE047' },
    { id: 'shadow-strike', name: 'SHADOW STRIKE', role: 'Precision stealth fighter', unlock: 12000, health: 2, speed: 1.16, damage: 1.4, fireRate: 1.12, projectiles: 1, acceleration: 1.08, style: 'shadow', color: '#818CF8' },
    { id: 'nova-hunter', name: 'NOVA HUNTER', role: 'Energy weapons specialist', unlock: 17500, health: 3, speed: 1.04, damage: 1.22, fireRate: .82, projectiles: 2, acceleration: 1.04, style: 'energy', color: '#34D399' },
    { id: 'viper-assault', name: 'VIPER ASSAULT', role: 'Close-range gunship', unlock: 20000, health: 4, speed: .96, damage: 1.32, fireRate: 1.08, projectiles: 2, acceleration: .98, style: 'assault', color: '#FB7185' },
    { id: 'guardian-prime', name: 'GUARDIAN PRIME', role: 'Defensive interceptor', unlock: 26000, health: 6, speed: .88, damage: 1.16, fireRate: 1.16, projectiles: 1, acceleration: .9, style: 'guardian', color: '#60A5FA' },
    { id: 'nexus-sovereign', name: 'NEXUS SOVEREIGN', role: 'Endgame command fighter', unlock: 42000, health: 5, speed: 1.18, damage: 1.72, fireRate: .86, projectiles: 2, acceleration: 1.16, style: 'flagship', color: '#F472B6' },
  ];

  /* Weapon modifiers are intentionally small and composable: ship stats and
     permanent upgrades still matter, while each selection changes the firing
     rhythm in a readable way. */
  const weapons = [
    { id: 'plasma-cannon', name: 'PLASMA CANNON', role: 'Balanced energy weapon', unlock: 0, damage: 1, cooldown: 1, projectiles: 1, speed: 1, spread: .12, color: '#38DDF8', size: 2.5 },
    { id: 'twin-laser', name: 'TWIN LASERS', role: 'Fast dual-beam array', unlock: 1800, damage: .8, cooldown: .72, projectiles: 2, speed: 1.12, spread: .09, color: '#FB7185', size: 2 },
    { id: 'heavy-pulse', name: 'HEAVY PULSE', role: 'Slow, high-impact cannon', unlock: 4200, damage: 1.75, cooldown: 1.35, projectiles: 1, speed: .92, spread: .04, color: '#A78BFA', size: 4 },
    { id: 'plasma-spread', name: 'PLASMA SPREAD', role: 'Wide close-range burst', unlock: 7500, damage: .72, cooldown: 1.08, projectiles: 3, speed: .95, spread: .25, color: '#FF9A4D', size: 2 },
    { id: 'gatling-cannon', name: 'GATLING CANNON', role: 'Rapid twin-stream rotary gun', unlock: 9200, damage: .62, cooldown: .43, projectiles: 2, speed: 1.05, spread: .14, color: '#F6B84B', size: 1.8 },
    { id: 'ion-cannon', name: 'ION CANNON', role: 'Accurate electric impact bolt', unlock: 11500, damage: 1.3, cooldown: .94, projectiles: 1, speed: 1.26, spread: .02, color: '#6EE7F9', size: 3 },
    { id: 'railgun', name: 'RAILGUN', role: 'Piercing long-range lance', unlock: 14000, damage: 2.4, cooldown: 1.62, projectiles: 1, speed: 1.8, spread: 0, color: '#E2E8F0', size: 4, pierce: 1 },
    { id: 'energy-shotgun', name: 'ENERGY SHOTGUN', role: 'Five-bolt close-range burst', unlock: 15500, damage: .48, cooldown: 1.24, projectiles: 5, speed: .86, spread: .34, color: '#FB923C', size: 2.1 },
    { id: 'particle-beam', name: 'PARTICLE BEAM', role: 'Tight, high-velocity stream', unlock: 19000, damage: 1.05, cooldown: .58, projectiles: 1, speed: 1.55, spread: 0, color: '#67E8F9', size: 2.4 },
    { id: 'arc-repeater', name: 'ARC REPEATER', role: 'Three-shot electric volley', unlock: 22000, damage: .78, cooldown: .72, projectiles: 3, speed: 1.16, spread: .1, color: '#34D399', size: 2 },
    { id: 'nova-burst', name: 'NOVA BURST', role: 'Balanced five-way energy fan', unlock: 25000, damage: .88, cooldown: 1.16, projectiles: 5, speed: 1.08, spread: .2, color: '#F472B6', size: 2.4 },
    { id: 'siege-driver', name: 'SIEGE DRIVER', role: 'Heavy armor-breaking shell', unlock: 29000, damage: 2.9, cooldown: 1.92, projectiles: 1, speed: .78, spread: .03, color: '#FB7185', size: 5 },
    { id: 'shard-launcher', name: 'SHARD LAUNCHER', role: 'Fast four-lane scatter array', unlock: 32000, damage: .58, cooldown: .86, projectiles: 4, speed: 1.28, spread: .23, color: '#C4B5FD', size: 2.2 },
    { id: 'plasma-lance', name: 'PLASMA LANCE', role: 'Piercing focused plasma spear', unlock: 36000, damage: 1.85, cooldown: 1.3, projectiles: 1, speed: 1.65, spread: 0, color: '#F97316', size: 3.6, pierce: 1 },
    { id: 'quantum-array', name: 'QUANTUM ARRAY', role: 'Four synchronized energy emitters', unlock: 42000, damage: 1.18, cooldown: .88, projectiles: 4, speed: 1.34, spread: .16, color: '#818CF8', size: 2.8 },
  ];

  const difficulties = {
    easy: { enemyHealth: .75, enemySpeed: .82, reward: .75 },
    normal: { enemyHealth: 1, enemySpeed: 1, reward: 1 },
    hard: { enemyHealth: 1.4, enemySpeed: 1.15, reward: 1.25 },
    nightmare: { enemyHealth: 2, enemySpeed: 1.3, reward: 1.6 },
  };

  const bosses = [
    'IRON COLOSSUS', 'VOID REAPER', 'OMEGA DESTROYER',
    'NEBULA DEVOURER', 'NEXUS OVERLORD',
  ];

  const modes = [
    {
      id: 'survival', name: 'SURVIVAL', tag: '120 SECOND DEPLOYMENT',
      desc: 'Hold the sector for two minutes. Waves escalate and boss fleets arrive on schedule.',
      unlimited: true, durationMs: 120000, accent: '#F6B84B',
    },
    {
      id: 'time-attack', name: 'TIME ATTACK', tag: '90 SECOND SCORE RUN',
      desc: 'Race the clock for the highest score. Clear waves quickly to earn larger combat bonuses.',
      unlimited: true, durationMs: 90000, scoreMultiplier: 1.25, accent: '#38DDF8',
    },
    {
      id: 'daily', name: 'DAILY OPERATIONS', tag: 'ROTATING SORTIE',
      desc: 'A new 90-second operation rotates its fleet modifier and score bonus each UTC day.',
      unlimited: true, durationMs: 90000, daily: true, accent: '#8B5CF6',
    },
    {
      id: 'endless', name: 'ENDLESS', tag: 'NO EXTRACTION WINDOW',
      desc: 'Fight until your hull fails. Enemy waves keep scaling; your best score is recorded locally.',
      unlimited: true, accent: '#E968FF',
    },
    {
      id: 'boss-rush', name: 'BOSS RUSH', tag: 'FIVE TARGETS',
      desc: 'Take on five named command ships in sequence. Each encounter has escorts and escalating armor.',
      maxWaves: bosses.length, bossRush: true, bosses, accent: '#FF3B73',
    },
    {
      id: 'challenge', name: 'HARDCORE CHALLENGE', tag: 'ONE SHIELD · 1.5× SCORE',
      desc: 'An endless high-risk sortie with one shield segment. Every kill and wave clear is worth 50% more.',
      unlimited: true, playerHealth: 1, scoreMultiplier: 1.5, accent: '#FF8066',
    },
    {
      id: 'practice', name: 'PRACTICE', tag: 'FLIGHT SIMULATOR',
      desc: 'Train movement, aim, and weapon timing against live waves with hull damage disabled.',
      unlimited: true, noDamage: true, accent: '#38DDF8',
    },
  ];

  const dailyRules = [
    { ruleTitle: 'HOT PURSUIT', ruleDesc: 'Enemy craft move 25% faster. Flight records earn 30% bonus score.', enemySpeedMultiplier: 1.25, scoreMultiplier: 1.3, accent: '#FF8066' },
    { ruleTitle: 'ARMORED FLEET', ruleDesc: 'Enemy hulls absorb 25% more damage. Flight records earn 45% bonus score.', enemyHealthMultiplier: 1.25, scoreMultiplier: 1.45, accent: '#F6B84B' },
    { ruleTitle: 'SWARM SIGNAL', ruleDesc: 'Each wave deploys 35% more hostiles. Flight records earn 25% bonus score.', spawnMultiplier: 1.35, scoreMultiplier: 1.25, accent: '#38DDF8' },
    { ruleTitle: 'FRONTLINE PRESSURE', ruleDesc: 'Enemy craft move 15% faster and each wave deploys 15% more hostiles.', enemySpeedMultiplier: 1.15, spawnMultiplier: 1.15, scoreMultiplier: 1.4, accent: '#E968FF' },
  ];

  function getDailyMission(timestamp) {
    const now = Number.isFinite(timestamp) ? timestamp : Date.now();
    const dayNumber = Math.floor(now / 86400000);
    const rule = dailyRules[((dayNumber % dailyRules.length) + dailyRules.length) % dailyRules.length];
    return {
      id: 'daily', name: 'DAILY OPERATIONS', daily: true,
      date: new Date(dayNumber * 86400000).toISOString().slice(0, 10),
      durationMs: 90000, unlimited: true,
      ...rule,
    };
  }

  return Object.freeze({ missions, ships, weapons, difficulties, modes, getDailyMission });
})();

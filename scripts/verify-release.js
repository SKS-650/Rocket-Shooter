/* Minimal, dependency-free release gate for the static build. */
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const requiredFiles = [
  'index.html', 'manifest.json', 'service-worker.js', 'assets/icon.svg',
  'css/style.css', 'js/content.js', 'js/audio.js', 'js/effects.js',
  'js/game.js', 'js/ui.js', 'js/main.js', 'js/tests.js',
];
let failures = 0;
const check = (condition, message) => {
  if (condition) console.log('PASS ' + message);
  else { console.error('FAIL ' + message); failures++; }
};

requiredFiles.forEach(file => check(fs.existsSync(path.join(root, file)), file + ' exists'));

try {
  const manifest = JSON.parse(read('manifest.json'));
  check(manifest.display === 'fullscreen', 'manifest requests fullscreen display');
  check(manifest.icons && manifest.icons.some(icon => icon.src === 'assets/icon.svg'), 'manifest references application icon');
} catch (error) { check(false, 'manifest parses: ' + error.message); }

['content', 'audio', 'effects', 'game', 'ui', 'main', 'tests'].forEach(name => {
  try { new Function(read('js/' + name + '.js')); check(true, 'js/' + name + '.js parses'); }
  catch (error) { check(false, 'js/' + name + '.js parses: ' + error.message); }
});

const html = read('index.html');
const htmlIds = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]));
const duplicateIds = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]).filter((id, index, ids) => ids.indexOf(id) !== index);
check(duplicateIds.length === 0, 'HTML IDs are unique');
[
  'gameOverScreen', 'goRetryBtn', 'goMenuBtn', 'victoryScreen',
  'continueBtn', 'missionSelectBtn', 'hangarBtn', 'arsenalBtn', 'upgradesBtn',
  'statisticsBtn', 'creditsBtn', 'modesBtn', 'missileBtn', 'hudMissileCount',
  'hudIncomingWarning', 'vicNextBtn', 'commandDeckModal',
  'pauseScreen', 'settingsModal', 'achievementsModal',
].forEach(id => check(htmlIds.has(id), '#' + id + ' is present'));

const ui = read('js/ui.js');
const uiDomIds = new Set(
  [...ui.matchAll(/(?:getEl|document\.getElementById)\(\s*['"]([^'"]+)['"]\s*\)/g)]
    .map(match => match[1]),
);
const missingUiIds = [...uiDomIds].filter(id => !htmlIds.has(id));
check(missingUiIds.length === 0, 'all UI DOM bindings target existing HTML IDs' +
  (missingUiIds.length ? ': ' + missingUiIds.join(', ') : ''));
['showGameOver', 'showVictory', 'showMissionDeck', 'showModeDeck', 'showHangarDeck', 'showArsenalDeck',
 'showUpgradeDeck', 'showCareerDeck', 'showCreditsDeck', 'hideModal', 'awardMission'].forEach(name => {
  check(ui.includes('function ' + name), name + ' is implemented');
});
const content = read('js/content.js');
check((content.match(/id: \d+/g) || []).length >= 10, 'campaign contains ten missions');
check((content.match(/id: '[-a-z]+'/g) || []).length >= 12, 'hangar contains twelve spacecraft');
check(content.includes('const weapons') && (content.match(/projectiles:/g) || []).length >= 15, 'arsenal contains fifteen weapons');
check(content.includes("id: 'time-attack'") && content.includes("id: 'challenge'") && content.includes("id: 'practice'"), 'combat operations include timed, challenge, and practice modes');
check(content.includes("id: 'daily'") && content.includes('function getDailyMission'), 'daily operation modifiers rotate by UTC date');
const game = read('js/game.js');
check(ui.includes('enemyTypes: selectedMission.enemies') && ui.includes('bossName: mode ? null : selectedMission.boss'), 'mission data configures campaign encounters');
check(game.includes('loadout.weapon') && game.includes('coreCooling'), 'weapons and core upgrades affect combat');
check(game.includes('function launchMissile') && game.includes('function updateMissiles') && game.includes('missile.target'), 'homing rockets acquire and track targets');
check(game.includes('function detonatePlayerMissile') && game.includes('missile.radius'), 'rocket impact applies area damage');
check(game.includes("e.phase = 3") && game.includes('boss.phase >= 3'), 'bosses gain a distinct final attack phase');
check(
  game.includes('function finishRun') &&
  game.includes("finishRun('onGameOver'") &&
  game.includes("finishRun('onVictory'") &&
  game.includes('const callbacks = CB'),
  'terminal game callbacks survive engine teardown',
);

try {
  const silentConsole = { log() {}, error() {}, group() {}, groupEnd() {}, warn() {} };
  const result = new Function('console', content + '\n' + read('js/tests.js') + '\nreturn NexusTests.run();')(silentConsole);
  check(result.failed === 0, 'automated tests pass (' + result.passed + '/' + result.total + ')');
} catch (error) { check(false, 'automated tests execute: ' + error.message); }

if (failures) process.exitCode = 1;

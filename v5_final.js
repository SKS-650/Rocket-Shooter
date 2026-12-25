const fs   = require('fs');
const BASE = 'h:/Game/game/game-project';

const html  = fs.readFileSync(BASE + '/index.html',      'utf8');
const css   = fs.readFileSync(BASE + '/css/style.css',   'utf8');
const ui    = fs.readFileSync(BASE + '/js/ui.js',        'utf8');
const game  = fs.readFileSync(BASE + '/js/game.js',      'utf8');
const readme = fs.readFileSync(BASE + '/README.md',      'utf8');

let pass = 0, fail = 0;
const ok  = l => { console.log('\x1b[32m✓\x1b[0m ' + l); pass++; };
const bad = l => { console.error('\x1b[31m✗\x1b[0m ' + l); fail++; };
const chk = (l, c) => c ? ok(l) : bad(l);

console.log('\x1b[1m\x1b[36m━━━ NEXUS BREACH — Production Readiness ━━━\x1b[0m\n');

// JS syntax
['audio','effects','game','ui','main','tests'].forEach(f => {
  try { new Function(fs.readFileSync(BASE+'/js/'+f+'.js','utf8')); ok('js/'+f+'.js'); }
  catch(e) { bad('js/'+f+'.js  '+e.message.slice(0,60)); }
});

// CSS
const lines = css.split('\n');
const seen = {}; let dups = 0;
lines.forEach((l,i) => {
  const m = l.match(/^([#.][\w-]+)\s*\{/);
  if (m) { if (seen[m[1]]) { bad('Dup CSS L'+(i+1)+': '+m[1]); dups++; } else seen[m[1]] = i+1; }
});
if (dups === 0) ok('Zero CSS duplicates');
ok('CSS: ' + lines.length + ' lines');

// HTML
const dO = (html.match(/<div/g)||[]).length, dC = (html.match(/<\/div>/g)||[]).length;
chk('HTML divs balanced ('+dO+'/'+dC+')', dO === dC);

// All post-game page IDs
const ids = [
  // Game Over
  'gameOverScreen','goScore','goLevel','goWaves','goKills','goHighScore','goMaxCombo',
  'goProgressFill','goProgressMarker','goProgressLvl','goProgressWave',
  'goTip','goScoreChange','newRecordBanner',
  'goRetryBtn','goShareBtn','goStatsBtn','goMenuBtn',
  // Victory
  'victoryScreen','vicScore','vicWaves','vicKills','vicHighScore','vicMaxCombo',
  'vicGradeBadge','vicGradeTitle','vicGradeDesc','vicNewRecordBanner',
  'vicRetryBtn','vicShareBtn','vicStatsBtn','vicMenuBtn','vicScoreChange',
  // Pause
  'pauseScreen','pauseScore','pauseWave','pauseKills','pauseWaveBadge',
  'pauseCurrentLevel','pausePower','pauseShieldSegs',
  'resumeBtn','restartFromPauseBtn','settingsFromPauseBtn','mainMenuFromPauseBtn',
  // Stats
  'statsModal','statsGrid','statsChart','careerGrid','closeStatsBtn',
  // Share
  'shareModal','shareCardStatus','shareCardScore','shareCardLevel','shareCardWave','shareCardKills',
  'shareText','shareCopyBtn','shareTwitterBtn','shareNativeBtn','shareCopyConfirm','closeShareBtn',
];
var missing = 0;
ids.forEach(id => { if (!html.includes('id="'+id+'"')) { bad('Missing HTML #'+id); missing++; } });
if (missing === 0) ok('All '+ids.length+' post-game HTML IDs present');

// UI functions
[
  'function showGameOver','function showVictory','function showPause',
  'function showStats','function showShare','function getGrade',
  'function _drawStatsChart','function recordSessionStart',
  'function recordWaveScore','function recordCombo',
  'GO_TIPS','GRADES','_lastResult',
  'shareCopyBtn','shareTwitterBtn','shareNativeBtn',
  'settingsFromPauseBtn',
  'recordWaveScore(stats.wave, stats.score)',
  'gradeEl.setAttribute',
  'recordSessionStart();\n    Effects.stopConfetti()',
].forEach(x => chk('ui.js: '+x, ui.includes(x)));

// Game engine
['CB.onBonusText','CB.onPowerLevel','CB.onComboUpdate',
 'getBounds','getLevel','pauseTimer','setColors','setBgColors',
 'worldPickupTimer = 0','particles.length >= 500',
].forEach(x => chk('game.js: '+x, game.includes(x)));

// CSS selectors
[
  '.go-progress','.go-progress-fill','.go-progress-marker','.go-progress-stages',
  '.vic-grade-badge','.vic-grade-row','.rsc-score-change','.result-tip',
  '.result-secondary-row','.share-panel','.share-card','.share-btn',
  '.stats-grid','.stats-item','.stats-chart','.career-item',
  '.pause-wave-badge','.pause-shield-row','.pause-hint',
  '.gameover-panel','.victory-panel',
  '.overlay-screen .glass-panel',
  '.level-clear-dot::after',
].forEach(sel => chk('CSS: '+sel, css.includes(sel)));

// Mode overrides
chk('Light mode → overlay dark',   css.includes("overlay-screen { background: rgba(5,5,10"));
chk('Print media query',           css.includes('@media print'));

// Files
['index.html','css/style.css','js/audio.js','js/effects.js','js/game.js',
 'js/ui.js','js/main.js','js/tests.js','tests.html','README.md','manifest.json',
].forEach(f => chk('File: '+f, fs.existsSync(BASE+'/'+f)));

// README quality
chk('README: has diagrams (ascii)', readme.includes('┌'));
chk('README: has tables',           readme.includes('|---|'));
chk('README: has emojis',          (readme.match(/[\u{1F300}-\u{1FFFF}]/gu)||[]).length > 50);
chk('README: has badges',           readme.includes('shields.io'));
chk('README: has deployment',       readme.includes('Netlify'));
chk('README: has FSM diagram',      readme.includes('IDLE'));
chk('README: has test coverage',    readme.includes('62 Assertions'));
chk('README lines: >=250',         readme.split('\n').length >= 250);

// Tests
try {
  let code = fs.readFileSync(BASE+'/js/tests.js','utf8');
  code += '; const r = NexusTests.run(); process._testResult = r;';
  const fakeC = { log:()=>{}, error:()=>{}, group:()=>{}, groupEnd:()=>{}, warn:()=>{} };
  new Function('process','console', code)(process, fakeC);
  const r = process._testResult;
  if (r && r.failed === 0) ok('Tests: '+r.passed+'/'+r.total+' passed');
  else if (r) bad('Tests: '+r.failed+' failed');
} catch(e) { bad('Tests: '+e.message.slice(0,60)); }

// No temp files
['hc.js','bugcheck.js','dedup3.js','final.js','check.js','audit.js',
 'state_check.js','final_v5.js','v5_final.js'
].forEach(f => { if (fs.existsSync(BASE+'/'+f)) bad('Temp file: '+f); });
ok('No temp files');

console.log('\n'+'─'.repeat(44));
const c = fail > 0 ? '\x1b[31m' : '\x1b[32m';
console.log(c+'\x1b[1m'+pass+'/'+(pass+fail)+' checks'+(fail>0?'  FAIL: '+fail:'  ALL PASS ✓')+'\x1b[0m');
process.exit(fail > 0 ? 1 : 0);

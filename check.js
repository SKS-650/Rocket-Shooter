const fs = require('fs'), B = 'h:/Game/game/game-project';
const css = fs.readFileSync(B+'/css/style.css','utf8');
const lines = css.split('\n');
const seen = {}, dups = [];
lines.forEach((l,i) => {
  const m = l.match(/^([#.][\w-]+)\s*\{/);
  if (m) { if (seen[m[1]]) dups.push({sel:m[1],line:i+1,first:seen[m[1]]}); else seen[m[1]] = i+1; }
});
console.log('CSS dups:', dups.length);
dups.forEach(d => console.log('  DUP L'+d.line+' (first L'+d.first+'): '+d.sel));
console.log('CSS lines:', lines.length);
['audio','effects','game','ui','main'].forEach(f => {
  try { new Function(fs.readFileSync(B+'/js/'+f+'.js','utf8')); console.log('OK '+f); }
  catch(e) { console.error('FAIL '+f+': '+e.message.slice(0,60)); }
});

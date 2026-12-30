// The working day of a store: one station after the other, from the backup to the critic. See docs/workday.md
//   npm run work                       where you are, what this station asks, what is still missing
//   npm run work -- round --saw "..." --did "..." --pic .screens/x.png      one round: look, repair, look again. At least three for each station
//   npm run work -- tick 2 "how I know that this point is right"             one for each of the four points
//   npm run work -- done               closes the station when its time, rounds and points are complete AND its gate opens (scripts/gate.mjs)
//   npm run work -- site https://TEST-ADDRESS [--with "preview_theme_id=123"] [--login state.json]      where the gates look
//   npm run work -- park "what only the owner can give"      this station waits, you go on with the next one. "back STATION" takes it up again
//   npm run work -- only header,footer --owner "his words"                   a small job in a finished store: only these stations
//   npm run work -- state              short list for the final check
// Time counts only while you work: the minutes between two entries, at most twelve for one gap. Waiting adds nothing.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { readJson, root } from './lib.mjs';
const plan = readJson('work-plan.json'), file = `${root}WORK.json`, GAP = 12, FULL = 8 * 60, now = Date.now();
const PAPER = ['backup', 'research', 'products', 'design']; // desk stations: their gate reads files. All others open the store
const ON = 'GO ON NOW with the next step. The owner may be offline: do not ask, do not wait, do not end your turn while a station is open.';
const fresh = { started: new Date(now).toISOString(), only: null, owner: null, at: plan[0].id, stations: {} };
const w = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : fresh, save = () => writeFileSync(file, JSON.stringify(w, null, 1) + '\n');
const list = () => (w.only ? plan.filter((s) => w.only.includes(s.id)) : plan);
const arg = (n) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? (process.argv[i + 1] ?? '').trim() : ''; }, cmd = process.argv[2] ?? 'show';
const of = (id) => (w.stations[id] ??= { opened: new Date(now).toISOString(), log: [now], rounds: [], ticks: {}, done: null });
const minutes = (s) => s.log.slice(1).reduce((n, t, i) => n + Math.min(GAP, (t - s.log[i]) / 60000), 0);
const key = (t) => t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const total = () => Math.round(Object.values(w.stations).reduce((n, s) => n + minutes(s), 0));
const missing = (p) => {
  const s = of(p.id), out = [], m = minutes(s);
  if (m < p.minutes) out.push(`${Math.ceil(p.minutes - m)} more minutes of work on this station (${Math.floor(m)} of ${p.minutes})`);
  if (s.rounds.length < 3) out.push(`${3 - s.rounds.length} more rounds of look, repair, look again`);
  if (p.pic && !s.rounds.some((r) => r.changed)) out.push('a round in which something became better. If you find nothing, compare with the best competitor');
  p.do.forEach((d, i) => { if (!s.ticks[i + 1]) out.push(`point ${i + 1}: ${d}`); });
  if (p.id === 'base' && !w.site) out.push('the test address: npm run work -- site https://...');
  if (p.id === 'critic' && !w.only && total() < FULL) out.push(`the whole store took ${Math.floor(total() / 60)} h ${total() % 60} min. Under 8 hours something was skipped: go back to the weakest page`);
  return out;
};
const here = plan.find((s) => s.id === w.at) ?? list()[0];
const next = () => list().find((s) => !w.stations[s.id]?.done && !w.stations[s.id]?.parked) ?? null;
const waiting = () => list().filter((s) => w.stations[s.id]?.parked && !w.stations[s.id].done);
const show = () => {
  const p = next(); if (!p && waiting().length) { console.log(`ONLY PARKED STATIONS ARE LEFT (${Math.floor(total() / 60)} h ${total() % 60} min of work):`); waiting().forEach((s) => console.log(`  - ${s.id}: waits for ${w.stations[s.id].parked.why}`)); console.log('Look whether the answer is there. If yes: npm run work -- back STATION. If not, send the owner ONE message with all of these points and say that everything else is done.'); return; }
  if (!p) { console.log(`ALL ${list().length} STATIONS DONE, ${Math.floor(total() / 60)} h ${total() % 60} min of work. Now: npm run score, npm run final -- URL`); return; }
  w.at = p.id; of(p.id); save();
  const all = list(); console.log(`STATION ${all.indexOf(p) + 1} of ${all.length}: ${p.name.toUpperCase()}   (worked so far: ${Math.floor(total() / 60)} h ${total() % 60} min)`);
  p.do.forEach((d, i) => console.log(`  ${w.stations[p.id].ticks[i + 1] ? 'x' : ' '} ${i + 1}. ${d}`));
  console.log(`MISSING\n  - ${missing(p).filter((x) => !/^point/.test(x)).join('\n  - ') || 'nothing but the open points above'}`);
  console.log(`GATE  "done" ${PAPER.includes(p.id) ? 'checks what this station left in the folder' : `opens ${w.site ?? 'the test address (not set yet: npm run work -- site https://...)'} and checks this part by itself`}`);
  console.log(ON);
};
if (cmd === 'show') show();
else if (cmd === 'site') {
  const u = process.argv[3]; if (!/^https?:\/\//.test(u ?? '')) { console.error('Use: npm run work -- site https://TEST-ADDRESS'); process.exit(1); }
  w.site = u; w.siteWith = process.argv.slice(4); save(); console.log(`Every gate opens ${u} from now on.`); show();
} else if (cmd === 'park') {
  const s = of(here.id), why = (process.argv[3] ?? '').trim();
  if (why.length < 15) { console.error('Use: npm run work -- park "which fact or permission only the owner can give"'); process.exit(1); }
  if (!s.rounds.length) { console.error('NOT PARKED  do one round first. What does not need the owner can be finished now.'); process.exit(1); }
  s.parked = { why, at: new Date(now).toISOString() }; s.log.push(now); save(); console.log(`PARKED  ${here.name}: ${why}\n`); show();
} else if (cmd === 'back') {
  const s = w.stations[process.argv[3]]; if (!s?.parked) { console.error(`Parked: ${waiting().map((x) => x.id).join(', ') || 'none'}`); process.exit(1); }
  delete s.parked; s.log.push(now); w.at = process.argv[3]; save(); show();
} else if (cmd === 'only') {
  const ids = (process.argv[3] ?? '').split(',').filter(Boolean), odd = ids.filter((x) => !plan.some((s) => s.id === x));
  if (!ids.length || odd.length || arg('owner').length < 12) { console.error(`Use: npm run work -- only ${plan.slice(4, 6).map((s) => s.id).join(',')} --owner "the words in which the owner asked for this small job"\nStations: ${plan.map((s) => s.id).join(', ')}${odd.length ? `\nUnknown: ${odd.join(', ')}` : ''}`); process.exit(1); }
  w.stations = Object.fromEntries(Object.entries(w.stations).filter(([k]) => ![...ids, 'links', 'critic'].includes(k))); // a new job proves its stations again
  w.only = [...new Set([...ids, 'links', 'critic'])]; w.owner = arg('owner'); w.at = w.only[0]; save(); show();
} else if (cmd === 'round') {
  const s = of(here.id), saw = arg('saw'), did = arg('did'), pic = arg('pic'), bad = [], nothing = /^(nothing|no change|none|ok|fine|all good)\b/i.test(did);
  if (saw.length < 40) bad.push('--saw: say in a full sentence what you saw, with the page and the place');
  if (did.length < (nothing ? 2 : 25)) bad.push('--did: say what you changed, or "nothing" with the reason');
  if (s.rounds.some((r) => key(r.saw) === key(saw) || (!nothing && key(r.did) === key(did)))) bad.push('this round says the same as an earlier one');
  let print = null;
  if (here.pic) { const f = pic && (pic.startsWith('/') ? pic : root + pic); if (!f || !existsSync(f)) bad.push('--pic: the picture you looked at, such as .screens/phone-home.png'); else if (statSync(f).mtimeMs < new Date(s.opened)) bad.push(`${pic} is older than this station. Take a new picture`); else { print = createHash('sha1').update(readFileSync(f)).digest('hex'); if (!nothing && s.rounds.some((r) => r.print === print)) bad.push('the same picture as in an earlier round: either the change is not visible, or the picture is old'); } }
  if (bad.length) { bad.forEach((x) => console.error(`NOT COUNTED  ${x}`)); process.exit(1); }
  s.rounds.push({ at: new Date(now).toISOString(), saw, did, pic: pic || null, print, changed: !nothing }); s.log.push(now); save(); console.log(`ROUND ${s.rounds.length} of station "${here.name}" is written down.`); show();
} else if (cmd === 'tick') {
  const s = of(here.id), n = Number(process.argv[3]), how = (process.argv[4] ?? '').trim();
  if (!here.do[n - 1] || how.length < 25) { console.error(`Use: npm run work -- tick 1..${here.do.length} "how you know it: what you opened, what stood there"`); process.exit(1); }
  if (Object.entries(s.ticks).some(([k, v]) => Number(k) !== n && key(v) === key(how))) { console.error('NOT COUNTED  the same words as for another point'); process.exit(1); }
  s.ticks[n] = how; s.log.push(now); save(); show();
} else if (cmd === 'done') {
  const s = of(here.id); s.log.push(now); const open = missing(here);
  if (open.length) { save(); console.log(`NOT DONE  ${here.name}`); open.forEach((x) => console.log(`  - ${x}`)); console.log('Use the time: open the page again on the other device, read every word, look at the best competitor, then write the next round.'); process.exit(1); }
  if (!(w.only && here.id === 'critic')) { // a small job does not need the final check of the whole store
    if (!w.site && !PAPER.includes(here.id)) { save(); console.log('NOT DONE  the gate does not know where to look: npm run work -- site https://TEST-ADDRESS'); process.exit(1); }
    const g = spawnSync(process.execPath, ['scripts/gate.mjs', here.id, w.site ?? '', ...(w.siteWith ?? [])], { cwd: root, encoding: 'utf8', maxBuffer: 1e8 }), said = `${g.stdout}${g.stderr}`.trim();
    s.gate = { at: new Date().toISOString(), open: g.status === 0, tries: (s.gate?.tries ?? 0) + 1 };
    if (g.status) { s.log.push(Date.now()); save(); console.log(`NOT DONE  the gate of "${here.name}" is closed\n${said || 'the gate could not run'}\nRepair the cause, put it on the test place, write a round, then "done" again. Never change the gate.`); process.exit(1); }
    console.log(`GATE OPEN  ${here.name}`);
  }
  s.done = new Date(now).toISOString(); save(); console.log(`DONE  ${here.name}, ${Math.floor(minutes(s))} minutes, ${s.rounds.length} rounds.\n`); show();
} else if (cmd === 'state') {
  const open = list().filter((s) => !w.stations[s.id]?.done);
  open.forEach((s) => console.log(`${s.name}: ${w.stations[s.id]?.parked ? `waits for ${w.stations[s.id].parked.why}` : w.stations[s.id] ? 'started, not finished' : 'not started'}`));
  if (!open.length) console.log(`all ${list().length} stations done in ${Math.floor(total() / 60)} h ${total() % 60} min${w.only ? ` (small job: "${w.owner}")` : ''}`);
  process.exit(open.length ? 1 : 0);
} else { console.error('Unknown word. See the top of scripts/work.mjs'); process.exit(1); }

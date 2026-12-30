// npm run score   one number out of 100, what costs points, and whether to stop or do another round
import { existsSync, readFileSync, statSync } from 'node:fs';
import { remember, tooSimilar } from './design-log.mjs';
import { buildId, readConfig, readJson, root } from './lib.mjs';
const TARGET = 95, FLOOR = 90, MIN_ROUNDS = 5, MAX_ROUNDS = 12;
const id = buildId(), c = readConfig();
const report = (n) => { const f = `${root}.report/${n}.json`; if (!existsSync(f)) return { missing: true }; const r = JSON.parse(readFileSync(f, 'utf8')); return r.build === id ? r : { stale: true }; };
const lines = [], next = [];
const part = (name, max, lost, why = []) => { const got = Math.max(0, Math.round((max - lost) * 10) / 10); lines.push([name, got, max]); if (got < max) next.push([max - got, name, why]); return got; };
// Research comes first: a design made without looking at the market cannot be finished.
const research = existsSync(`${root}research.json`) ? readJson('research.json') : {};
const gaps = [];
const full = (o, ks) => ks.every((k) => String(o?.[k] ?? '').trim().length >= 20);
const rivals = (research.competitors ?? []).filter((x) => /^https?:\/\//.test(x.url ?? '') && full(x, ['firstScreen', 'productPage', 'doesWell', 'missing', 'weDoBetter']));
if (rivals.filter((x) => x.small === true).length < 3) gaps.push('at least 3 of the competitors must be small independent stores, marked "small": true (research.json)');
if ((research.mustHave ?? []).length < 5) gaps.push('list at least 5 things that most of the competitors offer and buyers expect, and where this store has each ("mustHave" in research.json)');
if (new Set(rivals.map((x) => new URL(x.url).host)).size < 5) gaps.push(`study 5 competitors, ${rivals.length} complete so far (research.json, see docs/content.md)`);
if ((research.references ?? []).filter((x) => /^https?:\/\//.test(x.url ?? '') && full(x, ['idea', 'howWeUseIt'])).length < 3) gaps.push('write down 3 design references (research.json, see docs/inspiration.md)');
if ((research.buyerQuestions ?? []).length < 10) gaps.push('collect 10 real buyer questions and where you found them (research.json)');
if (!full(research.client ?? {}, ['wants', 'hates', 'compares'])) gaps.push('write what this client will look at first, what would disappoint him, and which store he compares with ("client": {"wants", "hates", "compares"} in research.json, docs/analysis.md)');
const ways = (research.directions ?? []).filter((x) => full(x, ['idea', 'why']));
if (ways.length < 3 || ways.filter((x) => x.chosen === true).length !== 1) gaps.push('sketch 3 different design directions and choose one ("directions" in research.json: idea, why, and "chosen": true on one)');
if ((research.decisions ?? []).filter((x) => full(x, ['decision', 'because'])).length < 5) gaps.push('write 5 design decisions, each with what you saw that led to it ("decisions" in research.json)');
const run = (r, cmd) => (r.missing ? `run "${cmd}" first` : `the site changed since the last test: build, then run "${cmd}" again`);

const site = report('verify'), ui = report('ui'), launch = report('launch');
let total = 0;
total += part('Links, pages, feed', 12, site.errors ? site.errors.length * 3 : 12, site.errors ?? [run(site, 'npm run verify')]);
total += part('Buttons, cart, contrast', 8, ui.errors ? ui.errors.length * 2 : 8, ui.errors ?? [run(ui, 'npm run verify:ui')]);
total += part('Google rules and facts', 12, launch.fix ? launch.fix.length * 2 : 12, launch.fix ?? [run(launch, 'npm run check:launch')]);
const content = [];
if ((c.copy.guides ?? []).length < 1) content.push('write at least one buying guide (copy.guides)');
if ((c.copy.faq ?? []).length < 6) content.push('answer at least 6 product questions (copy.faq)');
if ((c.copy.info ?? []).length < 2) content.push('add at least two picture-and-text blocks that explain something useful (copy.info)');
if (site.withoutIntro?.length) content.push(`category pages without an introduction: ${site.withoutIntro.join(', ')} (copy.categoryIntros)`);
if ((c.copy.about ?? []).join(' ').split(/\s+/).length < 80) content.push('the About text is under 80 words (copy.about)');
const size = (t) => String(t ?? '').split(/\s+/).filter(Boolean).length;
if ((c.copy.guides ?? []).length && !c.copy.guides.some((g) => size(g.sections?.map((x) => x.body).join(' ')) >= 250)) content.push('the longest buying guide has under 250 words. Answer one question completely, with numbers and an example');
if ((c.copy.faq ?? []).some((f) => size(f.a) < 8)) content.push('an answer in copy.faq has under 8 words. Answer so that nobody has to write to the store');
const goods = report('products'), bare = (goods.thin ?? []).length;
if (goods.count && bare > goods.count * 0.2) content.push(`${bare} of ${goods.count} products have a text under 200 characters. Write them in products.fixes from what the photos and options prove (docs/copywriting.md)`);
total += part('Content', 10, content.length * 2, content);
total += part('SEO', 8, site.seo ? site.seo.length * 2 : 8, site.seo ?? [run(site, 'npm run verify')]);

const d = ui.pages?.desktop, m = ui.pages?.phone, speed = [], look = [];
if (d && m) {
  if (ui.heavy?.length) speed.push([3, ui.heavy.join('; ')]);
  if (m.lcpMs > 2500) speed.push([2, `largest photo appears after ${m.lcpMs} ms on a phone, limit 2500: make the first photo smaller`]);
  if (Math.max(m.cls, d.cls) > 0.1) speed.push([2, `page jumps while loading (CLS ${Math.max(m.cls, d.cls)}), limit 0.1`]);
  if (d.firstScreenPhotos < 0.25) look.push([3, `photos cover ${Math.round(d.firstScreenPhotos * 100)}% of the first desktop screen, aim for 25% or more`]);
  if (d.headingRatio < 3.5) look.push([3, `the main heading is ${d.headingRatio} times the text size, aim for 3.5 or more`]);
  if (d.softPhotos.length) look.push([3, `photos shown larger than they are: ${d.softPhotos.slice(0, 3).join('; ')}`]);
  if (d.repeated.length > 1) look.push([3, `the same product appears in several home sections: ${d.repeated.join(', ')}`]);
  if (d.sections < 6 || d.shapes < 5) look.push([3, `${d.sections} home sections with ${d.shapes} different shapes, aim for 6 and 5`]);
}
const sum = (a) => a.reduce((n, x) => n + x[0], 0);
total += part('Speed', 7, d ? sum(speed) : 7, d ? speed.map((x) => x[1]) : [run(ui, 'npm run verify:ui')]);
total += part('Design, measured', 13, d ? sum(look) : 13, d ? look.map((x) => x[1]) : [run(ui, 'npm run verify:ui')]);

// Thirty rules from published research on how people shop. Each is checked on the finished pages.
const asked = readJson('ux-rules.json'), walk = existsSync(`${root}ux-review.json`) ? readJson('ux-review.json') : {}, ux = [];
let miss = 0;
if (walk.build !== id) ux.push(`check the ${asked.length} rules in ux-rules.json on the pictures and in the browser, then write ux-review.json with "build": "${id}" (docs/ux-rules.md)`);
else for (const { page, id: k, rule } of asked) { const a = walk.rules?.[`${page}.${k}`]; if (!a || (a.where ?? '').length < 15) { miss++; ux.push(`${page}.${k} is not answered with "ok" and "where" you saw it: ${rule}`); } else if (a.ok === false) { miss++; ux.push(`${page}.${k}: ${rule}. You saw: ${a.where}`); } }
total += part('How it is to shop here', 10, walk.build !== id ? 10 : miss * 1.5, ux);

const keys = ['firstScreen', 'photos', 'type', 'color', 'rhythm', 'buying'];
const written = existsSync(`${root}design-review.json`) ? readJson('design-review.json').rounds ?? [] : [];
// A round counts only when the design really changed since the one before.
const rounds = written.filter((r, i) => r.build && r.build !== written[i - 1]?.build);
const last = written.at(-1), bad = [];
if (!last) bad.push('write round 1 in design-review.json (see docs/score.md)');
else {
  if (last.build !== id) bad.push(`the last review is for an older design: look at the new pictures and add a round with "build": "${id}"`);
  for (const k of keys) { const v = last.scores?.[k]; if (!(v?.points >= 1 && v.points <= 5) || (v?.why ?? '').length < 25) bad.push(`scores.${k} needs points from 1 to 5 and a "why" that names what is visible in the picture`); }
  if (!Array.isArray(last.weakest) || last.weakest.length < 3 || last.weakest.some((w) => String(w).length < 15)) bad.push('"weakest" must name the three weakest things you see. There are always three');
  for (const p of last.pictures ?? []) if (!existsSync(`${root}${p}`) || statSync(`${root}${p}`).size < 5000) bad.push(`picture ${p} does not exist`);
  if (!(last.pictures?.length >= 4)) bad.push('list at least 4 pictures you looked at: home and product page, phone and desktop');
}
if (last && !bad.length && ((last.clientWouldAsk ?? []).length < 5 || last.clientWouldAsk.some((x) => String(x.answer ?? '').length < 15))) bad.push('add "clientWouldAsk": the five changes this client would ask for when he sees it, each with "ask" and "answer" (what you changed, or why it stays)');
const points = bad.length ? 0 : keys.reduce((n, k) => n + last.scores[k].points, 0);
total += part('Design, judged', 20, 20 - (points / 30) * 20, bad.length ? bad : keys.filter((k) => last.scores[k].points < 5).map((k) => `${k} ${last.scores[k].points}/5: ${last.scores[k].why}`));
total = Math.floor(total);

lines.forEach(([n, g, x]) => console.log(`${String(g).padStart(5)} / ${String(x).padEnd(3)} ${n}`));
console.log(`SCORE ${total} / 100   round ${rounds.length}   build ${id}`);
next.sort((a, b) => b[0] - a[0]).slice(0, 4).forEach(([lost, n, why]) => console.log(`\nNEXT  ${n} (${Math.round(lost * 10) / 10} points)\n${why.slice(0, 6).map((w) => `  - ${w}`).join('\n')}`));
if (launch.owner?.length) console.log(`\nWAITING FOR THE OWNER (costs no points, but the site cannot go live without it)\n${launch.owner.map((x) => `  - ${x}`).join('\n')}`);
if (gaps.length) console.log(`\nRESEARCH IS NOT FINISHED\n${gaps.map((x) => `  - ${x}`).join('\n')}`);
const twins = tooSimilar();
if (twins.length) console.log(`\nEVERY STORE NEEDS ITS OWN LOOK\n${twins.map((x) => `  - ${x}`).join('\n')}`);
const done = total >= TARGET && rounds.length >= MIN_ROUNDS && !gaps.length && !twins.length;
if (done) remember();
if (done) console.log(`\nSTOP: ${total} points after ${rounds.length} rounds. The design is good enough. Now run "npm run final -- https://ADDRESS": hand over only when it prints READY TO SUBMIT.`);
else if (rounds.length >= MAX_ROUNDS) console.log(`\nSTOP: ${MAX_ROUNDS} rounds used. Tell the owner the real score, ${total}, and what holds it back.${total < FLOOR ? ' It is below 90, so do not call it finished.' : ''}`);
else console.log(`\nKEEP GOING: ${total < TARGET ? `the target is ${TARGET}` : rounds.length < MIN_ROUNDS ? `at least ${MIN_ROUNDS} rounds are needed` : gaps.length ? 'the research is missing' : 'the look is too close to an earlier store'}. Fix the points above, build, test, look at the new pictures, add a round, score again. Do not hand over yet.`);
process.exit(done ? 0 : 1);

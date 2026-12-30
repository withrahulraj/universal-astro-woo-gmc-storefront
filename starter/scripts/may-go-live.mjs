// npm run golive -- https://the-tested-address
// Run this before a real domain is connected, and only after the owner wrote GO LIVE. It says yes or no.
import { existsSync, readFileSync } from 'node:fs';
import { buildId, identityProblem, readConfig, root } from './lib.mjs';
const c = readConfig(), no = [], id = buildId(), f = `${root}FINAL-CHECK.md`, md = existsSync(f) ? readFileSync(f, 'utf8') : '';
const identity = identityProblem(c); if (identity) no.push(`IDENTITY: ${identity}`);
if (!md) no.push('the final check did not run: npm run final -- https://the-tested-address');
else {
  if (!md.includes(`Build: ${id}`) && !md.includes(`build ${id}`)) no.push('the site changed after the final check. Run it again');
  if (!md.includes('**READY TO SUBMIT**')) no.push(`the final check says "${md.match(/\*\*(.+?)\*\*/)?.[1] ?? 'nothing'}"`);
  if (process.argv[2] && !md.includes(new URL(process.argv[2]).origin)) no.push('the final check was made for another address');
}
no.forEach((x) => console.log(`NO   ${x}`));
console.log(no.length ? '\nDO NOT GO LIVE. "GO LIVE" from the owner allows the step, but it does not replace these. Tell the owner what is missing.' : 'YES. Go live, then run npm run final on the real domain at once.');
process.exit(no.length ? 1 : 0);

// The care symbols of a textile label, next to the store's own care text. Only what the text says, and the text stays.
// Symbols: Tabler Icons, MIT, Copyright (c) 2020-2026 Paweł Kuna. See kit/icons/niche/LICENSE.txt
{
  const art = {
    'wash-hand': '<path d="M3.486 8.965c.168 .02 .34 .033 .514 .035c.79 .009 1.539 -.178 2 -.5c.426 -.296 .777 -.5 1.5 -.5h1" /><path d="M16 8l.615 .034c.552 .067 1.046 .23 1.385 .466c.461 .322 1.21 .509 2 .5c.17 0 .339 -.014 .503 -.034" /><path d="M14 10.5l.586 .578a1.516 1.516 0 0 0 2 0c.476 -.433 .55 -1.112 .176 -1.622l-1.762 -2.456c-.37 -.506 -1.331 -1 -2 -1h-3.117a1 1 0 0 0 -.992 .876l-.499 3.986a3.857 3.857 0 0 0 2.608 4.138a2.28 2.28 0 0 0 3 -2.162v-2.338" /><path d="M3 6l1.721 10.329a2 2 0 0 0 1.973 1.671h10.612a2 2 0 0 0 1.973 -1.671l1.721 -10.329" />',
    'wash-machine': '<path d="M5 5a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2l0 -14" /><path d="M8 14a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" /><path d="M8 6h.01" /><path d="M11 6h.01" /><path d="M14 6h2" /><path d="M8 14c1.333 -.667 2.667 -.667 4 0c1.333 .667 2.667 .667 4 0" />',
    'wash-off': '<path d="M3 6l1.721 10.329a2 2 0 0 0 1.973 1.671h10.612c.208 0 .41 -.032 .6 -.092m1.521 -2.472l1.573 -9.436" /><path d="M3.486 8.965c.168 .02 .34 .033 .514 .035c.79 .009 1.539 -.178 2 -.5c.461 -.32 1.21 -.507 2 -.5m4.92 .919c.428 -.083 .805 -.227 1.08 -.418c.461 -.322 1.21 -.508 2 -.5c.79 -.008 1.539 .178 2 .5c.461 .32 1.21 .508 2 .5c.17 0 .339 -.015 .503 -.035" /><path d="M3 3l18 18" />',
    'wash-dryclean': '<path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" />',
    'wash-dryclean-off': '<path d="M20.048 16.033a9 9 0 0 0 -12.094 -12.075m-2.321 1.682a9 9 0 0 0 12.733 12.723" /><path d="M3 3l18 18" />',
    'bleach-off': '<path d="M5 19h14m1.986 -1.977a2 2 0 0 0 -.146 -.773l-7.1 -12.25a2 2 0 0 0 -3.5 0l-.815 1.405m-1.488 2.568l-4.797 8.277a2 2 0 0 0 1.75 2.75" /><path d="M3 3l18 18" />',
    'wash-tumble-dry': '<path d="M3 6a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v12a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3v-12" /><path d="M6 12a6 6 0 1 0 12 0a6 6 0 1 0 -12 0" />',
    'wash-tumble-off': '<path d="M20.116 20.127a2.99 2.99 0 0 1 -2.116 .873h-12a3 3 0 0 1 -3 -3v-12c0 -.827 .335 -1.576 .877 -2.12m3.123 -.88h11a3 3 0 0 1 3 3v11" /><path d="M17.744 13.74a6 6 0 0 0 -7.486 -7.482m-2.499 1.497a6 6 0 1 0 8.48 8.49" /><path d="M3 3l18 18" />',
    'wash-dry-flat': '<path d="M3 6a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v12a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3v-12" /><path d="M7 12h10" />',
    'wash-dry-hang': '<path d="M3 6a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v12a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3v-12" /><path d="M4 4.01c5.333 5.323 10.667 5.32 16 -.01" />',
    'wash-dry-shade': '<path d="M3 6a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v12a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3v-12" /><path d="M3 11l8 -8" /><path d="M3 17l14 -14" />',
    'ironing-1': '<path d="M9 6h7.459a3 3 0 0 1 2.959 2.507l.577 3.464l.81 4.865a1 1 0 0 1 -.985 1.164h-16.82a7 7 0 0 1 7 -7h9.8" /><path d="M12 15h.01" />',
    'ironing-2': '<path d="M10 15h.01" /><path d="M9 6h7.459a3 3 0 0 1 2.959 2.507l.577 3.464l.81 4.865a1 1 0 0 1 -.985 1.164h-16.82a7 7 0 0 1 7 -7h9.8" /><path d="M14 15h.01" />',
    'ironing-off': '<path d="M10 6h6.459a3 3 0 0 1 2.959 2.507l.577 3.464l.804 4.821l.007 .044m-2.806 1.164h-15a7 7 0 0 1 7 -7h1m4 0h4.8" /><path d="M3 3l18 18" />',
  };
  const no = "(?:do not|don't|don’t|never|no)\\s+(?:use\\s+)?(?:\\w+\\s+)?";
  // Each line: the symbol, its name, what the text must say.
  const rules = [
    ['wash-off', 'Do not wash', `${no}wash`], ['wash-hand', 'Hand wash', 'hand[- ]?wash|wash(?:ed)? by hand'], ['wash-machine', 'Machine wash', 'machine[- ]?wash'],
    ['bleach-off', 'Do not bleach', `${no}bleach`],
    ['wash-tumble-off', 'Do not tumble dry', `${no}(?:machine|tumble)[- ]?dry`], ['wash-tumble-dry', 'Tumble dry', 'tumble[- ]?dry'], ['wash-dry-flat', 'Dry flat', '(?:lay flat to dry|dry (?:it )?flat|flat[- ]dry)'], ['wash-dry-hang', 'Hang to dry', '(?:hang to dry|line[- ]dry|hang[- ]dry|drip[- ]dry)'], ['wash-dry-shade', 'Dry in the shade', 'dry in (?:the )?shade'],
    ['ironing-off', 'Do not iron', `${no}iron`], ['ironing-1', 'Iron at low heat', '(?:cool|low)[- ](?:heat )?iron|iron (?:on|at|with)? ?(?:a )?(?:low|cool)'], ['ironing-2', 'Iron at medium heat', '(?:warm|medium)[- ](?:heat )?iron|iron (?:on|at|with)? ?(?:a )?(?:medium|warm)'],
    ['wash-dryclean-off', 'Do not dry clean', `${no}dry[- ]?clean`], ['wash-dryclean', 'Dry clean', 'dry[- ]?clean'],
  ];
  const opposite = { 'wash-hand': 'wash-off', 'wash-machine': 'wash-off', 'wash-tumble-dry': 'wash-tumble-off', 'ironing-1': 'ironing-off', 'ironing-2': 'ironing-off', 'wash-dryclean': 'wash-dryclean-off' };
  document.querySelectorAll('.pp .pp-part').forEach((part) => {
    const title = part.querySelector('h2')?.textContent ?? '', text = part.querySelector('.pp-text');
    if (!/\bcare\b|wash/i.test(title) || !text || text.querySelector('.pp-care')) return;
    const said = text.textContent.replace(/\s+/g, ' '), hit = new Set();
    for (const [id, , re] of rules) if (new RegExp(`\\b${re}`, 'i').test(said)) hit.add(id);
    // "Do not machine wash" also contains "machine wash", so the opposite wins.
    for (const [yes, not] of Object.entries(opposite)) if (hit.has(not)) hit.delete(yes);
    if (new RegExp(`${no}machine[- ]?wash`, 'i').test(said)) hit.delete('wash-machine');
    if (/hand[- ]?wash|by hand/i.test(said) && !/^\W*(?:do not|never) wash\b/i.test(said)) hit.delete('wash-off');
    if (hit.size < 2) return;
    const ul = document.createElement('ul'); ul.className = 'pp-care';
    ul.innerHTML = rules.filter(([id]) => hit.has(id)).map(([id, name]) => `<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${art[id]}</svg>${name}</li>`).join('');
    text.prepend(ul);
  });
}

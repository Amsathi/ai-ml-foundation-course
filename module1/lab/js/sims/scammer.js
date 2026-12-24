/* Lesson 1.1: hand-written rules against a model that learns, before and after the scammers change their words. */
SIMS.scammer = host => {
  const { h, fill, btn } = UI, G = window.MESSAGES, name = v => (v ? 'Scam' : 'Normal');
  let rules = ['lottery'], week = 0, model = null, labels = {}, retrained = false, last = null;

  const list = h('ul', { class: 'msgs' }, G.train.slice(0, 10).map(([t, y]) => h('li', {}, h('span', {}, t), h('span', { class: 'tag ' + (y ? 'no' : 'ok') }, name(y)))));
  const chips = h('div', { class: 'words' }), word = h('input', { type: 'text', id: 'word', maxlength: 20, autocomplete: 'off', autocapitalize: 'none' });
  const drawRules = () => fill(chips, rules.length ? rules.map(r => btn(r + ' ×', () => { rules = rules.filter(q => q !== r); drawRules(); }, 'chip', { 'aria-label': 'Remove the word ' + r })) : h('p', { class: 'hint' }, 'No words yet, so nothing will be blocked.'));
  const add = ev => {
    ev.preventDefault(); const w = ML.words(word.value); if (!w.length) return;
    w.forEach(x => { if (!rules.includes(x) && rules.length < 12) rules.push(x); }); if (rules.length >= 12) UI.toast('You can use up to 12 words.'); word.value = ''; drawRules();
  };
  const out1 = h('div', { 'aria-live': 'polite' }), out2 = h('div', { 'aria-live': 'polite' }), out3 = h('div', { 'aria-live': 'polite' }), part2 = h('section', { class: 'part', hidden: true }), part3 = h('section', { class: 'part', hidden: true });

  const say = r => `${r.missed} scam${r.missed === 1 ? '' : 's'} got through. ${r.blocked} normal message${r.blocked === 1 ? '' : 's'} blocked.`;
  const box = (title, r) => h('div', { class: 'score' + (r.right / r.total < .75 ? ' low' : '') }, h('h4', {}, title), h('strong', {}, `${r.right} of ${r.total} right`), h('p', {}, say(r)));
  function compare(out, set, when) {
    const a = M1.score(t => !!M1.ruleHit(rules, t), set), b = M1.score(t => model.proba(t)[1] >= .5, set);
    last = { Messages: when, 'My words': rules.join(', ') || 'none', 'My rules': `${a.right} of ${a.total} right`, 'The AI': `${b.right} of ${b.total} right` };
    fill(out, h('div', { class: 'pair' }, box('Your rules', a), box('The AI', b)), h('details', {}, h('summary', {}, 'See every message'), h('ul', { class: 'msgs wide' }, set.map(([t, y], i) => h('li', {}, h('span', {}, `${t} (${name(y).toLowerCase()})`),
      h('span', { class: 'tag ' + (a.out[i] === y ? 'ok' : 'no') }, 'Rules ' + (a.out[i] === y ? '✓' : '✗')), h('span', { class: 'tag ' + (b.out[i] === y ? 'ok' : 'no') }, 'AI ' + (b.out[i] === y ? '✓' : '✗')))))));
  }
  function run1() { if (!retrained) model = M1.trainText(G.train); compare(out1, G.test1, 'Week 1'); week = 1; part2.hidden = false; }
  function run2() { compare(out2, G.test2, retrained ? 'Week 2, after new training' : 'Week 2, new tricks'); part3.hidden = false; }
  function retrain() {
    if (Object.keys(labels).length < G.fresh.length) { UI.toast('Label all ' + G.fresh.length + ' messages first.'); return; }
    const wrong = G.fresh.filter((m, i) => labels[i] !== m[1]).length;
    model = M1.trainText([...G.train, ...G.fresh.map((m, i) => [m[0], labels[i]])]); retrained = true;
    const box3 = h('div', {}); fill(out3, h('p', { class: wrong ? 'warn' : 'good' }, wrong ? `You labelled ${wrong} of ${G.fresh.length} differently from the answer key. The AI learned your mistakes too. Change a label and train again to compare.` : 'All your labels match the answer key. Good labels make a good model.'), box3);
    compare(box3, G.test2, 'Week 2, after new training');
  }

  fill(part2, h('h3', {}, 'Week 2: the scammers change their words'), h('p', {}, 'The same rules and the same AI now face 16 new messages. Some use odd spellings such as "l0ttery". Others are new stories about blocked cards, parcels and the police.'), h('div', { class: 'row' }, btn('Test both on week 2', run2, 'main')), out2);
  fill(part3, h('h3', {}, 'Teach the AI the new tricks'), h('p', {}, `Label these ${G.fresh.length} new messages. You may also add words to your rules above.`),
    h('ul', { class: 'msgs' }, G.fresh.map(([t], i) => h('li', {}, h('span', {}, t), UI.seg({ label: t, options: [[1, 'Scam'], [0, 'Normal']], on: v => { labels[i] = v; } }).el))), h('div', { class: 'row' }, btn('Train the AI again and test', retrain, 'main')), out3);
  host.append(
    h('section', {}, h('h3', {}, 'Week 1: read the inbox'), h('p', {}, 'Look for words that appear in scams but not in normal messages.'), h('br'), list),
    h('section', { class: 'part' }, h('h3', {}, 'Write your rules'), h('p', {}, 'A message is blocked if it contains any word on your list.'),
      h('form', { class: 'field', onsubmit: add }, h('label', { for: 'word' }, 'Add a word'), h('div', { class: 'add' }, word, h('button', { class: 'btn' }, 'Add'))), chips,
      UI.badge('real', `The AI trains in your browser on ${G.train.length} labelled messages. Nobody gives it any rules. All the messages are made up for practice.`),
      h('div', { class: 'row' }, btn('Train the AI and test both', run1, 'main')), out1), part2, part3);
  drawRules();
  return { observe: () => last && { row: last }, get missing() { return week ? '' : 'Press "Train the AI and test both" first.'; } };
};

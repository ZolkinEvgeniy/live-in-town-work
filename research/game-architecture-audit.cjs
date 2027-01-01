// Итоговый аудит Live in Town · 11206d7. Опыт с выпуском всегда идёт на временной копии.
// node game-architecture-audit.cjs [--bench] из папки research, соседний репозиторий live-in-town.
'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const game = require('node:module').createRequire(path.resolve(__dirname, '../../live-in-town/package.json'));
const {town: M, root} = game('./tools/project');
const {workspace} = game('./tools/author');
const A = game('./apps/editor/author-model');
const O = game('./apps/editor/town-operations');
const Stories = game('./apps/editor/town-story-operations');
const P = game('./apps/editor/town-publishing');
const E = game('./apps/game/town-engine');
const Links = game('./apps/editor/town-story-links');
const Order = game('./apps/editor/town-story-order');
const Catalog = game('./apps/game/learning-catalog');
const copy = structuredClone;
const get = M.byId;
const quest = (town, id) => get(town.quests, id);
const live = workspace().load().live;
const init = () => A.initial(copy(live), copy(live.town));
const critical = state => A.inspect(state, live).filter(i => i.level === 'critical');
const log = (label, data) => console.log(label, JSON.stringify(data));

function baseline() {
  const state = init();
  const {town, dictionary} = state;
  const lines = A.sources(town);
  const linked = dictionary.examples.filter(e => e.source);
  const marked = new Set(linked.map(e => A.sourceId(e.source)));
  const cross = Links.analyze(town).links.filter(l =>
    !l.from.test && l.to.group && l.from.group && l.to.group !== l.from.group);
  log('База', {
    stories: town.groups.length, quests: town.quests.length, facts: town.quests.filter(q => q.mode === 'fact').length,
    scenes: town.scenes.length, people: town.people.length, placements: town.people.flatMap(t => t.placements).length,
    results: M.storyResults(town).length, cross: cross.length, crossResults: cross.filter(l => l.to.type === 'results').length,
    entries: dictionary.entries.length, meanings: dictionary.meanings.length, examples: dictionary.examples.length,
    sources: lines.length, marked: marked.size, linked: linked.length, rehearsal: lines.filter(l => l.rehearsal).length,
    coverage: town.groups.map(g => {
      const own = lines.filter(l => l.group === g.id);
      return [g.id, own.filter(l => marked.has(l.id)).length, own.length];
    }),
    issues: A.inspect(state).map(i => [i.level, i.key])
  });
  for (const id of [52, 42]) {
    const draft = init();
    draft.town.quests = draft.town.quests.filter(q => q.id !== id);
    const impact = A.removalImpact(live.town, draft.town, draft.dictionary);
    log('Снять №' + id, {
      lost: impact.lost.length, presets: impact.presets.length, sources: impact.sources.length,
      examples: linked.filter(e => e.source.kind === 'quest' && e.source.id === id).length,
      critical: critical(draft).length
    });
  }
  answer56(town).en = 'Is there cinnamon here?';
  log('Замена №56, критических замечаний', critical(state).length);
  const draft = init();
  for (const field of ['goals', 'dialogWhen']) {
    const change = {id: 'g', type: 'quest', key: 53, field, value: quest(draft.town, 53)[field]};
    try {
      A.compare(draft, {p: {dependencies: [], changes: [change]}});
      log('Импорт поля прошёл сравнение', field);
    } catch (error) {
      log('Сравнение пакета', error.message);
    }
  }
}
function answer56(town) {
  return get(get(quest(town, 42).dialog.nodes, 136).answers, 56).phrase;
}

function isolated(name, test) {
  console.log('\n' + name);
  const temp = fs.realpathSync(os.tmpdir());
  const dir = fs.mkdtempSync(path.join(temp, 'lt-final-audit-'));
  try {
    for (const file of ['town.json', 'dictionary/nina.json', 'training/nina.json']) {
      const dest = path.join(dir, 'content', file);
      fs.mkdirSync(path.dirname(dest), {recursive: true});
      fs.copyFileSync(path.join(root, 'content', file), dest);
    }
    const server = workspace(dir);
    const start = server.load().live;
    let state = A.initial(start, start.town);
    function save(story) {
      const {revision, base} = server.load();
      if (!server.save({state: copy(state), base, revision, story, publish: false})) throw Error('Конфликт версий');
      const data = server.load();
      state = data.saved.state;
      return data;
    }
    function review(id) {
      const act = action => save({action, id, continuation: {kind: 'old'}});
      act('testing');
      act('ready');
      return () => act('publish').live;
    }
    test({get state() { return state; }, save, review});
  } catch (error) {
    // После исправления ранняя блокировка эксперимента может быть ожидаемой. Остальные пробы независимы.
    console.error('Опыт прерван:', error.stack);
    process.exitCode = 1;
  } finally {
    if (path.dirname(dir) === temp && path.basename(dir).startsWith('lt-final-audit-')) {
      fs.rmSync(dir, {recursive: true, force: true});
    }
  }
}

baseline();

isolated('A. Чужой факт победы', b => {
  const town = b.state.town;
  const plan = O.prepareExercise(town, {scene: 1, group: 1, name: 'Альтернативный поиск', gate: 'always'}, 1);
  b.state.town = O.commitExercise(town, plan, 1);
  const ex = get(b.state.town.scenes, 1).exercises.at(-1);
  ex.quest = 14;
  log('До выпуска', {critical: critical(b.state).length});
  const updated = b.review(1)();
  const dependencies = P.dependencies(updated.town, 3).filter(l => l.quest === 14);
  const stopped = b.save({id: 3, action: 'disable', mode: 'full'}).live.town;
  const player = E.create(stopped);
  const view = player.exercise.open(ex.id);
  log('После отключения №3', {
    dependencies14: dependencies.length, open: !!view, fact14: !!quest(player.project, 14)
  });
  if (!view) return;
  const correct = ex.options.find(option => option.correct);
  if (!correct || !player.exercise.select(view, correct.id)) throw Error('Не выбран верный ответ');
  try {
    log('Подтверждение', player.exercise.confirm(view));
  } catch (error) {
    log('Сбой при победе', {error: error.message, stageInMemory: player.stage(14)});
  }
});

function shop(town) {
  const start = E.createSceneTest(town, 8, E.create(town).s, {finished: [12, 14], flags: [2], accepted: [13]});
  const player = E.create(town, start.s);
  if (!player.enterStory('quests', 13)) throw Error('Нет входа в №13');
  for (let node, i = 0; (node = player.current('quests', 13)); i++) {
    if (i > 30 || !player.advance('quests', 13, player.answers(node)[0]?.id)) throw Error('Остановка в №13');
  }
  player.enterScene(10);
  return {
    scene: player.s.scene, stage39: player.stage(39), stage40: player.stage(40),
    lena: player.placement(get(player.project.people, 8)).scene,
    allowed: player.allowed('quests', 42), listed: player.storyEntries().some(e => e.type === 'quests' && e.id === 42),
    started: player.begin('quests', 42)
  };
}

isolated('B. Два размещения Лены', b => {
  const t = b.state.town;
  const lena = get(t.people, 8);
  lena.placements.push({
    ...copy(lena.placements[0]), id: M.take(t, 'placements'), scene: 1, priority: 10,
    owner: {type: 'groups', id: 3}, when: {quest: 39, stage: 'done'}
  });
  log('Анализ', {critical: critical(b.state).length, lost: Order.lostEntries(live.town, t).length});
  const updated = b.review(3)();
  log('Исходная история', shop(live.town));
  log('Новая версия', shop(updated.town));
});

isolated('C. Новый адрес после проверки', b => {
  const t = b.state.town;
  const scene = {...copy(t.scenes[0]), id: M.take(t, 'scenes'), name: 'Новая комната'};
  const addr = {...copy(t.addresses[0]), id: M.take(t, 'addresses'), name: 'Проверенный вход', entry: scene.id};
  t.scenes.push(scene);
  t.addresses.push(addr);
  const plan = O.prepareExercise(t, {scene: scene.id, task: 13, name: 'Пример выбора'}, 1);
  b.state.town = O.commitExercise(t, plan, 1);
  const publish = b.review(3);
  const stamp = P.scope(b.state, 3, live);
  get(b.state.town.addresses, addr.id).name = 'Другая подпись после проверки';
  const sameScope = A.same(stamp, P.scope(b.state, 3, live));
  log('Сохранение', {sameScope, phase: b.save().saved.reviews?.[3]?.phase});
  log('Выпуск', get(publish().town.addresses, addr.id));
});

isolated('D. Разметка при продолжении старой версии', b => {
  const original = b.state.town;
  const seed = E.createSceneTest(original, 10, null, {finished: [12, 14, 39], flags: [2], accepted: [13]}).s;
  quest(original, 42).priority++;
  answer56(original).en += ' I need some.';
  const updated = b.review(3)();
  const player = E.create(updated.town, seed);
  const old = answer56(player.project);
  const fresh = answer56(updated.town);
  const id = {kind: 'quest', id: 42, node: 136, answer: 56};
  const before = Catalog.create(game('./tools/learning-data').learningData());
  // №42 входит в группу №3. Её строки загружаются полностью и в tools/learning-data.js.
  const catalog = Catalog.create({...updated, lines: A.sources(updated.town),
    exercises: game('./content/training/exercises.json'), version: 'audit'});
  log('Один источник', {
    entered: player.enterStory('quests', 42), old: old.en, fresh: fresh.en,
    before: before.examplesFor(id, old).length, oldMatches: catalog.examplesFor(id, old).length,
    freshMatches: catalog.examplesFor(id, fresh).length
  });
});

if (process.argv.includes('--bench')) {
  const {performance: clock} = require('node:perf_hooks');
  function measure(fn, n = 1) {
    const samples = [];
    for (let i = 0; i < 12; i++) {
      const start = clock.now();
      for (let j = 0; j < n; j++) fn();
      if (i >= 3) samples.push((clock.now() - start) / n);
    }
    return Number(samples.sort((a, b) => a - b)[4].toFixed(3));
  }

  console.log('\nМедианы в мс, Node ' + process.version);
  for (const times of [1, 5, 10]) {
    const state = init();
    const town = state.town;
    const original = town.quests.slice();
    for (let i = 1; i < times; i++) {
      for (const q of original) M.duplicate(town, 'quests', q);
    }
    const player = E.create(town);
    log('Рост заданий', {
      quests: town.quests.length, settle: measure(player.settle, 100), entries: measure(player.storyEntries, 50),
      validate: measure(() => M.validate(town)), playable: measure(() => M.playable(town)),
      inspect: measure(() => A.inspect(state))
    });
  }
  let sample = init();
  for (let i = 0; i <= 9; i++) {
    if ([0, 4, 9].includes(i)) {
      log('Копирование истории №3', {
        stories: sample.town.groups.length, quests: sample.town.quests.length, examples: sample.dictionary.examples.length,
        bytes: Buffer.byteLength(JSON.stringify(sample)), critical: critical(sample).length,
        inspect: measure(() => A.inspect(sample)), merge: measure(() => P.merge(live, sample, 3))
      });
    }
    if (i === 9) break;
    const plan = Stories.prepare(sample, {id: 3, action: 'copy', name: 'Проверка ' + i}, i);
    if (plan.blockers.length) throw Error(JSON.stringify(plan.blockers[0]));
    sample = Stories.commit(sample, plan, i);
  }
}

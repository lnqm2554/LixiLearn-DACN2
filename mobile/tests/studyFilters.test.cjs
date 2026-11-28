const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const ts = require('typescript');

const sourcePath = path.join(__dirname, '..', 'src', 'utils', 'studyFilters.ts');
const compiled = ts.transpileModule(fs.readFileSync(sourcePath, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;
const studyFiltersModule = { exports: {} };

new Function('module', 'exports', 'require', compiled)(
  studyFiltersModule,
  studyFiltersModule.exports,
  () => ({})
);

const { filterCardsByStudyStatus, getStudyStatus } = studyFiltersModule.exports;
const referenceTime = new Date('2026-04-15T12:00:00.000Z').getTime();
const cards = [
  { id: 'new', repetition: 0, dueDate: '2026-04-01T00:00:00.000Z' },
  { id: 'due', repetition: 1, dueDate: '2026-04-14T00:00:00.000Z' },
  { id: 'learned', repetition: 2, dueDate: '2026-04-20T00:00:00.000Z' },
];

test('classifies new, due, and learned cards as distinct study filters', () => {
  assert.equal(getStudyStatus(cards[0], referenceTime), 'new');
  assert.equal(getStudyStatus(cards[1], referenceTime), 'due');
  assert.equal(getStudyStatus(cards[2], referenceTime), 'learned');

  assert.deepEqual(filterCardsByStudyStatus(cards, 'new', referenceTime), [cards[0]]);
  assert.deepEqual(filterCardsByStudyStatus(cards, 'due', referenceTime), [cards[1]]);
  assert.deepEqual(filterCardsByStudyStatus(cards, 'learned', referenceTime), [cards[2]]);
  assert.deepEqual(filterCardsByStudyStatus(cards, 'all', referenceTime), cards);
});

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const ts = require('typescript');

const sourcePath = path.join(__dirname, '..', 'src', 'constants', 'grammarTenses.ts');
const source = fs.readFileSync(sourcePath, 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;
const dataModule = { exports: {} };
new Function('module', 'exports', compiled)(dataModule, dataModule.exports);
const { GRAMMAR_TENSES } = dataModule.exports;

test('grammar reference contains 13 distinct English tenses', () => {
  assert.equal(GRAMMAR_TENSES.length, 13);
  assert.equal(new Set(GRAMMAR_TENSES.map((tense) => tense.id)).size, 13);
});

test('every tense has theory and five complete quiz questions', () => {
  for (const tense of GRAMMAR_TENSES) {
    assert.ok(tense.formula.length > 20, tense.id);
    assert.ok(tense.uses.length >= 2, tense.id);
    assert.ok(tense.examples.length >= 2, tense.id);
    assert.equal(tense.questions.length, 5, tense.id);

    for (const question of tense.questions) {
      assert.equal(question.options.length, 4, question.id);
      assert.ok(question.correctIndex >= 0 && question.correctIndex < 4, question.id);
      assert.ok(question.explanation.length > 10, question.id);
    }
  }
});

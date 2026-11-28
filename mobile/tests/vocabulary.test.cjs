const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const ts = require('typescript');

function loadTypeScript(relativePath, dependencies) {
  const sourcePath = path.join(__dirname, '..', 'src', relativePath);
  const compiled = ts.transpileModule(fs.readFileSync(sourcePath, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText;
  const loadedModule = { exports: {} };

  new Function('module', 'exports', 'require', compiled)(
    loadedModule,
    loadedModule.exports,
    (moduleName) => {
      if (dependencies[moduleName]) return dependencies[moduleName];
      throw new Error(`Unexpected dependency: ${moduleName}`);
    }
  );
  return loadedModule.exports;
}

const expandedVocabulary = loadTypeScript('constants/expandedVocabulary.ts', {
  '../types': {},
});
const { TOPICS, INITIAL_FLASHCARDS } = loadTypeScript('constants/mockCards.ts', {
  '../types': {},
  './expandedVocabulary': expandedVocabulary,
});

test('provides a substantial balanced vocabulary bank with valid study card data', () => {
  assert.equal(INITIAL_FLASHCARDS.length, 93);
  assert.equal(
    new Set(INITIAL_FLASHCARDS.map((card) => card.id)).size,
    INITIAL_FLASHCARDS.length
  );

  for (const topic of TOPICS.filter((item) => item.id !== 'all')) {
    const topicCards = INITIAL_FLASHCARDS.filter((card) => card.topic === topic.id);
    assert.ok(topicCards.length >= 20, `${topic.id} should have at least 20 words`);
  }

  for (const card of INITIAL_FLASHCARDS) {
    assert.ok(card.word.trim());
    assert.ok(card.meaningVi.trim());
    assert.ok(card.exampleEn.trim());
    assert.ok(card.exampleVi.trim());
  }
});

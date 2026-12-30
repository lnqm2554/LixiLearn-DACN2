const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const ts = require('typescript');

const sourcePath = path.join(__dirname, '..', 'src', 'utils', 'speechEvaluation.ts');
const source = fs.readFileSync(sourcePath, 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;
const evaluationModule = { exports: {} };
new Function('module', 'exports', compiled)(evaluationModule, evaluationModule.exports);
const { evaluateTranscriptMatch } = evaluationModule.exports;
const sentencesSourcePath = path.join(__dirname, '..', 'src', 'constants', 'speakingSentences.ts');
const sentencesSource = fs.readFileSync(sentencesSourcePath, 'utf8');
const compiledSentences = ts.transpileModule(sentencesSource, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;
const sentencesModule = { exports: {} };
new Function('module', 'exports', compiledSentences)(sentencesModule, sentencesModule.exports);
const { SPEAKING_SENTENCES } = sentencesModule.exports;

test('exact recognized text receives a full text-match score', () => {
  const result = evaluateTranscriptMatch('Microservice', 'microservice');

  assert.equal(result.similarityScore, 100);
  assert.equal(result.accuracyGrade, 'excellent');
});

test('empty or inaccurate transcript does not meet the reward threshold', () => {
  assert.equal(evaluateTranscriptMatch('', 'microservice').similarityScore, 0);
  assert.ok(evaluateTranscriptMatch('service', 'microservice').similarityScore < 70);
});

test('matches a whole sentence while ignoring capitalization and punctuation', () => {
  const result = evaluateTranscriptMatch(
    'Could you speak a little more slowly?',
    'could you speak a little more slowly'
  );

  assert.equal(result.similarityScore, 100);
  assert.equal(result.accuracyGrade, 'excellent');
});

test('scores multi-word transcripts by word edits across the full sentence', () => {
  const result = evaluateTranscriptMatch(
    'I practice English every day.',
    'I practice French every day'
  );

  assert.equal(result.similarityScore, 80);
  assert.equal(result.accuracyGrade, 'good');
});

test('does not give a high score when a multi-word transcript contains only part of the target', () => {
  const result = evaluateTranscriptMatch(
    'I practice English',
    'I practice English every day'
  );

  assert.equal(result.similarityScore, 60);
});

test('provides several selectable sentence examples for every vocabulary topic', () => {
  const expectedCounts = {
    it: 10,
    communication: 10,
    academic: 10,
    workplace: 10,
  };
  const sentenceIds = new Set();

  assert.equal(SPEAKING_SENTENCES.length, 40);
  for (const sentence of SPEAKING_SENTENCES) {
    assert.ok(Object.hasOwn(expectedCounts, sentence.topic));
    expectedCounts[sentence.topic] -= 1;
    assert.ok(!sentenceIds.has(sentence.id), `Duplicate sentence id: ${sentence.id}`);
    sentenceIds.add(sentence.id);
    assert.ok(sentence.text.trim().split(/\s+/).length >= 2);
    assert.ok(sentence.meaningVi.length > 0);
  }
  assert.deepEqual(expectedCounts, {
    it: 0,
    communication: 0,
    academic: 0,
    workplace: 0,
  });
});

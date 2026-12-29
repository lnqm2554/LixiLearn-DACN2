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
const { evaluateTranscriptMatch, getSpeechRecognitionErrorMessage } = evaluationModule.exports;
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

test('empty or inaccurate transcript does not qualify as a pronunciation reward', () => {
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

test('provides exactly three selectable multi-word speaking examples', () => {
  assert.equal(SPEAKING_SENTENCES.length, 3);
  for (const sentence of SPEAKING_SENTENCES) {
    assert.ok(sentence.text.trim().split(/\s+/).length >= 2);
    assert.ok(sentence.meaningVi.length > 0);
  }
});

test('maps browser speech recognition network errors to actionable guidance', () => {
  const message = getSpeechRecognitionErrorMessage('network');
  assert.match(message, /Internet/);
  assert.match(message, /Chrome\/Edge/);
});

test('maps common recognition errors without exposing raw implementation details', () => {
  assert.match(getSpeechRecognitionErrorMessage('not-allowed'), /quyền micro/);
  assert.match(getSpeechRecognitionErrorMessage('no-speech'), /nghe thấy giọng nói/i);
  assert.match(getSpeechRecognitionErrorMessage('audio-capture'), /micro/);
});

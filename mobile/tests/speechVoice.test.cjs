const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const ts = require('typescript');

const sourcePath = path.join(__dirname, '..', 'src', 'utils', 'speechVoice.ts');
const source = fs.readFileSync(sourcePath, 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;
const voiceModule = { exports: {} };
new Function('module', 'exports', compiled)(voiceModule, voiceModule.exports);
const { findEnglishVoice } = voiceModule.exports;

test('prefers an installed US English voice over other locales', () => {
  const usVoice = { identifier: 'us', language: 'en_US' };
  const voices = [
    { identifier: 'vietnamese', language: 'vi-VN' },
    { identifier: 'british', language: 'en-GB' },
    usVoice,
  ];

  assert.equal(findEnglishVoice(voices), usVoice);
});

test('uses an English voice when US English is unavailable but never falls back to Vietnamese', () => {
  const englishVoice = { identifier: 'english', language: 'en-GB' };
  assert.equal(findEnglishVoice([
    { identifier: 'vietnamese', language: 'vi-VN' },
    englishVoice,
  ]), englishVoice);
  assert.equal(findEnglishVoice([{ identifier: 'vietnamese', language: 'vi-VN' }]), undefined);
});

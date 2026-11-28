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

const xpUtils = loadTypeScript('utils/leaderboard.ts', {});
const {
  createLeaderboardEntry,
  getLearnerRank,
  getLeaderboardScore,
  sortLeaderboardEntries,
} = loadTypeScript('services/leaderboardData.ts', {
  '../utils/leaderboard': xpUtils,
});

test('creates a public leaderboard record from learner activity without email', () => {
  const referenceDate = new Date('2026-04-15T12:00:00');
  const entry = createLeaderboardEntry(
    'user-123',
    {
      user: {
        id: 'user-123',
        name: '  Minh Anh  ',
        email: 'private@example.com',
        xp: 120,
        streak: 4,
        level: 2,
        lastActiveDate: '2026-04-15T12:00:00.000Z',
      },
      xpHistory: [
        { amount: 10, createdAt: '2026-04-14T09:00:00.000Z' },
        { amount: 5, createdAt: '2026-04-10T09:00:00.000Z' },
      ],
    },
    referenceDate
  );

  assert.deepEqual(entry, {
    id: 'user-123',
    displayName: 'Minh Anh',
    totalXp: 120,
    weeklyXp: 10,
    streak: 4,
    weekKey: '2026-04-13',
  });
  assert.equal(Object.hasOwn(entry, 'email'), false);
});

test('sorts each period by its score and finds a learner rank', () => {
  const entries = [
    { id: 'a', displayName: 'An', totalXp: 200, weeklyXp: 10, streak: 1, weekKey: '2026-04-13' },
    { id: 'b', displayName: 'Binh', totalXp: 100, weeklyXp: 20, streak: 2, weekKey: '2026-04-13' },
  ];
  const weekly = sortLeaderboardEntries(entries, 'weekly');
  const allTime = sortLeaderboardEntries(entries, 'allTime');

  assert.equal(weekly[0].id, 'b');
  assert.equal(allTime[0].id, 'a');
  assert.equal(getLeaderboardScore(weekly[0], 'weekly'), 20);
  assert.equal(getLearnerRank(weekly, 'a'), 2);
  assert.equal(getLearnerRank(weekly, 'missing'), null);
});

test('caps long public display names without including private account fields', () => {
  const entry = createLeaderboardEntry(
    'user-456',
    {
      user: {
        id: 'user-456',
        name: 'A'.repeat(90),
        email: 'private@example.com',
        xp: 0,
        streak: 0,
        level: 1,
        lastActiveDate: '2026-04-15T12:00:00.000Z',
      },
      xpHistory: [],
    },
    new Date('2026-04-15T12:00:00')
  );

  assert.equal(entry.displayName.length, 60);
});

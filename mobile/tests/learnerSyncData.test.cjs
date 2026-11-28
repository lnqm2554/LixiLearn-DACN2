const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const ts = require('typescript');

const sourcePath = path.join(__dirname, '..', 'src', 'services', 'learnerSyncData.ts');
const source = fs.readFileSync(sourcePath, 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;

const starterCard = {
  id: 'starter-card',
  word: 'hello',
  phonetic: '/həˈloʊ/',
  meaningVi: 'xin chào',
  exampleEn: 'Hello there.',
  exampleVi: 'Xin chào.',
  difficulty: 'easy',
  topic: 'daily',
  interval: 1,
  repetition: 0,
  easeFactor: 2.5,
  dueDate: '2026-01-01T00:00:00.000Z',
};
const expandedCard = { ...starterCard, id: 'expanded-card', word: 'algorithm' };

const learnerSyncModule = { exports: {} };
new Function('module', 'exports', 'require', compiled)(
  learnerSyncModule,
  learnerSyncModule.exports,
  (moduleName) => {
    if (moduleName === '../store/useUserStore') {
      return {
        createEmptyLearnerSnapshot: (userId, name, email) => ({
          user: {
            id: userId,
            name,
            email,
            streak: 0,
            xp: 0,
            level: 1,
            lastActiveDate: '2026-01-01T00:00:00.000Z',
          },
          cards: [{ ...starterCard }, { ...expandedCard }],
          selectedTopic: 'all',
          recentReviews: [],
          consecutiveCorrect: 0,
          xpHistory: [],
        }),
      };
    }
    if (moduleName === '../constants/mockCards') {
      return { INITIAL_FLASHCARDS: [{ ...starterCard }, { ...expandedCard }] };
    }
    throw new Error(`Unexpected dependency: ${moduleName}`);
  }
);

const {
  createInitialLearnerSnapshot,
  fromLearnerCloudDocument,
  mergeVocabularyCards,
  shouldPreferLocalLearnerSnapshot,
  toLearnerCloudDocument,
} = learnerSyncModule.exports;

function createLocalState(overrides = {}) {
  return {
    user: {
      id: 'user_demo',
      name: 'Quang Minh',
      email: 'quangminh@example.com',
      streak: 4,
      xp: 280,
      level: 2,
      lastActiveDate: '2026-01-01T00:00:00.000Z',
    },
    cards: [{ ...starterCard, repetition: 3, interval: 6 }],
    selectedTopic: 'daily',
    recentReviews: [{ quality: 4, responseTimeMs: 1800 }],
    consecutiveCorrect: 3,
    xpHistory: [{ amount: 15, createdAt: '2026-01-01T00:00:00.000Z' }],
    cloudOwnerId: null,
    legacyProgressPending: true,
    cloudSyncDirty: false,
    ...overrides,
  };
}

test('migrates existing local progress into the first signed-in account', () => {
  const snapshot = createInitialLearnerSnapshot(
    createLocalState(),
    'firebase-user-a',
    'Quang Minh',
    'quang@example.com'
  );

  assert.equal(snapshot.user.id, 'firebase-user-a');
  assert.equal(snapshot.user.email, 'quang@example.com');
  assert.equal(snapshot.user.xp, 280);
  assert.equal(snapshot.cards[0].repetition, 3);
  assert.equal(snapshot.cards.length, 2);
  assert.equal(snapshot.cards[1].id, 'expanded-card');
  assert.equal(snapshot.xpHistory.length, 1);
});

test('does not copy one account local state into another account', () => {
  const snapshot = createInitialLearnerSnapshot(
    createLocalState({ cloudOwnerId: 'firebase-user-a', legacyProgressPending: false }),
    'firebase-user-b',
    'Learner B',
    'b@example.com'
  );

  assert.equal(snapshot.user.id, 'firebase-user-b');
  assert.equal(snapshot.user.xp, 0);
  assert.equal(snapshot.user.streak, 0);
  assert.equal(snapshot.cards[0].repetition, 0);
  assert.equal(snapshot.cards.length, 2);
  assert.deepEqual(snapshot.xpHistory, []);
});

test('preserves pending local changes when restoring the same account', () => {
  const local = createLocalState({
    cloudOwnerId: 'firebase-user-a',
    legacyProgressPending: false,
    cloudSyncDirty: true,
  });

  assert.equal(shouldPreferLocalLearnerSnapshot(local, 'firebase-user-a'), true);
  assert.equal(shouldPreferLocalLearnerSnapshot(local, 'firebase-user-b'), false);
});

test('round-trips the Firestore document and rejects an unknown schema', () => {
  const local = createLocalState();
  const document = toLearnerCloudDocument(local);
  const restored = fromLearnerCloudDocument(document, 'firebase-user-a');

  assert.equal(restored.user.id, 'firebase-user-a');
  assert.equal(restored.user.name, 'Quang Minh');
  assert.equal(restored.cards[0].repetition, 3);
  assert.equal(restored.cards.length, 2);
  assert.equal(restored.selectedTopic, 'daily');
  assert.equal(restored.xpHistory[0].amount, 15);
  assert.throws(
    () => fromLearnerCloudDocument({ ...document, schemaVersion: 2 }, 'firebase-user-a'),
    /Firestore/
  );
});

test('adds new vocabulary without resetting an existing card schedule', () => {
  const savedStarter = { ...starterCard, repetition: 4, interval: 12 };
  const merged = mergeVocabularyCards([savedStarter]);

  assert.equal(merged.length, 2);
  assert.equal(merged[0].repetition, 4);
  assert.equal(merged[0].interval, 12);
  assert.equal(merged[1].id, 'expanded-card');
  assert.equal(merged[1].repetition, 0);
});

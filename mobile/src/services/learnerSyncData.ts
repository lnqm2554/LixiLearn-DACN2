import type { Flashcard, User } from '../types';
import type { XPEvent } from '../utils/leaderboard';
import {
  createEmptyLearnerSnapshot,
  type LearnerSnapshot,
} from '../store/useUserStore';
import { INITIAL_FLASHCARDS } from '../constants/mockCards';

export interface LearnerSyncSource extends LearnerSnapshot {
  cloudOwnerId: string | null;
  legacyProgressPending: boolean;
  cloudSyncDirty: boolean;
}

export interface LearnerCloudDocument {
  schemaVersion: 1;
  profile: Omit<User, 'id'>;
  progress: {
    cards: Flashcard[];
    selectedTopic: string;
    recentReviews: { quality: number; responseTimeMs: number }[];
    consecutiveCorrect: number;
    xpHistory: XPEvent[];
  };
}

export function shouldPreferLocalLearnerSnapshot(
  local: LearnerSyncSource,
  userId: string
): boolean {
  return local.cloudOwnerId === userId && local.cloudSyncDirty;
}

export function mergeVocabularyCards(cards: Flashcard[]): Flashcard[] {
  const savedCards = new Map(cards.map((card) => [card.id, card]));
  const vocabularyIds = new Set(INITIAL_FLASHCARDS.map((card) => card.id));
  const currentVocabulary = INITIAL_FLASHCARDS.map(
    (card) => savedCards.get(card.id) ?? card
  );
  const learnerCreatedCards = cards.filter((card) => !vocabularyIds.has(card.id));

  return [...currentVocabulary, ...learnerCreatedCards];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

function isFlashcard(value: unknown): value is Flashcard {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    typeof value.word === 'string' &&
    typeof value.phonetic === 'string' &&
    typeof value.meaningVi === 'string' &&
    typeof value.exampleEn === 'string' &&
    typeof value.exampleVi === 'string' &&
    (value.audioUrl === undefined || typeof value.audioUrl === 'string') &&
    (value.difficulty === 'easy' ||
      value.difficulty === 'medium' ||
      value.difficulty === 'hard') &&
    typeof value.topic === 'string' &&
    isNonNegativeInteger(value.interval) &&
    isNonNegativeInteger(value.repetition) &&
    typeof value.easeFactor === 'number' &&
    typeof value.dueDate === 'string'
  );
}

function isLearnerCloudDocument(value: unknown): value is LearnerCloudDocument {
  if (!isRecord(value) || value.schemaVersion !== 1) return false;
  if (!isRecord(value.profile) || !isRecord(value.progress)) return false;

  const { profile, progress } = value;
  return (
    typeof profile.name === 'string' &&
    typeof profile.email === 'string' &&
    isNonNegativeInteger(profile.streak) &&
    isNonNegativeInteger(profile.xp) &&
    isNonNegativeInteger(profile.level) &&
    typeof profile.lastActiveDate === 'string' &&
    Array.isArray(progress.cards) &&
    progress.cards.every(isFlashcard) &&
    typeof progress.selectedTopic === 'string' &&
    Array.isArray(progress.recentReviews) &&
    progress.recentReviews.every(
      (review) =>
        isRecord(review) &&
        typeof review.quality === 'number' &&
        typeof review.responseTimeMs === 'number'
    ) &&
    isNonNegativeInteger(progress.consecutiveCorrect) &&
    Array.isArray(progress.xpHistory) &&
    progress.xpHistory.every(
      (event) =>
        isRecord(event) &&
        typeof event.amount === 'number' &&
        typeof event.createdAt === 'string'
    )
  );
}

export function createInitialLearnerSnapshot(
  local: LearnerSyncSource,
  userId: string,
  name: string,
  email: string
): LearnerSnapshot {
  const canKeepLocalProgress =
    local.cloudOwnerId === userId ||
    (local.cloudOwnerId === null && local.legacyProgressPending);
  const source = canKeepLocalProgress
    ? local
    : createEmptyLearnerSnapshot(userId, name, email);

  return {
    ...source,
    cards: mergeVocabularyCards(source.cards),
    user: {
      ...source.user,
      id: userId,
      name,
      email,
    },
  };
}

export function toLearnerCloudDocument(
  snapshot: LearnerSnapshot
): LearnerCloudDocument {
  const profile: Omit<User, 'id'> = {
    name: snapshot.user.name,
    email: snapshot.user.email,
    streak: snapshot.user.streak,
    xp: snapshot.user.xp,
    level: snapshot.user.level,
    lastActiveDate: snapshot.user.lastActiveDate,
  };

  return {
    schemaVersion: 1,
    profile,
    progress: {
      cards: snapshot.cards,
      selectedTopic: snapshot.selectedTopic,
      recentReviews: snapshot.recentReviews,
      consecutiveCorrect: snapshot.consecutiveCorrect,
      xpHistory: snapshot.xpHistory,
    },
  };
}

export function fromLearnerCloudDocument(
  value: unknown,
  userId: string
): LearnerSnapshot {
  if (!isLearnerCloudDocument(value)) {
    throw new Error(
      'Dữ liệu Firestore không đúng phiên bản hoặc cấu trúc LixiLearn mong đợi.'
    );
  }

  return {
    user: { id: userId, ...value.profile },
    ...value.progress,
    cards: mergeVocabularyCards(value.progress.cards),
  };
}

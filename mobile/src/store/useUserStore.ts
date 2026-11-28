import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, Flashcard } from '../types';
import { INITIAL_FLASHCARDS } from '../constants/mockCards';
import { SRSReviewResult } from '../utils/srs';
import { XPEvent } from '../utils/leaderboard';
import { updateDailyStreak } from '../utils/gamification';

type HydrationStatus = 'loading' | 'ready' | 'error';
export type CloudSyncStatus = 'offline' | 'loading' | 'ready' | 'error';

export interface LearnerSnapshot {
  user: User;
  cards: Flashcard[];
  selectedTopic: string;
  recentReviews: { quality: number; responseTimeMs: number }[];
  consecutiveCorrect: number;
  xpHistory: XPEvent[];
}

export function createEmptyLearnerSnapshot(
  userId: string,
  name: string,
  email: string
): LearnerSnapshot {
  return {
    user: {
      id: userId,
      name,
      email,
      streak: 0,
      xp: 0,
      level: 1,
      lastActiveDate: new Date().toISOString(),
    },
    cards: INITIAL_FLASHCARDS.map((card) => ({
      ...card,
      interval: 1,
      repetition: 0,
      easeFactor: 2.5,
      dueDate: new Date().toISOString(),
    })),
    selectedTopic: 'all',
    recentReviews: [],
    consecutiveCorrect: 0,
    xpHistory: [],
  };
}

interface UserStore {
  user: User;
  cards: Flashcard[];
  selectedTopic: string;
  recentReviews: { quality: number; responseTimeMs: number }[];
  consecutiveCorrect: number;
  xpHistory: XPEvent[];
  hydrationStatus: HydrationStatus;
  cloudOwnerId: string | null;
  legacyProgressPending: boolean;
  cloudSyncDirty: boolean;
  cloudSyncStatus: CloudSyncStatus;
  cloudSyncError: string | null;
  setHydrationStatus: (status: HydrationStatus) => void;
  setLearnerSnapshot: (
    snapshot: LearnerSnapshot,
    ownerId: string,
    dirty?: boolean
  ) => void;
  setCloudSyncDirty: (dirty: boolean) => void;
  setCloudSyncStatus: (status: CloudSyncStatus, error?: string | null) => void;
  resetForSignedOutUser: () => void;
  incrementStreak: () => void;
  addXP: (amount: number) => void;
  setSelectedTopic: (topicId: string) => void;
  recordReviewStats: (quality: number, responseTimeMs: number) => void;
  updateCardReview: (cardId: string, review: SRSReviewResult) => void;
  getFilteredCards: () => Flashcard[];
  getRecentAccuracy: () => number;
  getAverageResponseTime: () => number;
}

export const useUserStore = create<UserStore>()(
  persist(
    (set, get) => ({
      user: {
        id: 'user_demo',
        name: 'Quang Minh',
        email: 'quangminh@example.com',
        streak: 4,
        xp: 280,
        level: 2,
        lastActiveDate: new Date().toISOString(),
      },
      cards: INITIAL_FLASHCARDS,
      selectedTopic: 'all',
      recentReviews: [
        { quality: 4, responseTimeMs: 2200 },
        { quality: 5, responseTimeMs: 1800 },
        { quality: 4, responseTimeMs: 2400 },
      ],
      consecutiveCorrect: 3,
      xpHistory: [],
      hydrationStatus: 'loading',
      cloudOwnerId: null,
      legacyProgressPending: false,
      cloudSyncDirty: false,
      cloudSyncStatus: 'offline',
      cloudSyncError: null,
      setHydrationStatus: (status) => set({ hydrationStatus: status }),
      setLearnerSnapshot: (snapshot, ownerId, dirty = false) =>
        set({
          ...snapshot,
          cloudOwnerId: ownerId,
          legacyProgressPending: false,
          cloudSyncDirty: dirty,
        }),
      setCloudSyncDirty: (dirty) => set({ cloudSyncDirty: dirty }),
      setCloudSyncStatus: (status, error = null) =>
        set({ cloudSyncStatus: status, cloudSyncError: error }),
      resetForSignedOutUser: () =>
        set({
          ...createEmptyLearnerSnapshot('user_demo', 'Quang Minh', ''),
          cloudOwnerId: null,
          legacyProgressPending: false,
          cloudSyncDirty: false,
          cloudSyncStatus: 'offline',
          cloudSyncError: null,
        }),
      incrementStreak: () =>
        set((state) => {
          const streakUpdate = updateDailyStreak(
            state.user.streak,
            state.user.lastActiveDate
          );
          return {
            user: { ...state.user, ...streakUpdate },
          };
        }),
      addXP: (amount) =>
        set((state) => ({
          user: { ...state.user, xp: state.user.xp + amount },
          xpHistory: [
            ...state.xpHistory.slice(-999),
            { amount, createdAt: new Date().toISOString() },
          ],
        })),
      setSelectedTopic: (topicId: string) =>
        set({ selectedTopic: topicId }),
      getFilteredCards: () => {
        const { cards, selectedTopic } = get();
        if (selectedTopic === 'all') return cards;
        return cards.filter((c) => c.topic === selectedTopic);
      },
      recordReviewStats: (quality: number, responseTimeMs: number) => {
        set((state) => {
          const isCorrect = quality >= 3;
          const nextConsecutive = isCorrect ? state.consecutiveCorrect + 1 : 0;
          const updatedReviews = [
            ...state.recentReviews.slice(-9),
            { quality, responseTimeMs },
          ];
          return {
            consecutiveCorrect: nextConsecutive,
            recentReviews: updatedReviews,
          };
        });
      },
      updateCardReview: (cardId, review) =>
        set((state) => ({
          cards: state.cards.map((c) =>
            c.id === cardId
              ? {
                  ...c,
                  interval: review.interval,
                  repetition: review.repetition,
                  easeFactor: review.easeFactor,
                  dueDate: review.dueDate,
                }
              : c
          ),
        })),
      getRecentAccuracy: () => {
        const reviews = get().recentReviews;
        if (reviews.length === 0) return 0.8;
        const correctCount = reviews.filter((r) => r.quality >= 3).length;
        return Number((correctCount / reviews.length).toFixed(2));
      },
      getAverageResponseTime: () => {
        const reviews = get().recentReviews;
        if (reviews.length === 0) return 2500;
        const totalMs = reviews.reduce((sum, r) => sum + r.responseTimeMs, 0);
        return Math.round(totalMs / reviews.length);
      },
    }),
    {
      name: 'lixilearn-user-state-v1',
      version: 4,
      storage: createJSONStorage(() => AsyncStorage),
      migrate: (persistedState, version) => {
        if (!persistedState || typeof persistedState !== 'object') {
          return persistedState as UserStore;
        }

        const previousState = persistedState as Partial<UserStore>;
        const migratedState = { ...previousState };

        if (
          version < 2 &&
          previousState.user?.name === 'Sinh viên VKU'
        ) {
          migratedState.user = { ...previousState.user, name: 'Quang Minh' };
        }

        if (version < 3) {
          migratedState.cloudOwnerId = null;
          migratedState.legacyProgressPending = true;
        }
        if (version < 4) {
          migratedState.cloudSyncDirty = false;
        }

        return migratedState as UserStore;
      },
      partialize: (state) => ({
        user: state.user,
        cards: state.cards,
        selectedTopic: state.selectedTopic,
        recentReviews: state.recentReviews,
        consecutiveCorrect: state.consecutiveCorrect,
        xpHistory: state.xpHistory,
        cloudOwnerId: state.cloudOwnerId,
        legacyProgressPending: state.legacyProgressPending,
        cloudSyncDirty: state.cloudSyncDirty,
      }),
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          console.error('[Persistence] Unable to restore learner progress:', error);
          state?.setHydrationStatus('error');
          return;
        }

        state?.setHydrationStatus('ready');
      },
    }
  )
);

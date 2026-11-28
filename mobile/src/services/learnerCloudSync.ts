import { User as FirebaseUser } from 'firebase/auth';
import {
  DocumentData,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { firestore } from './firebase';
import { useUserStore, LearnerSnapshot } from '../store/useUserStore';
import { publishLearnerLeaderboardEntry } from './leaderboardCloud';
import { createLeaderboardEntry } from './leaderboardData';
import {
  createInitialLearnerSnapshot,
  fromLearnerCloudDocument,
  mergeVocabularyCards,
  shouldPreferLocalLearnerSnapshot,
  toLearnerCloudDocument,
} from './learnerSyncData';

let activeFlush: { userId: string; flush: () => Promise<void> } | null = null;

function getSnapshot(state: ReturnType<typeof useUserStore.getState>): LearnerSnapshot {
  return {
    user: state.user,
    cards: state.cards,
    selectedTopic: state.selectedTopic,
    recentReviews: state.recentReviews,
    consecutiveCorrect: state.consecutiveCorrect,
    xpHistory: state.xpHistory,
  };
}

function getAccountName(user: FirebaseUser): string {
  const localUser = useUserStore.getState().user;
  const localName =
    localUser.id === user.uid ? localUser.name.trim() : '';
  if (localName) return localName;

  const displayName = user.displayName?.trim();
  if (displayName) return displayName;
  return user.email?.split('@')[0] || 'Người học';
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return 'Đã xảy ra lỗi không xác định khi đồng bộ tiến độ.';
}

export function subscribeToLearnerCloud(user: FirebaseUser): () => void {
  const userId = user.uid;
  const userRef = doc(firestore, 'users', userId);
  const accountEmail = user.email || '';
  let initialized = false;
  let initializing = false;
  let disposed = false;
  let lastCloudStateKey: string | null = null;
  let pendingLocalStateKey: string | null = null;
  let writeTimer: ReturnType<typeof setTimeout> | null = null;
  let leaderboardTimer: ReturnType<typeof setTimeout> | null = null;
  let lastLeaderboardStateKey: string | null = null;
  let leaderboardWrite: Promise<void> = Promise.resolve();
  let unsubscribeStore = () => {};

  const reportError = (error: unknown) => {
    if (disposed) return;
    console.error('[Firebase Sync] Unable to sync learner data:', error);
    useUserStore.getState().setCloudSyncStatus('error', getErrorMessage(error));
  };

  const persistCurrentState = async () => {
    const state = useUserStore.getState();
    if (state.cloudOwnerId !== userId) return;

    const document = toLearnerCloudDocument(getSnapshot(state));
    const stateKey = JSON.stringify(document);
    if (stateKey === lastCloudStateKey) {
      pendingLocalStateKey = null;
      state.setCloudSyncDirty(false);
      return;
    }

    await setDoc(userRef, {
      ...document,
      updatedAt: serverTimestamp(),
    });
    lastCloudStateKey = stateKey;
    if (pendingLocalStateKey === stateKey) {
      pendingLocalStateKey = null;
    }
    const currentState = useUserStore.getState();
    currentState.setCloudSyncDirty(false);
    currentState.setCloudSyncStatus('ready');
  };

  const persistLeaderboard = () => {
    const state = useUserStore.getState();
    if (state.cloudOwnerId !== userId) return Promise.resolve();

    const stateKey = JSON.stringify(
      createLeaderboardEntry(userId, getSnapshot(state))
    );
    if (stateKey === lastLeaderboardStateKey) return leaderboardWrite;

    leaderboardWrite = leaderboardWrite.catch(() => {}).then(async () => {
      const currentState = useUserStore.getState();
      if (currentState.cloudOwnerId !== userId) return;

      const currentSnapshot = getSnapshot(currentState);
      const currentEntryKey = JSON.stringify(
        createLeaderboardEntry(userId, currentSnapshot)
      );
      if (currentEntryKey === lastLeaderboardStateKey) return;

      await publishLearnerLeaderboardEntry(userId, currentSnapshot);
      lastLeaderboardStateKey = currentEntryKey;
    });
    return leaderboardWrite;
  };

  const scheduleLeaderboardPersist = (
    state: ReturnType<typeof useUserStore.getState>
  ) => {
    if (!initialized || state.cloudOwnerId !== userId) return;

    const stateKey = JSON.stringify(
      createLeaderboardEntry(userId, getSnapshot(state))
    );
    if (stateKey === lastLeaderboardStateKey) return;

    if (leaderboardTimer) clearTimeout(leaderboardTimer);
    leaderboardTimer = setTimeout(() => {
      leaderboardTimer = null;
      void persistLeaderboard().catch((error) => {
        console.error('[Leaderboard] Unable to publish learner score:', error);
      });
    }, 500);
  };

  const schedulePersist = (state: ReturnType<typeof useUserStore.getState>) => {
    if (!initialized || state.cloudOwnerId !== userId) return;

    const stateKey = JSON.stringify(toLearnerCloudDocument(getSnapshot(state)));
    if (stateKey === lastCloudStateKey || stateKey === pendingLocalStateKey) return;

    pendingLocalStateKey = stateKey;
    state.setCloudSyncDirty(true);
    if (writeTimer) clearTimeout(writeTimer);
    writeTimer = setTimeout(() => {
      writeTimer = null;
      void persistCurrentState().catch(reportError);
    }, 500);
  };

  const handleSnapshot = async (snapshot: {
    exists: () => boolean;
    data: () => DocumentData | undefined;
    metadata: { fromCache: boolean };
  }) => {
    if (disposed || snapshot.metadata.fromCache) return;

    if (!initialized) {
      if (initializing) return;
      initializing = true;

      try {
        let learnerSnapshot: LearnerSnapshot;
        let localStateIsDirty = false;
        if (snapshot.exists()) {
          const remoteSnapshot = fromLearnerCloudDocument(snapshot.data(), userId);
          const currentState = useUserStore.getState();
          localStateIsDirty = shouldPreferLocalLearnerSnapshot(
            {
              ...getSnapshot(currentState),
              cloudOwnerId: currentState.cloudOwnerId,
              legacyProgressPending: currentState.legacyProgressPending,
              cloudSyncDirty: currentState.cloudSyncDirty,
            },
            userId
          );
          learnerSnapshot = localStateIsDirty
            ? {
                ...getSnapshot(currentState),
                cards: mergeVocabularyCards(currentState.cards),
              }
            : remoteSnapshot;
          lastCloudStateKey = JSON.stringify(
            toLearnerCloudDocument(remoteSnapshot)
          );
        } else {
          const currentState = useUserStore.getState();
          learnerSnapshot = createInitialLearnerSnapshot(
            {
              ...getSnapshot(currentState),
              cloudOwnerId: currentState.cloudOwnerId,
              legacyProgressPending: currentState.legacyProgressPending,
              cloudSyncDirty: currentState.cloudSyncDirty,
            },
            userId,
            getAccountName(user),
            accountEmail
          );
          lastCloudStateKey = JSON.stringify(
            toLearnerCloudDocument(learnerSnapshot)
          );
        }

        const document = toLearnerCloudDocument(learnerSnapshot);
        useUserStore
          .getState()
          .setLearnerSnapshot(learnerSnapshot, userId, localStateIsDirty);
        initialized = true;
        unsubscribeStore = useUserStore.subscribe((state) => {
          schedulePersist(state);
          scheduleLeaderboardPersist(state);
        });

        if (!snapshot.exists()) {
          await setDoc(userRef, {
            ...document,
            updatedAt: serverTimestamp(),
          });
        } else if (
          localStateIsDirty ||
          JSON.stringify(
            toLearnerCloudDocument(getSnapshot(useUserStore.getState()))
          ) !== lastCloudStateKey
        ) {
          schedulePersist(useUserStore.getState());
        }
        void persistLeaderboard().catch((error) => {
          console.error('[Leaderboard] Unable to publish learner score:', error);
        });
        useUserStore.getState().setCloudSyncStatus('ready');
      } catch (error) {
        reportError(error);
      } finally {
        initializing = false;
      }
      return;
    }

    if (!snapshot.exists()) {
      lastCloudStateKey = null;
      void persistCurrentState().catch(reportError);
      return;
    }

    try {
      const remoteSnapshot = fromLearnerCloudDocument(snapshot.data(), userId);
      const remoteStateKey = JSON.stringify(toLearnerCloudDocument(remoteSnapshot));
      if (remoteStateKey === pendingLocalStateKey) {
        lastCloudStateKey = remoteStateKey;
        pendingLocalStateKey = null;
        useUserStore.getState().setCloudSyncDirty(false);
        useUserStore.getState().setCloudSyncStatus('ready');
        return;
      }
      if (pendingLocalStateKey !== null) return;
      const currentState = useUserStore.getState();
      if (
        currentState.cloudOwnerId === userId &&
        currentState.cloudSyncDirty &&
        remoteStateKey !== lastCloudStateKey
      ) {
        lastCloudStateKey = remoteStateKey;
        schedulePersist(currentState);
        return;
      }
      if (remoteStateKey !== lastCloudStateKey) {
        lastCloudStateKey = remoteStateKey;
        useUserStore.getState().setLearnerSnapshot(remoteSnapshot, userId);
      }
      useUserStore.getState().setCloudSyncStatus('ready');
    } catch (error) {
      reportError(error);
    }
  };

  useUserStore.getState().setCloudSyncStatus('loading');
  const unsubscribeSnapshot = onSnapshot(
    userRef,
    { includeMetadataChanges: true },
    (snapshot) => {
      void handleSnapshot(snapshot);
    },
    reportError
  );
  activeFlush = {
    userId,
    flush: async () => {
      await persistCurrentState();
      await persistLeaderboard();
    },
  };

  return () => {
    disposed = true;
    if (writeTimer) clearTimeout(writeTimer);
    if (leaderboardTimer) clearTimeout(leaderboardTimer);
    unsubscribeStore();
    unsubscribeSnapshot();
    if (activeFlush?.userId === userId) activeFlush = null;
  };
}

export async function flushLearnerCloudSync(userId: string): Promise<void> {
  if (activeFlush?.userId === userId) {
    await activeFlush.flush();
  }
}

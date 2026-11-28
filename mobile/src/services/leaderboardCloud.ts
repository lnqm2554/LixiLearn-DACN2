import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { firestore } from './firebase';
import {
  createLeaderboardEntry,
  getCurrentWeekKey,
  type LeaderboardEntry,
  type LeaderboardPeriod,
} from './leaderboardData';
import type { LearnerSnapshot } from '../store/useUserStore';

const LEADERBOARD_PAGE_SIZE = 100;

function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

function parseLeaderboardEntry(
  id: string,
  value: Record<string, unknown>
): LeaderboardEntry {
  if (
    typeof value.displayName !== 'string' ||
    !isNonNegativeInteger(value.totalXp) ||
    !isNonNegativeInteger(value.weeklyXp) ||
    !isNonNegativeInteger(value.streak) ||
    typeof value.weekKey !== 'string'
  ) {
    throw new Error('Dữ liệu bảng xếp hạng Firestore không đúng cấu trúc.');
  }

  return {
    id,
    displayName: value.displayName,
    totalXp: value.totalXp,
    weeklyXp: value.weeklyXp,
    streak: value.streak,
    weekKey: value.weekKey,
  };
}

export function subscribeToLeaderboard(
  period: LeaderboardPeriod,
  onEntries: (entries: LeaderboardEntry[]) => void,
  onError: (error: Error) => void
): () => void {
  const entries = collection(firestore, 'leaderboard');
  const leaderboardQuery =
    period === 'weekly'
      ? query(
          entries,
          where('weekKey', '==', getCurrentWeekKey()),
          orderBy('weeklyXp', 'desc'),
          limit(LEADERBOARD_PAGE_SIZE)
        )
      : query(
          entries,
          orderBy('totalXp', 'desc'),
          limit(LEADERBOARD_PAGE_SIZE)
        );

  return onSnapshot(
    leaderboardQuery,
    (snapshot) => {
      try {
        onEntries(
          snapshot.docs.map((entry) =>
            parseLeaderboardEntry(entry.id, entry.data())
          )
        );
      } catch (error) {
        onError(
          error instanceof Error
            ? error
            : new Error('Không thể đọc dữ liệu bảng xếp hạng.')
        );
      }
    },
    (error) => onError(error)
  );
}

export async function publishLearnerLeaderboardEntry(
  userId: string,
  snapshot: Pick<LearnerSnapshot, 'user' | 'xpHistory'>
): Promise<void> {
  const entry = createLeaderboardEntry(userId, snapshot);
  await setDoc(doc(firestore, 'leaderboard', userId), {
    displayName: entry.displayName,
    totalXp: entry.totalXp,
    weeklyXp: entry.weeklyXp,
    streak: entry.streak,
    weekKey: entry.weekKey,
    updatedAt: serverTimestamp(),
  });
}

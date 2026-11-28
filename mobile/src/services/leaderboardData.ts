import type { LearnerSnapshot } from '../store/useUserStore';
import { getCurrentWeekXP, type XPEvent } from '../utils/leaderboard';

export type LeaderboardPeriod = 'weekly' | 'allTime';

export interface LeaderboardEntry {
  id: string;
  displayName: string;
  totalXp: number;
  weeklyXp: number;
  streak: number;
  weekKey: string;
}

export function getCurrentWeekKey(referenceDate = new Date()): string {
  const weekStart = new Date(referenceDate.getTime());
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
  const month = String(weekStart.getMonth() + 1).padStart(2, '0');
  const day = String(weekStart.getDate()).padStart(2, '0');

  return `${weekStart.getFullYear()}-${month}-${day}`;
}

export function createLeaderboardEntry(
  userId: string,
  snapshot: Pick<LearnerSnapshot, 'user' | 'xpHistory'>,
  referenceDate = new Date()
): LeaderboardEntry {
  const displayName = snapshot.user.name.trim().slice(0, 60) || 'Người học';
  const xpHistory: XPEvent[] = snapshot.xpHistory;

  return {
    id: userId,
    displayName,
    totalXp: snapshot.user.xp,
    weeklyXp: getCurrentWeekXP(xpHistory, referenceDate),
    streak: snapshot.user.streak,
    weekKey: getCurrentWeekKey(referenceDate),
  };
}

export function getLeaderboardScore(
  entry: LeaderboardEntry,
  period: LeaderboardPeriod
): number {
  return period === 'weekly' ? entry.weeklyXp : entry.totalXp;
}

export function sortLeaderboardEntries(
  entries: LeaderboardEntry[],
  period: LeaderboardPeriod
): LeaderboardEntry[] {
  return [...entries].sort((a, b) => {
    const scoreDifference =
      getLeaderboardScore(b, period) - getLeaderboardScore(a, period);
    return scoreDifference || a.displayName.localeCompare(b.displayName);
  });
}

export function getLearnerRank(
  entries: LeaderboardEntry[],
  userId: string
): number | null {
  const index = entries.findIndex((entry) => entry.id === userId);
  return index < 0 ? null : index + 1;
}

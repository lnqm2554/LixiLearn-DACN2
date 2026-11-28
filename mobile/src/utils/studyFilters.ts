import type { Flashcard } from '../types';

export type StudyFilter = 'all' | 'new' | 'due' | 'learned';
export type StudyCardStatus = Exclude<StudyFilter, 'all'>;

export function getStudyStatus(
  card: Pick<Flashcard, 'repetition' | 'dueDate'>,
  referenceTime = Date.now()
): StudyCardStatus {
  if (card.repetition === 0) return 'new';
  return new Date(card.dueDate).getTime() <= referenceTime ? 'due' : 'learned';
}

export function filterCardsByStudyStatus(
  cards: Flashcard[],
  filter: StudyFilter,
  referenceTime = Date.now()
): Flashcard[] {
  if (filter === 'all') return cards;
  return cards.filter(
    (card) => getStudyStatus(card, referenceTime) === filter
  );
}

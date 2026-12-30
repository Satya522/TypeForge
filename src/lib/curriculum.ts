export const LESSON_PASS_ACCURACY = 95;

export function hasPassedLesson(
  progress?: { completed?: boolean; accuracy?: number | null } | null
): boolean {
  if (!progress?.completed) return false;
  if (typeof progress.accuracy === 'number') {
    return progress.accuracy >= LESSON_PASS_ACCURACY;
  }
  return true;
}

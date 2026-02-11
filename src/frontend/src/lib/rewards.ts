import type { ChildProfileView } from '../backend';

export const POINTS_PER_SECTION = 10;
export const POINTS_FOR_PASS = 50;
export const POINTS_FOR_FAIL = 10;

export const BADGE_DEFINITIONS = {
  FIRST_STEPS: 'First Steps',
  RISING_STAR: 'Rising Star',
  SUPER_LEARNER: 'Super Learner',
};

export function checkBadgeEligibility(
  childProfile: ChildProfileView,
  completedLessonId: bigint
): string[] {
  const newBadges: string[] = [];
  const existingBadgeNames = childProfile.badges.map((b) => b.name);

  const passedAttempts = childProfile.quizAttempts.filter((a) => a.passed);

  if (passedAttempts.length === 1 && !existingBadgeNames.includes(BADGE_DEFINITIONS.FIRST_STEPS)) {
    newBadges.push(BADGE_DEFINITIONS.FIRST_STEPS);
  }

  if (passedAttempts.length === 3 && !existingBadgeNames.includes(BADGE_DEFINITIONS.RISING_STAR)) {
    newBadges.push(BADGE_DEFINITIONS.RISING_STAR);
  }

  if (passedAttempts.length >= 5 && !existingBadgeNames.includes(BADGE_DEFINITIONS.SUPER_LEARNER)) {
    newBadges.push(BADGE_DEFINITIONS.SUPER_LEARNER);
  }

  return newBadges;
}

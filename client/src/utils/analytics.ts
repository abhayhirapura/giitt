// Client analytics helper engine to calculate user progress scores
export const calculateAtsScoring = (keywordsCount: number, skillsMatch: number): number => {
  const base = 40;
  const keywordFactor = Math.min(keywordsCount * 4, 30);
  const skillFactor = Math.min(skillsMatch * 5, 30);
  return base + keywordFactor + skillFactor;
};

export const getStreakMessage = (streak: number): string => {
  if (streak === 0) return 'Start your streak today!';
  if (streak < 3) return 'Off to a solid start!';
  if (streak < 7) return 'Great work, keep pushing!';
  return 'Unstoppable! You are mastering this.';
};

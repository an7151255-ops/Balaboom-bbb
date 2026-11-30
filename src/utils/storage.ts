import { AgeGroup, ProgressState, TeacherSettings } from '../types';

const PROGRESS_KEY = 'balaboom_progress_v2';
const SETTINGS_KEY = 'balaboom_teacher_settings_v2';

export const DEFAULT_PROGRESS: ProgressState = {
  completedIds: [],
  starsCount: 0,
  medals: [],
  unlockedPlanets: ['earth-spark'],
  gardenPlants: 1,
  teacherNotes: {},
};

export const DEFAULT_TEACHER_SETTINGS: TeacherSettings = {
  inclusiveObjectCount: 2,
  inclusiveComplexity: 'жеңіл',
  visualSupport: true,
  audioSupport: true,
  calmMode: false,
  volume: 0.75,
  muted: false,
};

export function normalizeAgeGroup(age?: string | null): AgeGroup {
  if (age === '2' || age === '3' || age === '4') return age;
  if (age === '3-4') return '3';
  return '2';
}

export function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      lastAgeGroup: parsed.lastAgeGroup ? normalizeAgeGroup(parsed.lastAgeGroup) : undefined,
      completedIds: Array.isArray(parsed.completedIds) ? parsed.completedIds : [],
      medals: Array.isArray(parsed.medals) ? parsed.medals : [],
      unlockedPlanets: Array.isArray(parsed.unlockedPlanets)
        ? parsed.unlockedPlanets
        : DEFAULT_PROGRESS.unlockedPlanets,
      teacherNotes: parsed.teacherNotes ?? {},
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: ProgressState): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota errors in restricted modes
  }
}

export function loadTeacherSettings(): TeacherSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_TEACHER_SETTINGS;
    return { ...DEFAULT_TEACHER_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_TEACHER_SETTINGS;
  }
}

export function saveTeacherSettings(settings: TeacherSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore quota errors
  }
}

export function computeUpdatedProgress(
  current: ProgressState,
  activityId: string,
  worldId: string
): ProgressState {
  const alreadyCompleted = current.completedIds.includes(activityId);
  const completedIds = alreadyCompleted
    ? current.completedIds
    : [...current.completedIds, activityId];

  const starsCount = alreadyCompleted ? current.starsCount : current.starsCount + 1;
  const gardenPlants = Math.min(24, 1 + Math.floor(completedIds.length / 2));

  const medals = [...current.medals];
  const worldDoneCount = completedIds.filter((id) => id.startsWith(`${worldId}_`)).length;
  const worldMedal = `medal_${worldId}`;
  if (worldDoneCount >= 4 && !medals.includes(worldMedal)) {
    medals.push(worldMedal);
  }
  if (completedIds.length >= 10 && !medals.includes('medal_explorer_10')) {
    medals.push('medal_explorer_10');
  }
  if (completedIds.length >= 24 && !medals.includes('medal_master_25')) {
    medals.push('medal_master_25');
  }

  const unlockedPlanets = [...current.unlockedPlanets];
  if (starsCount >= 3 && !unlockedPlanets.includes('aqua-sphere')) {
    unlockedPlanets.push('aqua-sphere');
  }
  if (starsCount >= 8 && !unlockedPlanets.includes('prism-ring')) {
    unlockedPlanets.push('prism-ring');
  }
  if (starsCount >= 14 && !unlockedPlanets.includes('flora-orb')) {
    unlockedPlanets.push('flora-orb');
  }
  if (starsCount >= 22 && !unlockedPlanets.includes('robo-star')) {
    unlockedPlanets.push('robo-star');
  }

  return {
    ...current,
    completedIds,
    starsCount,
    medals,
    unlockedPlanets,
    gardenPlants,
  };
}

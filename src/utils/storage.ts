import { ProgressData, StageId, StageResult } from '../types/game';

const STORAGE_KEY = 'sarat_thread_progress_v1';

export function createDefaultProgress(): ProgressData {
  return {
    unlockedStage: 1,
    records: {
      1: { stars: 0, bestScore: 0, completed: false },
      2: { stars: 0, bestScore: 0, completed: false },
      3: { stars: 0, bestScore: 0, completed: false },
      4: { stars: 0, bestScore: 0, completed: false },
      5: { stars: 0, bestScore: 0, completed: false },
      6: { stars: 0, bestScore: 0, completed: false },
      7: { stars: 0, bestScore: 0, completed: false },
    },
  };
}

export function loadProgress(): ProgressData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<ProgressData>;
    const defaults = createDefaultProgress();

    const records: ProgressData['records'] = {
      1: { ...defaults.records[1], ...(parsed.records?.[1] || {}) },
      2: { ...defaults.records[2], ...(parsed.records?.[2] || {}) },
      3: { ...defaults.records[3], ...(parsed.records?.[3] || {}) },
      4: { ...defaults.records[4], ...(parsed.records?.[4] || {}) },
      5: { ...defaults.records[5], ...(parsed.records?.[5] || {}) },
      6: { ...defaults.records[6], ...(parsed.records?.[6] || {}) },
      7: { ...defaults.records[7], ...(parsed.records?.[7] || {}) },
    };

    let unlockedStage: StageId =
      typeof parsed.unlockedStage === 'number' &&
      parsed.unlockedStage >= 1 &&
      parsed.unlockedStage <= 7
        ? (parsed.unlockedStage as StageId)
        : 1;

    if (records[5].completed && unlockedStage < 6) unlockedStage = 6;
    if (records[6].completed && unlockedStage < 7) unlockedStage = 7;

    return { unlockedStage, records };
  } catch {
    return createDefaultProgress();
  }
}

export function saveStageResult(result: StageResult): ProgressData {
  const current = loadProgress();
  const prev = current.records[result.stageId];

  const updated: ProgressData = {
    unlockedStage: Math.min(
      7,
      Math.max(current.unlockedStage, result.stageId + 1)
    ) as StageId,
    records: {
      ...current.records,
      [result.stageId]: {
        stars: Math.max(prev.stars, result.stars),
        bestScore: Math.max(prev.bestScore, result.score),
        completed: true,
      },
    },
  };

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Graceful ignore
  }
  return updated;
}

export function resetProgress(): ProgressData {
  const fresh = createDefaultProgress();
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  } catch {
    // Ignore
  }
  return fresh;
}

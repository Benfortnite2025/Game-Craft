
export function getHighScore(): number {
  try { return parseInt(localStorage.getItem('chronos_highscore') ?? '0', 10) || 0; }
  catch { return 0; }
}

export function setHighScore(score: number) {
  try {
    if (score > getHighScore()) localStorage.setItem('chronos_highscore', String(score));
  } catch {}
}

export function getSavedLevel(): number {
  try { return parseInt(localStorage.getItem('chronos_savedlevel') ?? '1', 10) || 1; }
  catch { return 1; }
}

export function getSavedScore(): number {
  try { return parseInt(localStorage.getItem('chronos_savedscore') ?? '0', 10) || 0; }
  catch { return 0; }
}

export function saveProgress(level: number, score: number) {
  try {
    localStorage.setItem('chronos_savedlevel', String(level));
    localStorage.setItem('chronos_savedscore', String(score));
  } catch {}
}

export function clearSave() {
  try {
    localStorage.removeItem('chronos_savedlevel');
    localStorage.removeItem('chronos_savedscore');
  } catch {}
}

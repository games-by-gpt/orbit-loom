// Version 1.0.0 used this name and JSON shape on Arcadible's production channel.
const SAVE_NAME = 'progress-v1';
const empty = () => ({ unlocked: 0, best: {}, muted: false });

function decode(raw, stageCount) {
  if (raw === null) return empty();
  const value = JSON.parse(raw);
  if (!value || !Number.isInteger(value.unlocked) || value.unlocked < 0 ||
      value.unlocked >= stageCount || typeof value.muted !== 'boolean' ||
      !value.best || typeof value.best !== 'object' || Array.isArray(value.best)) {
    throw new Error('Unrecognized progress');
  }
  for (const best of Object.values(value.best)) {
    if (!best || !Number.isInteger(best.medal) || best.medal < 1 || best.medal > 3 ||
        !Number.isFinite(best.time) || best.time < 0) throw new Error('Unrecognized stage record');
  }
  return value;
}

export function createProgressStore(saves, stageCount, notice) {
  const progress = empty();
  let lastSaved = null;
  let pending = Promise.resolve();

  async function load() {
    try {
      Object.assign(progress, decode(await saves.read(SAVE_NAME), stageCount));
      lastSaved = JSON.stringify(progress);
    } catch {
      notice('Saved progress is unavailable. You can play this session. Reload to try again.');
    }
  }

  function save() {
    if (lastSaved === null) return pending;
    const snapshot = JSON.stringify(progress);
    pending = pending.then(async () => {
      if (snapshot === lastSaved) return;
      // Another tab may have improved a chart since this session started.
      const stored = decode(await saves.read(SAVE_NAME), stageCount);
      const current = JSON.parse(snapshot);
      stored.unlocked = Math.max(stored.unlocked, current.unlocked);
      for (const [stage, best] of Object.entries(current.best)) {
        const other = stored.best[stage];
        stored.best[stage] = {
          ...other,
          medal: Math.max(best.medal, other?.medal ?? 0),
          time: Math.min(best.time, other?.time ?? Infinity),
        };
      }
      if (current.muted !== JSON.parse(lastSaved).muted) stored.muted = current.muted;
      await saves.write(SAVE_NAME, JSON.stringify(stored));
      lastSaved = snapshot;
    }).catch(() => notice('Progress could not be saved. This session still works.'));
    return pending;
  }

  return { progress, load, save };
}

import type { LogRocketAngularConfig } from './types';

/** FNV-1a 32-bit; uniform enough for 0–99 bucketing. */
function stableBucket0to99(key: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0) % 100;
}

/**
 * Whether the current browser session should load LogRocket (session sampling).
 * When no rate is set, all sessions are included.
 */
export function shouldRecordLogRocketSession(config: LogRocketAngularConfig): boolean {
  const rate = config.sampling?.sessionSampleRatePercent;
  if (rate == null) {
    return true;
  }
  const clamped = Math.min(100, Math.max(0, rate));
  if (clamped >= 100) {
    return true;
  }
  if (clamped <= 0) {
    return false;
  }
  const sampling = config.sampling;
  if (sampling?.strategy === 'stable-key' && sampling.stableKey != null && sampling.stableKey !== '') {
    const material = `${sampling.stableKey}${sampling.userIdSalt ?? ''}`;
    return stableBucket0to99(material) < clamped;
  }
  return Math.random() * 100 < clamped;
}

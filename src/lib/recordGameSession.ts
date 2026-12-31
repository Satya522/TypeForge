export interface RecordGamePayload {
  gameId: string;
  wpm: number;
  rawWpm?: number;
  accuracy: number;
  errors: number;
  durationMs: number;
}

/**
 * Persists a finished arcade game / race / tool typing run to `/api/practice/complete`.
 * Quietly no-ops for guests (`401`) or very brief accidental runs (`< 1000ms`).
 */
export async function recordGameSession(payload: RecordGamePayload): Promise<boolean> {
  const duration = Math.max(1000, Math.min(3_600_000, Math.round(payload.durationMs)));
  const wpm = Math.max(0, Math.min(400, Math.round(payload.wpm)));
  const rawWpm = Math.max(wpm, Math.min(500, Math.round(payload.rawWpm ?? wpm)));
  const accuracy = Math.max(0, Math.min(100, Math.round(payload.accuracy)));
  const errors = Math.max(0, Math.min(10_000, Math.round(payload.errors)));

  if (payload.durationMs < 1000) return false;

  try {
    const res = await fetch('/api/practice/complete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({
        mode: payload.gameId.slice(0, 40),
        wpm,
        rawWpm,
        accuracy,
        errors,
        duration,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

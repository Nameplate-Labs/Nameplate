const EPOCH_MS = Date.UTC(2026, 0, 1);
const RAND_SPACE = 100_000;

export function generateNId(now: number = Date.now()): string {
  const seconds = Math.floor((now - EPOCH_MS) / 1000);
  if (seconds < 0) throw new Error("N-ID: clock is before the custom epoch");
  if (seconds > 9_999_999_999) throw new Error("N-ID: timestamp component overflowed 10 digits");
  const ts = String(seconds).padStart(10, "0");
  const rand = crypto.getRandomValues(new Uint32Array(1))[0] % RAND_SPACE;
  const suffix = String(rand).padStart(5, "0");
  return ts + suffix;
}

export function nIdTimestamp(nid: string): Date {
  if (!/^\d{15}$/.test(nid)) throw new Error("N-ID: expected a 15-digit string");
  const seconds = Number(nid.slice(0, 10));
  return new Date(EPOCH_MS + seconds * 1000);
}

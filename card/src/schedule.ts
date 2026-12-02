/** Pure logic of the card: no DOM, so it is tested without a browser. */

export type SessionState = 'idle' | 'armed' | 'refreshing' | 'running';

export type StartProblem = 'missing' | 'past';

/** Value for an <input type="datetime-local">: local time, minutes precision. */
export function toInputValue(iso: string | null | undefined): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}`
  );
}

/** The browser's local time as an absolute instant, or null when unusable. */
export function toIso(input: string): string | null {
  if (!input) return null;
  const date = new Date(input);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

/** Why a start cannot be armed, or null when it can. */
export function startProblem(input: string, now: number): StartProblem | null {
  const iso = toIso(input);
  if (iso === null) return 'missing';
  return new Date(iso).getTime() <= now ? 'past' : null;
}

/** Whether the entered temperature is supported by the car. */
export function validTemperature(input: string, min: number, max: number, step: number): boolean {
  if (input.trim() === '') return false;
  const value = Number(input);
  if (!Number.isFinite(value) || value < min || value > max) return false;
  if (step <= 0) return true;
  const steps = (value - min) / step;
  return Math.abs(steps - Math.round(steps)) < 1e-9;
}

/** A run in progress cannot be re-armed; it can only be cancelled. */
export function canArm(state: SessionState | string): boolean {
  return state === 'idle' || state === 'armed';
}

export function canCancel(state: SessionState | string): boolean {
  return state !== 'idle';
}

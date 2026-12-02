/** Pure logic of the card: no DOM, so it is tested without a browser. */

/** Whether the entered temperature is supported by the car. */
export function validTemperature(input: string, min: number, max: number, step: number): boolean {
  if (input.trim() === '') return false;
  const value = Number(input);
  if (!Number.isFinite(value) || value < min || value > max) return false;
  if (step <= 0) return true;
  const steps = (value - min) / step;
  return Math.abs(steps - Math.round(steps)) < 1e-9;
}

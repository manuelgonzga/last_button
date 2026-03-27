/**
 * Game logic utilities for Last Button
 */

/**
 * Get safety percentage (100 to ~0)
 * Decreases by 10% of its CURRENT value each press.
 */
export function getSafetyPercentage(count: number): number {
  // 100 * (0.9 ^ count), rounded to nearest integer
  return Math.round(100 * Math.pow(0.9, count));
}

/**
 * Determines if the button should explode on this press.
 */
export function shouldExplode(count: number): boolean {
  // If safety is 100 (press 0), risk is 0%
  // If safety is 90 (press 1), risk is 10%
  // If safety is 0 (press 10+), risk is 100%
  const safety = getSafetyPercentage(count);
  const explosionRisk = 100 - safety;

  // Math.random() generates 0-0.99, so we compare it against risk / 100
  return Math.random() < explosionRisk / 100;
}

export function getButtonColor(count: number): string {
  return '#000000';
}

export function getBackgroundColor(count: number): string {
  return '#FFFFFF';
}

export function getGlowIntensity(count: number): number {
  return 0;
}

/**
 * Get haptic intensity level based on press count.
 */
export type HapticLevel = 'light' | 'medium' | 'heavy';
export function getHapticLevel(count: number): HapticLevel {
  if (count < 10) return 'light';
  if (count < 25) return 'medium';
  return 'heavy';
}
